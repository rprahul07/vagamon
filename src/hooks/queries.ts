import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, idempotencyKey } from "../lib/api";
import type {
  Activity,
  ActivityDetail,
  AppNotification,
  Booking,
  BookingDetail,
  BookingMessage,
  CreateBookingBody,
  Destination,
  DestinationDetail,
  FavoriteItem,
  Hotel,
  HotelDetail,
  MessageThread,
  Profile,
  Review,
  RoomAvailability,
  SiteSettings,
  TaxiService,
} from "../lib/types";

/**
 * Query keys in one place so mutations can invalidate precisely rather than
 * nuking the whole cache after every write.
 */
export const keys = {
  hotels: (q?: string) => ["hotels", q ?? ""] as const,
  hotelsFeatured: ["hotels", "featured"] as const,
  hotel: (id: string) => ["hotel", id] as const,
  hotelReviews: (id: string) => ["hotel", id, "reviews"] as const,
  destinations: (category?: string) => ["destinations", category ?? "all"] as const,
  destination: (id: string) => ["destination", id] as const,
  activities: (category?: string) => ["activities", category ?? "all"] as const,
  activity: (id: string) => ["activity", id] as const,
  taxis: ["taxis"] as const,
  bookings: ["bookings"] as const,
  booking: (id: string) => ["booking", id] as const,
  favorites: ["favorites"] as const,
  notifications: ["notifications"] as const,
  threads: ["threads"] as const,
  thread: (id: string) => ["thread", id] as const,
  profile: ["profile"] as const,
  settings: ["settings"] as const,
};

// ---------------------------------------------------------------- catalog

export const useHotels = (q?: string) =>
  useQuery({
    queryKey: keys.hotels(q),
    queryFn: () => api.get<Hotel[]>("/hotels", { limit: 50, q }),
  });

export const useFeaturedHotels = () =>
  useQuery({ queryKey: keys.hotelsFeatured, queryFn: () => api.get<Hotel[]>("/hotels/featured") });

export const useHotel = (id: string) =>
  useQuery({ queryKey: keys.hotel(id), queryFn: () => api.get<HotelDetail>(`/hotels/${id}`), enabled: !!id });

export const useHotelReviews = (id: string) =>
  useQuery({
    queryKey: keys.hotelReviews(id),
    queryFn: () => api.get<Review[]>(`/hotels/${id}/reviews`, { limit: 6 }),
    enabled: !!id,
  });

/**
 * Live per-room availability for a date range. Disabled until the range is
 * valid — the API rejects past or inverted dates with a 400.
 */
export const useAvailability = (hotelId: string, checkIn: string, checkOut: string, guests: number) =>
  useQuery({
    queryKey: ["availability", hotelId, checkIn, checkOut, guests],
    queryFn: () =>
      api.get<RoomAvailability[]>(`/hotels/${hotelId}/availability`, { checkIn, checkOut, guests }),
    enabled: !!hotelId && !!checkIn && !!checkOut && checkOut > checkIn,
    staleTime: 20_000,
  });

/** [category] is a slug: 'viewpoint', 'trek', 'meadow'… */
export const useDestinations = (category?: string) =>
  useQuery({
    queryKey: keys.destinations(category),
    queryFn: () => api.get<Destination[]>("/destinations", { limit: 50, category }),
  });

export const useDestination = (id: string) =>
  useQuery({
    queryKey: keys.destination(id),
    queryFn: () => api.get<DestinationDetail>(`/destinations/${id}`),
    enabled: !!id,
  });

export const useActivities = (category?: string) =>
  useQuery({
    queryKey: keys.activities(category),
    queryFn: () => api.get<Activity[]>("/activities", { limit: 50, category }),
  });

export const useActivity = (id: string) =>
  useQuery({
    queryKey: keys.activity(id),
    queryFn: () => api.get<ActivityDetail>(`/activities/${id}`),
    enabled: !!id,
  });

export const useTaxis = () =>
  useQuery({ queryKey: keys.taxis, queryFn: () => api.get<TaxiService[]>("/taxis") });

/**
 * Admin-controlled switches: announcement banner, support contact, bookings
 * pause. Resolves to null (not an error) against an API that predates the
 * endpoint, so the site renders exactly as before instead of failing.
 */
export const useSiteSettings = () =>
  useQuery({
    queryKey: keys.settings,
    queryFn: () => api.get<SiteSettings>("/settings").catch(() => null),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: true,
  });

/** The admin's warning-tone announcement, treated as a live hazard alert. */
export const useLiveAlert = () => {
  const { data } = useSiteSettings();
  const a = data?.announcement;
  return a?.enabled && a.tone === "warning" && a.text.trim() ? a : null;
};

// --------------------------------------------------------------- bookings

export const useBookings = (enabled = true) =>
  useQuery({
    queryKey: keys.bookings,
    queryFn: () => api.get<Booking[]>("/bookings", { limit: 50 }),
    enabled,
  });

