/**
 * Plans and billing scaffold.
 *
 * Free events cover a full evening comfortably; Pro removes limits and
 * unlocks the MP4 exports and monograms. Wire real payments here:
 *  - Stripe (global): create Checkout Session, webhook flips event.plan = "pro"
 *  - Paystack (Nigeria): initialize transaction, verify on callback
 * Env: STRIPE_SECRET_KEY, PAYSTACK_SECRET_KEY
 */
export const PLANS = {
  free: {
    photoLimit: Number(process.env.FREE_PHOTO_LIMIT || 250),
    export: false,
  },
  pro: {
    photoLimit: Infinity,
    export: true,
    priceUsd: 19,
  },
};

export function planFor(event) {
  return PLANS[event.plan || "free"];
}
