"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { formatInr } from "@/lib/money";

type Step = "idle" | "creating" | "paying" | "verifying" | "error";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (ev: string, fn: () => void) => void };
  }
}

type Props = {
  shopName: string;
  shippingNote?: string;
};

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

const initialForm: FormState = {
  fullName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-xs text-red-700" role="alert">
      {message}
    </p>
  );
}

export function CheckoutClient({ shopName, shippingNote }: Props) {
  const router = useRouter();
  const { lines, subtotal, clear } = useCart();
  const [form, setForm] = useState<FormState>(initialForm);
  const [step, setStep] = useState<Step>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState | "items", string>>>({});
  const [scriptReady, setScriptReady] = useState(false);
  const modalActiveRef = useRef(false);

  const payDisabled = lines.length === 0 || step === "creating" || step === "verifying" || step === "paying";

  const setField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
  }, []);

  const startPayment = useCallback(async () => {
    if (lines.length === 0) return;
    setFieldErrors({});
    if (!scriptReady || !window.Razorpay) {
      setMessage("Payment is still loading. Please wait a moment and try again.");
      setStep("error");
      return;
    }

    const keyFromEnv = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    if (!keyFromEnv) {
      const devHint =
        process.env.NODE_ENV === "development"
          ? " Add NEXT_PUBLIC_RAZORPAY_KEY_ID to .env.local (same value as your Razorpay Key ID, e.g. rzp_test_…), save the file, then stop and run npm run dev again."
          : " If you deploy on Vercel, set NEXT_PUBLIC_RAZORPAY_KEY_ID in Project → Environment Variables and redeploy.";
      setMessage("Online payment is not set up on this shop yet." + devHint);
      setStep("error");
      return;
    }

    setStep("creating");
    setMessage(null);

    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2 || undefined,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        fieldErrors?: Partial<Record<string, string[] | undefined>>;
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string | null;
      };

      if (!res.ok) {
        if (data.fieldErrors) {
          const next: Partial<Record<keyof FormState, string>> = {};
          for (const [k, v] of Object.entries(data.fieldErrors)) {
            if (v?.[0] && k in initialForm) next[k as keyof FormState] = v[0];
          }
          setFieldErrors(next);
        }
        setMessage(data.error ?? "Something went wrong. Please check the form and try again.");
        setStep("error");
        return;
      }

      const orderId = data.orderId;
      const amount = data.amount;
      const currency = data.currency ?? "INR";
      const keyId = data.keyId ?? keyFromEnv;

      if (!orderId || amount == null) {
        setMessage("Something went wrong. Please try again.");
        setStep("error");
        return;
      }

      setStep("paying");
      modalActiveRef.current = true;

      const options: Record<string, unknown> = {
        key: keyId,
        amount,
        currency,
        name: shopName,
        description: `Order — ${shopName}`,
        order_id: orderId,
        prefill: {
          name: form.fullName.trim(),
          email: form.email.trim(),
          contact: form.phone.replace(/\D/g, "").slice(-10) || form.phone.trim(),
        },
        theme: { color: "#6B2B38" },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          modalActiveRef.current = false;
          setStep("verifying");
          try {
            const v = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const out = (await v.json()) as { ok?: boolean; error?: string; paymentId?: string };
            if (!v.ok || !out.ok) {
              setMessage(
                out.error ??
                  "We could not confirm your payment. If your account was charged, please contact us with your payment reference.",
              );
              setStep("error");
              return;
            }
            clear();
            router.push(`/checkout/success?payment_id=${encodeURIComponent(out.paymentId ?? response.razorpay_payment_id)}`);
          } catch {
            setMessage("Network error while confirming payment.");
            setStep("error");
          }
        },
        modal: {
          ondismiss: () => {
            if (!modalActiveRef.current) return;
            modalActiveRef.current = false;
            setStep("idle");
            setMessage("Payment was not completed. You can try again when you're ready.");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setMessage("Something went wrong. Please try again.");
      setStep("error");
    }
  }, [lines, form, shopName, clear, router, scriptReady]);

  if (lines.length === 0) {
    return (
      <div className="card-boutique p-8 text-center text-muted-foreground">
        <p>Your bag is empty. Add something you love before checking out.</p>
      </div>
    );
  }

  const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground";
  const inputCls = "input-underline-sm w-full rounded-none";

  return (
    <div className="space-y-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
      />

      <section className="card-boutique p-6 sm:p-8" aria-labelledby="order-summary-heading">
        <h2 id="order-summary-heading" className="font-heading text-xl text-primary">
          Order summary
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Prices are confirmed from our catalog when you pay—what you see here matches what you&apos;ll be charged.
        </p>
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {lines.map((line) => (
            <li key={line.productId} className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm">
              <span className="text-foreground">
                {line.name}{" "}
                <span className="text-muted-foreground">
                  × {line.quantity}
                </span>
              </span>
              <span className="font-medium tabular-nums text-primary">{formatInr(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-border pt-4 font-heading text-lg text-primary">
          <span>Total</span>
          <span className="tabular-nums">{formatInr(subtotal)}</span>
        </div>
      </section>

      <section className="card-boutique p-6 sm:p-8" aria-labelledby="details-heading">
        <h2 id="details-heading" className="font-heading text-xl text-primary">
          Your details
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          We use this to process your order, contact you if needed, and arrange shipping.
        </p>
        <div className="mt-6 space-y-5">
          <div>
            <label className={labelCls} htmlFor="fullName">
              Full name
            </label>
            <input
              id="fullName"
              className={`${inputCls} font-heading text-lg md:text-xl`}
              value={form.fullName}
              onChange={(e) => setField("fullName", e.target.value)}
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? "err-fullName" : undefined}
            />
            <FieldError id="err-fullName" message={fieldErrors.fullName} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className={inputCls}
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "err-email" : undefined}
              />
              <FieldError id="err-email" message={fieldErrors.email} />
            </div>
            <div>
              <label className={labelCls} htmlFor="phone">
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                className={inputCls}
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                autoComplete="tel"
                placeholder="e.g. 9876543210"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? "err-phone" : undefined}
              />
              <FieldError id="err-phone" message={fieldErrors.phone} />
            </div>
          </div>
        </div>
      </section>

      <section className="card-boutique p-6 sm:p-8" aria-labelledby="shipping-heading">
        <h2 id="shipping-heading" className="font-heading text-xl text-primary">
          Shipping address
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Where should we send your order?</p>
        <div className="mt-6 space-y-5">
          <div>
            <label className={labelCls} htmlFor="addressLine1">
              Address line 1
            </label>
            <input
              id="addressLine1"
              className={inputCls}
              value={form.addressLine1}
              onChange={(e) => setField("addressLine1", e.target.value)}
              autoComplete="address-line1"
              aria-invalid={Boolean(fieldErrors.addressLine1)}
              aria-describedby={fieldErrors.addressLine1 ? "err-addressLine1" : undefined}
            />
            <FieldError id="err-addressLine1" message={fieldErrors.addressLine1} />
          </div>
          <div>
            <label className={labelCls} htmlFor="addressLine2">
              Address line 2 <span className="font-normal normal-case text-muted-foreground">(optional)</span>
            </label>
            <input
              id="addressLine2"
              className={inputCls}
              value={form.addressLine2}
              onChange={(e) => setField("addressLine2", e.target.value)}
              autoComplete="address-line2"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="city">
                City / town
              </label>
              <input
                id="city"
                className={inputCls}
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
                autoComplete="address-level2"
                aria-invalid={Boolean(fieldErrors.city)}
                aria-describedby={fieldErrors.city ? "err-city" : undefined}
              />
              <FieldError id="err-city" message={fieldErrors.city} />
            </div>
            <div>
              <label className={labelCls} htmlFor="state">
                State
              </label>
              <input
                id="state"
                className={inputCls}
                value={form.state}
                onChange={(e) => setField("state", e.target.value)}
                autoComplete="address-level1"
                aria-invalid={Boolean(fieldErrors.state)}
                aria-describedby={fieldErrors.state ? "err-state" : undefined}
              />
              <FieldError id="err-state" message={fieldErrors.state} />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="postalCode">
                PIN / postal code
              </label>
              <input
                id="postalCode"
                className={inputCls}
                value={form.postalCode}
                onChange={(e) => setField("postalCode", e.target.value)}
                autoComplete="postal-code"
                aria-invalid={Boolean(fieldErrors.postalCode)}
                aria-describedby={fieldErrors.postalCode ? "err-postalCode" : undefined}
              />
              <FieldError id="err-postalCode" message={fieldErrors.postalCode} />
            </div>
            <div>
              <label className={labelCls} htmlFor="country">
                Country
              </label>
              <input
                id="country"
                className={inputCls}
                value={form.country}
                onChange={(e) => setField("country", e.target.value)}
                autoComplete="country-name"
                aria-invalid={Boolean(fieldErrors.country)}
                aria-describedby={fieldErrors.country ? "err-country" : undefined}
              />
              <FieldError id="err-country" message={fieldErrors.country} />
            </div>
          </div>
        </div>
      </section>

      {shippingNote ? (
        <section className="border-l-2 border-accent/70 pl-4 text-sm text-muted-foreground whitespace-pre-line">
          <h2 className="font-heading text-base text-primary">Delivery note</h2>
          <p className="mt-2">{shippingNote}</p>
        </section>
      ) : null}

      <section className="card-boutique p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-heading text-2xl text-primary tabular-nums">{formatInr(subtotal)}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Next step: complete payment on our bank&apos;s secure page. Your details above are saved with your order for
              fulfillment.
            </p>
          </div>
          <button
            type="button"
            disabled={payDisabled}
            onClick={() => void startPayment()}
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-sm border-2 border-primary bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {step === "creating"
              ? "Preparing…"
              : step === "verifying"
                ? "Confirming…"
                : step === "paying"
                  ? "Complete payment…"
                  : "Continue to secure payment"}
          </button>
        </div>

        {message && step !== "error" ? (
          <p className="mt-4 text-sm text-muted-foreground">{message}</p>
        ) : null}

        {step === "error" && message ? (
          <div role="alert" className="mt-6 rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            {message}
          </div>
        ) : null}
      </section>

      <p className="text-center text-xs text-muted-foreground">
        You may see a temporary hold or pending charge from your bank until the payment is confirmed.
      </p>
    </div>
  );
}
