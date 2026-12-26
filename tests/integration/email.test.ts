import { describe, expect, it } from "vitest";
import type { Env } from "../../src/api/env";
import { AppError } from "../../src/api/lib/errors";
import { sendEmail } from "../../src/api/integrations/email/client";
import { buildBetaWelcomeEmail } from "../../src/api/emails/beta-welcome";
import { buildInvitationEmail } from "../../src/api/emails/invitation";
import { buildMagicLinkEmail } from "../../src/api/emails/magic-link";
import {
  captureEmails,
  failEmails,
  failNextEmail,
  fakeEmail,
  hangEmails,
} from "../helpers/fake-email";

const env = { EMAIL: fakeEmail, EMAIL_FROM: "login@example.com" } as Env;
const message = {
  to: "ana@example.com",
  subject: "Hola",
  html: "<p>Hola</p>",
  text: "Hola",
};

const rejection = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error("expected promise to reject");
};

describe("sendEmail", () => {
  it("sends the message from the configured address", async () => {
    const emails = captureEmails();

    await expect(sendEmail(env, message)).resolves.toBeUndefined();

    expect(emails).toEqual([
      {
        from: { email: "login@example.com", name: "Lanzador Anuncios IA" },
        ...message,
      },
    ]);
  });

  it.each(["E_INTERNAL_SERVER_ERROR", "E_RATE_LIMIT_EXCEEDED"])(
    "retries once after %s then succeeds",
    async (code) => {
      failNextEmail(code);
      const emails = captureEmails();

      await expect(sendEmail(env, message)).resolves.toBeUndefined();

      expect(emails).toHaveLength(2);
    },
  );

  it("throws EMAIL_SEND_FAILED after 2 failures", async () => {
    failEmails("E_INTERNAL_SERVER_ERROR");
    const emails = captureEmails();

    const error = await rejection(sendEmail(env, message));

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ status: 503, code: "EMAIL_SEND_FAILED" });
    expect(emails).toHaveLength(2);
    expect(JSON.stringify(error)).not.toContain(message.to);
  });

  it("does not retry a rejected recipient", async () => {
    failEmails("E_RECIPIENT_SUPPRESSED");
    const emails = captureEmails();

    const error = await rejection(sendEmail(env, message));

    expect(error).toMatchObject({ status: 503, code: "EMAIL_SEND_FAILED" });
    expect(emails).toHaveLength(1);
  });

  it("fails with EMAIL_SEND_FAILED when the provider hangs past the timeout", async () => {
    hangEmails();
    const emails = captureEmails();

    const error = await rejection(sendEmail(env, message, { timeoutMs: 50 }));

    expect(error).toMatchObject({ status: 503, code: "EMAIL_SEND_FAILED" });
    expect(emails).toHaveLength(1);
  });

  it("fails with EMAIL_SEND_FAILED where email is not configured", async () => {
    const error = await rejection(
      sendEmail({ ...env, EMAIL: undefined }, message),
    );

    expect(error).toMatchObject({ status: 503, code: "EMAIL_SEND_FAILED" });
  });
});

describe("email templates", () => {
  const token = "tok_secret_value";
  const linkOrigin = "https://app.example.com";

  it("magic link carries the fragment link and 15 minute expiry", () => {
    const { subject, html, text } = buildMagicLinkEmail({ linkOrigin, token });
    const link = `${linkOrigin}/ingresar/confirmar#t=${token}`;

    expect(subject).toBeTruthy();
    expect(html).toContain(link);
    expect(text).toContain(link);
    expect(text).toContain("15 minutos");
  });

  it("invitation escapes interpolated values in html only", () => {
    const { html, text } = buildInvitationEmail({
      linkOrigin,
      token,
      workspaceName: `<script>alert("x")</script>`,
      inviterEmail: "ana@example.com",
      role: "editor",
    });

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(text).toContain(`<script>alert("x")</script>`);
    expect(html).toContain(`${linkOrigin}/invitacion#t=${token}`);
    expect(text).toContain(`${linkOrigin}/invitacion#t=${token}`);
    expect(text).toContain("7 días");
  });

  it("beta welcome links to the login page", () => {
    const { subject, html, text } = buildBetaWelcomeEmail({ linkOrigin });

    expect(subject).toBeTruthy();
    expect(html).toContain(`${linkOrigin}/login`);
    expect(text).toContain(`${linkOrigin}/login`);
  });
});
