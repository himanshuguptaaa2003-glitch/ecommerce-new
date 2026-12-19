import { test } from "node:test";
import assert from "node:assert/strict";
import { luhnValid, expiryValid, validateCard, paymentRef } from "../lib/payment";

const now = new Date(2026, 5, 15); // 15 June 2026
const good = { name: "Jahnvi", number: "4242 4242 4242 4242", expiry: "12/30", cvv: "123" };

test("a valid test card passes", () => {
  assert.equal(luhnValid("4242424242424242"), true);
  assert.equal(validateCard(good, now), null);
});

test("a one-digit typo is caught by Luhn", () => {
  assert.equal(luhnValid("4242424242424243"), false);
  assert.match(validateCard({ ...good, number: "4242 4242 4242 4241" }, now) ?? "", /doesn't look right/);
});

test("an expired card is rejected", () => {
  assert.equal(expiryValid("05/26", now), false);
  assert.match(validateCard({ ...good, expiry: "01/24" }, now) ?? "", /expired/);
});

test("a card is valid through the last day of its expiry month", () => {
  assert.equal(expiryValid("06/26", new Date(2026, 5, 30, 22, 0)), true);
  assert.equal(expiryValid("06/26", new Date(2026, 6, 1, 0, 0, 1)), false);
  assert.equal(expiryValid("02/28", new Date(2028, 1, 29, 12)), true); // leap year
});

test("a bad CVV is rejected", () => {
  assert.match(validateCard({ ...good, cvv: "12" }, now) ?? "", /CVV/);
  assert.match(validateCard({ ...good, cvv: "abc" }, now) ?? "", /CVV/);
});

test("payment references look like PAY-XXXXXXXX", () => {
  assert.match(paymentRef(), /^PAY-[A-Z0-9]{8}$/);
});