export const useBooking = (id: string) =>
  useQuery({
    queryKey: keys.booking(id),
    queryFn: () => api.get<BookingDetail>(`/bookings/${id}`),
    enabled: !!id,
  });

/**
 * Creates a stay request (or an activity booking).
 *
 * Hotel bookings land as `pending`/`pending`: the host must approve and assign
 * a room before the guest can pay. Nothing is charged here.
 */
export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBookingBody) =>
      api.post<Booking>("/bookings", body, { "Idempotency-Key": idempotencyKey() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.bookings });
      qc.invalidateQueries({ queryKey: keys.notifications });
    },
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      api.post<Booking>(`/bookings/${id}/cancel`, reason ? { reason } : {}),
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: keys.bookings });
      qc.invalidateQueries({ queryKey: keys.booking(v.id) });
    },
  });
}

// --------------------------------------------------------------- payments

export interface PaymentOrder {
  paymentId: string;
  orderId: string;
  amount: number;
  amountRupees: number;
  currency: string;
  keyId: string;
}

/**
 * Opens a Razorpay order.
 *
 * Two shapes, matching the two booking flows the API supports:
 *   - an approved stay: pass `bookingId` and the SERVER reads the amount off
 *     that row, so a tampered client price is impossible;
 *   - an activity (pay-then-book): pass the amount, since no booking exists.
 */
export const createPaymentOrder = (target: { bookingId: string } | { amountRupees: number }) =>
  api.post<PaymentOrder>(
    "/payments/order",
    "bookingId" in target
      ? { bookingId: target.bookingId, currency: "INR" }
      : { amount: target.amountRupees, currency: "INR" },
  );

interface RazorpayResult {
  orderId: string;
  paymentId: string;
  signature: string;
}

/** Settles an approved stay. `/verify` confirms the existing booking. */
export const verifyStayPayment = (bookingId: string, r: RazorpayResult) =>
  api.post<Booking>("/payments/verify", {
    bookingId,
    razorpayOrderId: r.orderId,
    razorpayPaymentId: r.paymentId,
    razorpaySignature: r.signature,
  });

/** Settles an activity: the booking is created only once payment verifies. */
export const verifyActivityPayment = (booking: CreateBookingBody, r: RazorpayResult) =>
  api.post<Booking>("/payments/verify", {
    booking,
    razorpayOrderId: r.orderId,
    razorpayPaymentId: r.paymentId,
    razorpaySignature: r.signature,
  });

// -------------------------------------------------------------- favorites

export const useFavorites = (enabled = true) =>
  useQuery({
    queryKey: keys.favorites,
    queryFn: () => api.get<FavoriteItem[]>("/favorites", { limit: 50 }),
    enabled,
  });

export function useToggleFavorite() {
  const qc = useQueryClient();
  return useMutation({
    // Removing needs the favourite row's own id (not the entity id), which is
    // why callers look it up from the favourites list first.
    mutationFn: async (v: { kind: "hotel" | "activity" | "destination"; entityId: string; favoriteId?: string }) => {
      if (v.favoriteId) return api.del(`/favorites/${v.favoriteId}`);
      return api.post("/favorites", { kind: v.kind, entityId: v.entityId });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.favorites });
      // isFavorite is embedded in catalog responses, so they're stale now too.
      qc.invalidateQueries({ queryKey: ["hotels"] });
      qc.invalidateQueries({ queryKey: ["activities"] });
      qc.invalidateQueries({ queryKey: ["destinations"] });
    },
  });
}

// ---------------------------------------------------------- notifications

export const useNotifications = (enabled = true) =>
  useQuery({
    queryKey: keys.notifications,
    queryFn: () => api.get<AppNotification[]>("/notifications", { limit: 50 }),
    enabled,
    refetchInterval: 60_000,
  });

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/notifications/read-all"),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.notifications }),
  });
}

// -------------------------------------------------------------- messaging

export const useThreads = (enabled = true) =>
  useQuery({ queryKey: keys.threads, queryFn: () => api.get<MessageThread[]>("/messages"), enabled });

export const useThread = (bookingId: string) =>
  useQuery({
    queryKey: keys.thread(bookingId),
    queryFn: () => api.get<MessageThread>(`/messages/${bookingId}`),
    enabled: !!bookingId,
    refetchInterval: 15_000,
  });

export function useSendMessage(bookingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => api.post<BookingMessage>(`/messages/${bookingId}`, { body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.thread(bookingId) });
      qc.invalidateQueries({ queryKey: keys.threads });
    },
  });
}

export const markThreadRead = (bookingId: string) => api.post(`/messages/${bookingId}/read`);

// ---------------------------------------------------------------- profile

export const useProfile = (enabled = true) =>
  useQuery({ queryKey: keys.profile, queryFn: () => api.get<Profile>("/me"), enabled });

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Profile>) => api.patch<Profile>("/me", patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.profile }),
  });
}
