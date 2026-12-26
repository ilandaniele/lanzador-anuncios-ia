import { AppError } from "../../lib/errors";
import type { Env } from "../../env";

const SENDER_NAME = "Lanzador Anuncios IA";
const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_ATTEMPTS = 2;
const TIMEOUT_CODE = "E_TIMEOUT";
const RETRYABLE_CODES = new Set([
  "E_RATE_LIMIT_EXCEEDED",
  "E_INTERNAL_SERVER_ERROR",
]);

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendEmailOptions {
  timeoutMs?: number;
}

export type EmailEnv = Pick<Env, "EMAIL" | "EMAIL_FROM">;

const errorCode = (error: unknown): string | null => {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" ? code : null;
};

async function withTimeout<T>(work: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () =>
        reject(Object.assign(new Error(TIMEOUT_CODE), { code: TIMEOUT_CODE })),
      timeoutMs,
    );
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export async function sendEmail(
  env: EmailEnv,
  message: EmailMessage,
  { timeoutMs = DEFAULT_TIMEOUT_MS }: SendEmailOptions = {},
): Promise<void> {
  if (!env.EMAIL) throw new AppError(503, "EMAIL_SEND_FAILED");
  let lastCode: string | null = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await withTimeout(
        env.EMAIL.send({
          from: { email: env.EMAIL_FROM, name: SENDER_NAME },
          ...message,
        }),
        timeoutMs,
      );
      return;
    } catch (error) {
      lastCode = errorCode(error);
      if (!lastCode || !RETRYABLE_CODES.has(lastCode)) break;
    }
  }

  throw new AppError(503, "EMAIL_SEND_FAILED", {
    details: { providerCode: lastCode },
  });
}
