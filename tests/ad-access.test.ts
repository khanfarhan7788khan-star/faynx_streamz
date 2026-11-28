import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldSuppressAds } from "../src/lib/ad-access.ts";

test("ads remain visible before redemption once entitlement status is confirmed", () => {
  assert.equal(shouldSuppressAds(false, false), false);
});

test("ads are hidden while entitlement is being checked and during active ad-free access", () => {
  assert.equal(shouldSuppressAds(false, true), true);
  assert.equal(shouldSuppressAds(true, false), true);
});

test("ads return after the entitlement expires", () => {
  assert.equal(shouldSuppressAds(false, false), false);
});
