import { z } from "zod";

export const checkoutLineItemSchema = z.object({
  productId: z.string().min(1).max(128),
  quantity: z.coerce.number().int().min(1).max(99),
});

const trimmed = (v: unknown) => (typeof v === "string" ? v.trim() : v);

export const createOrderBodySchema = z.object({
  items: z.array(checkoutLineItemSchema).min(1).max(50),
  fullName: z.preprocess(trimmed, z.string().min(1).max(120)),
  email: z.preprocess(trimmed, z.string().email().max(320)),
  phone: z.preprocess(trimmed, z.string().min(10).max(22)).refine((s) => s.replace(/\D/g, "").length >= 10, {
    message: "Enter a valid phone number (at least 10 digits)",
  }),
  addressLine1: z.preprocess(trimmed, z.string().min(1).max(200)),
  addressLine2: z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : trimmed(v)), z.string().max(200).optional()),
  city: z.preprocess(trimmed, z.string().min(1).max(100)),
  state: z.preprocess(trimmed, z.string().min(1).max(100)),
  postalCode: z.preprocess(trimmed, z.string().min(5).max(12)),
  country: z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? "India" : trimmed(v)), z.string().min(1).max(100)),
});

export const createOrderSchema = createOrderBodySchema;
export type CreateOrderBody = z.infer<typeof createOrderSchema>;

export const verifyPaymentBodySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});
