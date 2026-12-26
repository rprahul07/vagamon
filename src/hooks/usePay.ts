import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { ApiError } from "../lib/api";
import { openCheckout, preloadCheckout } from "../lib/razorpay";
import type { Booking, PaymentTarget } from "../lib/types";
import { createPaymentOrder, keys, profileQuery, verifyPayment } from "./queries";
import { useAuth } from "./useAuth";

/** The guest has paid, but the reply confirming it never reached us. */
export class PaymentUnconfirmed extends Error {}

/**
 * Takes a payment from start to finish: the order, Razorpay's window, and the
 * confirmation. Resolves with the paid booking.
 */
export function usePay() {
  const qc = useQueryClient();
  const { email } = useAuth();

  // Warm Razorpay up while the guest is still choosing.
  useEffect(() => {
    preloadCheckout().catch(() => undefined);
  }, []);

  return async (target: PaymentTarget, description: string): Promise<Booking> => {
    const [order, guest] = await Promise.all([
      createPaymentOrder(target),
      // Only fills in Razorpay's form, so the guest can still pay without it.
      qc.ensureQueryData(profileQuery).catch(() => undefined),
    ]);
    const paid = await openCheckout(order, {
      description,
      name: guest?.displayName,
      email: email ?? undefined,
      phone: guest?.phone ?? undefined,
    });
    try {
      return await verifyPayment(paid);
    } catch (e) {
      // The server also checks with Razorpay by itself every few minutes, so
      // losing this reply delays the booking but doesn't lose the payment.
      if (e instanceof ApiError && (e.status === 0 || e.status === 429 || e.status >= 500)) {
        throw new PaymentUnconfirmed();
      }
      throw e;
    } finally {
      qc.invalidateQueries({ queryKey: keys.bookings });
      qc.invalidateQueries({ queryKey: ["booking"] });
    }
  };
}
