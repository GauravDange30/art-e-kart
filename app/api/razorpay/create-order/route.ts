import { NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/sanity/fetch";
import { sanityConfigured } from "@/lib/sanity/client";
import { buildOrderNotes } from "@/lib/razorpay-order-notes";
import { rupeesToPaise } from "@/lib/money";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { getRazorpay } from "@/lib/razorpay-server";
import { createOrderSchema } from "@/lib/validators/checkout";

export const runtime = "nodejs";

const WINDOW_MS = 60_000;
const MAX_REQ = 20;

export async function POST(request: Request) {
  const ip = clientKey(request.headers);
  if (!rateLimit(`create-order:${ip}`, MAX_REQ, WINDOW_MS)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  if (!sanityConfigured) {
    return NextResponse.json({ error: "Store is not configured" }, { status: 503 });
  }

  const rzp = getRazorpay();
  if (!rzp) {
    return NextResponse.json({ error: "Online payment is not available yet" }, { status: 503 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(json);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    return NextResponse.json(
      { error: "Please check the form", fieldErrors: flat.fieldErrors, formErrors: flat.formErrors },
      { status: 400 },
    );
  }

  const { items, fullName, email, phone, addressLine1, addressLine2, city, state, postalCode, country } =
    parsed.data;

  const merged = new Map<string, number>();
  for (const line of items) {
    merged.set(line.productId, (merged.get(line.productId) ?? 0) + line.quantity);
  }

  const ids = [...merged.keys()];
  const products = await getProductsByIds(ids);

  if (products.length !== ids.length) {
    return NextResponse.json({ error: "One or more products are unavailable" }, { status: 400 });
  }

  let totalRupees = 0;
  const resolved: { id: string; name: string; qty: number; unit: number }[] = [];

  for (const p of products) {
    const qty = merged.get(p._id);
    if (qty == null) continue;
    if (!p.unlimitedStock && qty > p.stockQuantity) {
      return NextResponse.json(
        { error: `Insufficient stock for “${p.name}”. Available: ${p.stockQuantity}.` },
        { status: 400 },
      );
    }
    totalRupees += p.price * qty;
    resolved.push({ id: p._id, name: p.name, qty, unit: p.price });
  }

  if (totalRupees <= 0) {
    return NextResponse.json({ error: "Order total must be greater than zero" }, { status: 400 });
  }

  const amountPaise = rupeesToPaise(totalRupees);
  if (amountPaise < 100) {
    return NextResponse.json({ error: "Order total is below the minimum charge" }, { status: 400 });
  }

  const receipt = `ae${Date.now().toString(36)}`.slice(0, 40);
  const itemsPayload = JSON.stringify(resolved.map((r) => ({ id: r.id, name: r.name, qty: r.qty, unit: r.unit })));

  let notes: Record<string, string>;
  try {
    notes = buildOrderNotes(
      {
        fullName,
        email,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        country,
      },
      itemsPayload,
    );
  } catch (e) {
    console.error("Order notes too large", e);
    return NextResponse.json(
      { error: "Cart is too large for checkout. Remove some items or contact us for a manual invoice." },
      { status: 400 },
    );
  }

  try {
    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes,
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? null,
    });
  } catch (e) {
    console.error("Razorpay order error", e);
    return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
  }
}
