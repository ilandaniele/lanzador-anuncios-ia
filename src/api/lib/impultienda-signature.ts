import { AppError } from "./errors";
import { bytesToHex, hmacSha256, timingSafeEqual } from "./hash";
import { now } from "./time";

const TIMESTAMP_PATTERN = /^\d{1,12}$/;
const MAX_SKEW_MS = 300 * 1000;

const unauthorized = () => new AppError(401, "UNAUTHENTICATED");

async function assertHmac(
  secret: string,
  message: string,
  signature: string,
): Promise<void> {
  const expected = bytesToHex(await hmacSha256(secret, message));
  if (!timingSafeEqual(expected, signature.toLowerCase())) throw unauthorized();
}

export async function verifyImpultiendaSignature(input: {
  rawBody: string;
  timestamp: string | undefined;
  signature: string | undefined;
  secret: string;
}): Promise<void> {
  const { rawBody, timestamp, signature, secret } = input;
  if (!timestamp || !signature || !TIMESTAMP_PATTERN.test(timestamp)) {
    throw unauthorized();
  }
  if (Math.abs(now() - Number(timestamp) * 1000) > MAX_SKEW_MS) {
    throw unauthorized();
  }
  await assertHmac(secret, `${timestamp}.${rawBody}`, signature);
}

export async function verifyImpultiendaBodySignature(input: {
  rawBody: string;
  signature: string | undefined;
  secret: string;
}): Promise<void> {
  const { rawBody, signature, secret } = input;
  if (!signature) throw unauthorized();
  await assertHmac(secret, rawBody, signature);
}
