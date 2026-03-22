/**
 * Razorpay order `notes`: max 15 key/value pairs; each value max 256 chars (per Razorpay docs).
 * Shop owners see these in Dashboard → Payments / Orders when they open the order.
 */
const NOTE_VALUE_MAX = 250;

export type CustomerForOrder = {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export function buildOrderNotes(
  customer: CustomerForOrder,
  itemsPayload: string,
): Record<string, string> {
  const notes: Record<string, string> = {};

  function appendChunks(baseKey: string, value: string, maxChunks: number) {
    let offset = 0;
    let idx = 0;
    while (offset < value.length && idx < maxChunks) {
      const key = idx === 0 ? baseKey : `${baseKey}_${idx}`;
      notes[key] = value.slice(offset, offset + NOTE_VALUE_MAX);
      offset += NOTE_VALUE_MAX;
      idx += 1;
    }
  }

  appendChunks("order_items", itemsPayload, 5);

  notes.cust_name = customer.fullName.slice(0, NOTE_VALUE_MAX);
  notes.cust_email = customer.email.slice(0, NOTE_VALUE_MAX);
  notes.cust_phone = customer.phone.slice(0, NOTE_VALUE_MAX);
  notes.addr_line1 = customer.addressLine1.slice(0, NOTE_VALUE_MAX);
  notes.addr_line2 = (customer.addressLine2 ?? "").slice(0, NOTE_VALUE_MAX);
  notes.addr_city = customer.city.slice(0, NOTE_VALUE_MAX);
  notes.addr_state = customer.state.slice(0, NOTE_VALUE_MAX);
  notes.addr_pin = customer.postalCode.slice(0, NOTE_VALUE_MAX);
  notes.addr_country = customer.country.slice(0, NOTE_VALUE_MAX);

  const count = Object.keys(notes).length;
  if (count > 15) {
    throw new Error(`Too many Razorpay note keys (${count}); shorten cart or contact support.`);
  }

  return notes;
}
