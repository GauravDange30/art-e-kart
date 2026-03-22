import crypto from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Razorpay webhook: verifies X-Razorpay-Signature over the raw body.
 * @see https://razorpay.com/docs/webhooks/best-practices/#validate-webhook
 */
export async function POST(request: Request) {
  const whSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!whSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const body = await request.text();

  const expected = crypto.createHmac("sha256", whSecret).update(body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let payload: { event?: string; payload?: { payment?: { entity?: { id?: string; status?: string } } } };
  try {
    payload = JSON.parse(body) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Acknowledge; extend with order fulfillment, email, inventory, etc.
  if (process.env.NODE_ENV === "development") {
    console.info("[razorpay webhook]", payload.event, payload.payload?.payment?.entity?.status);
  }

  return NextResponse.json({ received: true });
}
