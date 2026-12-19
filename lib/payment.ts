// SIMULATED payment helpers for a school project.
// Nothing here talks to a bank or payment gateway.

export function luhnValid(digits: string) {
  if (!/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

// A card is valid through the LAST DAY of its expiry month.
export function expiryValid(mmYY: string, now = new Date()) {
  const m = /^(\d{2})\/(\d{2})$/.exec(mmYY.trim());
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  // Day 0 of the next month = last day of this month; end of that day.
  const lastMoment = new Date(year, month, 0, 23, 59, 59, 999);
  return now.getTime() <= lastMoment.getTime();
}

export type CardInput = { name?: string; number?: string; expiry?: string; cvv?: string };

export function validateCard(card: CardInput, now = new Date()): string | null {
  const name = (card.name ?? "").trim();
  const number = (card.number ?? "").replace(/\s+/g, "");
  if (name.length < 2) return "Please enter the name on the card.";
  if (!/^\d{12,19}$/.test(number)) return "Card number should be 12–19 digits.";
  if (!luhnValid(number)) return "That card number doesn't look right. Please check it.";
  if (!/^\d{2}\/\d{2}$/.test((card.expiry ?? "").trim())) return "Expiry should look like MM/YY.";
  if (!expiryValid(card.expiry ?? "", now)) return "This card has expired.";
  if (!/^\d{3,4}$/.test((card.cvv ?? "").trim())) return "CVV should be 3 or 4 digits.";
  return null;
}

export function paymentRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `PAY-${s}`;
}
