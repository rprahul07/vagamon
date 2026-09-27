/**
 * Razorpay Checkout as a promise.
 *
 * The checkout widget is callback-based and has two ways to end that are not
 * errors from the user's point of view (they paid, or they closed it). This
 * turns that into one awaitable result so the pages can branch cleanly.
 */

import type { PaymentOrder } from "../hooks/queries";

export interface RazorpaySuccess {
  orderId: string;
  paymentId: string;
  signature: string;
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export class PaymentDismissed extends Error {
  constructor() {
    super("Payment window closed");
    this.name = "PaymentDismissed";
  }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loading: Promise<void> | null = null;

/**
 * Loads Checkout on first use instead of on every page view: most visitors
 * browse and never pay, and a third-party script shouldn't tax every one of
 * them. Called when a booking panel mounts, so it's warm by the time they tap.
 */
export function preloadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null; // allow a retry on the next attempt
      script.remove();
      reject(new Error("The payment window couldn't load. Check your connection and try again."));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export async function openCheckout(
  order: PaymentOrder,
  details: { description: string; name?: string; email?: string; phone?: string },
): Promise<RazorpaySuccess> {
  await preloadCheckout();
  return new Promise((resolve, reject) => {
    if (!window.Razorpay) {
      reject(new Error("The payment window couldn't load. Check your connection and try again."));
      return;
    }

    const rzp = new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount, // paise, as Razorpay expects
      currency: order.currency,
      name: "VagamonHub",
      description: details.description,
      prefill: { name: details.name ?? "", email: details.email ?? "", contact: details.phone ?? "" },
      theme: { color: "#1B412A" },
      handler: (res: RazorpayResponse) =>
        resolve({
          orderId: res.razorpay_order_id,
          paymentId: res.razorpay_payment_id,
          signature: res.razorpay_signature,
        }),
      modal: { ondismiss: () => reject(new PaymentDismissed()) },
    });

    rzp.on("payment.failed", (r) => reject(new Error(r.error?.description ?? "The payment failed.")));
    rzp.open();
  });
}
