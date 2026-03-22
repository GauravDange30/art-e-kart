const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatInr(amountRupees: number) {
  return inr.format(amountRupees);
}

/** Whole rupees → paise for Razorpay */
export function rupeesToPaise(rupees: number) {
  return Math.round(rupees * 100);
}
