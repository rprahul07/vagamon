import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";

import type { SiteSettings } from "../../lib/types";

/**
 * How to reach us. The details are set in the admin console (Settings →
 * Support), so changing a number never needs a new release. A line without a
 * value is left out.
 */
export function SupportLines({
  support,
  className = "",
  linkClassName = "",
}: {
  support: SiteSettings["support"] | undefined;
  className?: string;
  linkClassName?: string;
}) {
  if (!support) return null;
  const { email, phone, whatsapp, address } = support;
  return (
    <ul className={`space-y-3 text-sm ${className}`}>
      {phone && (
        <Line icon={<Phone className="h-4 w-4" />}>
          <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={linkClassName}>
            {phone}
          </a>
        </Line>
      )}
      {whatsapp && (
        <Line icon={<MessageCircle className="h-4 w-4" />}>
          <a
            href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            WhatsApp us
          </a>
        </Line>
      )}
      {email && (
        <Line icon={<Mail className="h-4 w-4" />}>
          <a href={`mailto:${email}`} className={linkClassName}>
            {email}
          </a>
        </Line>
      )}
      {address && <Line icon={<MapPin className="h-4 w-4" />}>{address}</Line>}
    </ul>
  );
}

function Line({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-0.5 shrink-0 text-gold">{icon}</span>
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}
