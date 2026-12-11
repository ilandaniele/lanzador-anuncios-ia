import { describe, expect, it } from "vitest";
import { AppError } from "../../../src/api/lib/errors";
import {
  verifyImpultiendaBodySignature,
  verifyImpultiendaSignature,
} from "../../../src/api/lib/impultienda-signature";
import {
  IMPULTIENDA_SUBSCRIPTION_TEST_SECRET,
  IMPULTIENDA_TEST_SECRET,
  signImpultiendaSubscription,
  signImpultiendaWebhook,
} from "../../helpers/impultienda";

const BODY = JSON.stringify({ id: "delivery-1", event: "order.approved" });
const nowSeconds = () => Math.floor(Date.now() / 1000);

type Headers = Awaited<ReturnType<typeof signImpultiendaWebhook>>;

const verify = (
  headers: Partial<Headers> & { rawBody?: string; secret?: string } = {},
) =>
  verifyImpultiendaSignature({
    rawBody: headers.rawBody ?? BODY,
    timestamp: headers["x-impultienda-timestamp"],
    signature: headers["x-impultienda-signature"],
    secret: headers.secret ?? IMPULTIENDA_TEST_SECRET,
  });

async function expectRejected(promise: Promise<unknown>) {
  const error = await promise.then(
    () => undefined,
    (caught: unknown) => caught,
  );
  expect(error).toBeInstanceOf(AppError);
  expect(error).toMatchObject({ status: 401, code: "UNAUTHENTICATED" });
}

describe("verifyImpultiendaSignature", () => {
  it("accepts a valid signature", async () => {
    await expect(
      verify(await signImpultiendaWebhook({ body: BODY })),
    ).resolves.toBeUndefined();
  });

  it("accepts an upper-case hex signature", async () => {
    const headers = await signImpultiendaWebhook({ body: BODY });
    await expect(
      verify({
        ...headers,
        "x-impultienda-signature":
          headers["x-impultienda-signature"].toUpperCase(),
      }),
    ).resolves.toBeUndefined();
  });

  it("rejects a signature made with another secret", async () => {
    await expectRejected(
      verify(await signImpultiendaWebhook({ body: BODY, secret: "other" })),
    );
  });

  it("rejects a tampered body", async () => {
    const headers = await signImpultiendaWebhook({ body: BODY });
    await expectRejected(verify({ ...headers, rawBody: `${BODY} ` }));
  });

  it.each([-301, 301])("rejects a timestamp %i seconds off", async (offset) => {
    const timestamp = String(nowSeconds() + offset);
    await expectRejected(
      verify(await signImpultiendaWebhook({ body: BODY, timestamp })),
    );
  });

  it("accepts a timestamp within the tolerance", async () => {
    const timestamp = String(nowSeconds() - 290);
    await expect(
      verify(await signImpultiendaWebhook({ body: BODY, timestamp })),
    ).resolves.toBeUndefined();
  });

  it.each([
    ["missing headers", {}],
    ["missing signature", { "x-impultienda-timestamp": String(nowSeconds()) }],
    [
      "non numeric timestamp",
      {
        "x-impultienda-timestamp": "yesterday",
        "x-impultienda-signature": "aa",
      },
    ],
    [
      "empty signature",
      {
        "x-impultienda-timestamp": String(nowSeconds()),
        "x-impultienda-signature": "",
      },
    ],
    [
      "short signature",
      {
        "x-impultienda-timestamp": String(nowSeconds()),
        "x-impultienda-signature": "abcd",
      },
    ],
  ])("rejects %s", async (_label, headers) => {
    await expectRejected(verify(headers));
  });
});

describe("verifyImpultiendaBodySignature", () => {
  const verifyBody = async (rawBody: string, signature: string | undefined) =>
    verifyImpultiendaBodySignature({
      rawBody,
      signature,
      secret: IMPULTIENDA_SUBSCRIPTION_TEST_SECRET,
    });

  it("accepts the HMAC of the raw body", async () => {
    const headers = await signImpultiendaSubscription(BODY);

    await expect(
      verifyBody(BODY, headers["x-impultienda-signature"]),
    ).resolves.toBeUndefined();
  });

  it("rejects a tampered body", async () => {
    const headers = await signImpultiendaSubscription(BODY);

    await expectRejected(
      verifyBody(`${BODY} `, headers["x-impultienda-signature"]),
    );
  });

  it("rejects another secret", async () => {
    const headers = await signImpultiendaSubscription(BODY, "wrong");

    await expectRejected(verifyBody(BODY, headers["x-impultienda-signature"]));
  });

  it("rejects a missing signature", async () => {
    await expectRejected(verifyBody(BODY, undefined));
  });
});
