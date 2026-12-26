import { afterEach } from "vitest";
import type { EmailMessage } from "../../src/api/integrations/email/client";

type SentEmail = EmailMessage & { from: { email: string; name: string } };
type Outcome = () => Promise<EmailSendResult>;

const succeed: Outcome = async () => ({ messageId: "email_test_id" });

let outcome: Outcome = succeed;
let nextOutcomes: Outcome[] = [];
let sent: SentEmail[] = [];

const failWith =
  (code: string): Outcome =>
  async () => {
    throw Object.assign(new Error("failure"), { code });
  };

export const fakeEmail = {
  send: (message: SentEmail) => {
    sent.push(message);
    return (nextOutcomes.shift() ?? outcome)();
  },
} as unknown as SendEmail;

export const captureEmails = () => {
  sent = [];
  return sent;
};

export const failEmails = (code: string) => {
  outcome = failWith(code);
};

export const failNextEmail = (code: string) => {
  nextOutcomes.push(failWith(code));
};

export const hangEmails = () => {
  outcome = () => new Promise(() => {});
};

afterEach(() => {
  outcome = succeed;
  nextOutcomes = [];
  sent = [];
});
