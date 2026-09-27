/**
 * DTOs mirrored from the API (src/modules/<module>/<module>.types.ts in the backend).
 *
 * Hand-written rather than generated: the surface the site uses is a subset,
 * and keeping these close lets the UI document what each field means for a
 * booking journey.
 */

export type ApprovalStatus = "not_required" | "pending" | "approved" | "rejected";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "failed";
export type BookingCategory = "upcoming" | "past" | "cancelled";
export type PoolType = "none" | "common" | "private" | "both";

export interface Hotel {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  location: string;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  coverImageUrl: string | null;
  isFeatured: boolean;
  isFavorite: boolean;
  poolType: PoolType;
  poolLabel: string | null;
}

export interface RoomType {
  id: string;
  name: string;
  description: string | null;
  basePrice: number;
  capacity: number;
  bedType: string | null;
  sizeSqft: number | null;
  totalRooms: number;
  hasPrivatePool: boolean;
  images: string[];
  amenities: { code: string; label: string }[];
}

export interface HotelDetail extends Hotel {
  description: string | null;
  distanceFromCenterKm: number | null;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string | null;
  images: string[];
  amenities: { code: string; label: string; icon: string | null }[];
  rooms: RoomType[];
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  location: string;
  distanceLabel: string | null;
  latitude: number | null;
  longitude: number | null;
  rating: number;
  reviewCount: number;
  coverImageUrl: string | null;
  entryFee: number | null;
  bestTimeToVisit: string | null;
  categories: string[];
  isFeatured: boolean;
  isFavorite: boolean;
}

export interface DestinationDetail extends Destination {
  fullDescription: string | null;
  openingTime: string | null;
  closingTime: string | null;
  images: string[];
  highlights: string[];
}

export interface Activity {
  id: string;
  name: string;
  slug: string;
  location: string;
  meetingPoint: string | null;
  category: string | null;
  durationMinutes: number;
  durationLabel: string;
  price: number;
  difficulty: string | null;
  rating: number;
  reviewCount: number;
  coverImageUrl: string | null;
  isFavorite: boolean;
}

export interface ActivitySlot {
  id: string;
  slotDate: string;
  startTime: string;
  capacity: number;
  reservedCount: number;
  spotsLeft: number;
  status: string;
}

export interface ActivityDetail extends Activity {
  description: string | null;
  minimumAge: number;
  maxParticipantsPerSlot: number;
  images: string[];
  included: string[];
  excluded: string[];
  safety: string[];
  guide: { name: string; tagline: string } | null;
  slots: ActivitySlot[];
}

export interface TaxiRoute {
  id: string;
  origin: string;
  destination: string;
  distanceKm: number;
  fare: number;
  isRoundTrip: boolean;
}

export interface TaxiService {
  id: string;
  name: string;
  slug: string;
  vehicleType: "auto" | "sedan" | "suv" | "jeep" | "tempo_traveller";
  vehicleLabel: string;
  vehicleModel: string | null;
  seats: number;
  baseFare: number;
  perKmRate: number;
  waitingChargePerHour: number | null;
  startingFare: number;
  phone: string | null;
  standLocation: string;
  description: string | null;
  rating: number;
  reviewCount: number;
  is24x7: boolean;
  coverImageUrl: string | null;
  routes: TaxiRoute[];
}

export interface Booking {
  id: string;
  type: "hotel" | "activity";
  title: string;
  imageUrl: string | null;
  location: string;
  category: BookingCategory;
  status: BookingStatus;
  checkIn: string | null;
  checkOut: string | null;
  datesLabel: string;
  guests: number;
  subtotalAmount: number;
  extrasAmount: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  confirmationCode: string;
  createdAt: string;
  cancelledAt: string | null;
  cancellationReason: string | null;
  approvalStatus: ApprovalStatus;
  awaitingApproval: boolean;
  awaitingPayment: boolean;
  approvedAt: string | null;
  roomNumber: string | null;
  hostNote: string | null;
  rejectionReason: string | null;
  paymentDueAt: string | null;
  paidAt: string | null;
  hostName: string | null;
  hostPhone: string | null;
  canCallHost: boolean;
  canMessageHost: boolean;
}

export interface BookingDetail extends Booking {
  items: {
    type: string;
    label: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    date: string | null;
  }[];
}

export interface Review {
  id: string;
  userId: string;
  displayName: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
}

export interface Profile {
  id: string;
  displayName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
  homeLocation: string | null;
  profileCompleted: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  route: string | null;
  isRead: boolean;
  createdAt: string;
}

/** GET /favorites row. The saved thing is nested under `entity`. */
export interface FavoriteItem {
  id: string;
  kind: "hotel" | "activity" | "destination";
  entity: {
    id: string;
    name: string;
    imageUrl: string | null;
    price: number | null;
    rating: number;
    location: string | null;
  };
  createdAt: string;
}

/** GET /hotels/:id/availability — one row per room type for the dates. */
export interface RoomAvailability {
  roomTypeId: string;
  roomTypeName: string;
  basePrice: number;
  capacity: number;
  nights: number;
  minAvailable: number;
  isAvailable: boolean;
  estimatedSubtotal: number;
}

export interface ThreadContact {
  name: string;
  phone: string | null;
  canCall: boolean;
  callHint: string | null;
}

export interface MessageThread {
  bookingId: string;
  role: "guest" | "host";
  title: string;
  subtitle: string;
  imageUrl: string | null;
  confirmationCode: string;
  contact: ThreadContact;
  unreadCount: number;
  lastMessage: string | null;
  lastMessageAt: string | null;
  guestName: string;
  stayName: string;
  roomLabel: string;
  datesLabel: string;
  messages?: BookingMessage[];
}

export interface BookingMessage {
  id: string;
  body: string;
  senderRole: "guest" | "host";
  mine: boolean;
  createdAt: string;
  readAt: string | null;
}

/** Body accepted by POST /bookings and nested in POST /payments/verify. */
export type CreateBookingBody =
  | {
      type: "hotel";
      hotelId: string;
      roomTypeId: string;
      checkIn: string;
      checkOut: string;
      guests: { adults: number; children: number; infants: number };
      extras: { label: string; unitPrice: number; quantity: number }[];
    }
  | { type: "activity"; activityId: string; slotId: string; participants: number };

/** GET /settings — app-wide switches set from the admin console (src/modules/settings). */
export interface SiteSettings {
  announcement: {
    enabled: boolean;
    text: string;
    linkLabel: string | null;
    linkUrl: string | null;
    tone: "info" | "success" | "warning";
  };
  support: { email: string | null; phone: string | null; whatsapp: string | null; address: string | null };
  bookings: { paused: boolean; message: string };
}
