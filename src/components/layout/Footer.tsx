import { Camera, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";

import { useSiteSettings } from "../../hooks/queries";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { to: "/stays", label: "Stays" },
      { to: "/experiences", label: "Experiences" },
      { to: "/places", label: "Places" },
      { to: "/trekking", label: "Trekking" },
      { to: "/taxi", label: "Taxi & transfers" },
    ],
  },
  {
    title: "Your account",
    links: [
      { to: "/trips", label: "My trips" },
      { to: "/messages", label: "Messages" },
      { to: "/favourites", label: "Saved" },
      { to: "/notifications", label: "Notifications" },
      { to: "/profile", label: "Profile" },
    ],
  },
];

export function Footer() {
  // Contact details are set in the admin console (Settings → Support), so a
  // number change never needs a redeploy. Lines without a value are hidden.
  const support = useSiteSettings().data?.support;
  const address = support?.address ?? "Vagamon, Idukki, Kerala 685503";
  const email = support?.email ?? null;

  return (
    <footer className="mt-24 bg-forest text-mist">
      <div className="container-page grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-serif text-2xl">VagamonHub</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist/70">
            Stays, experiences and the hills of Vagamon — booked slowly, the human way.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid h-10 w-10 place-items-center rounded-full border border-mist/25 transition-colors hover:bg-mist/10"
            >
              <Camera className="h-4 w-4" />
            </a>
            {email && (
              <a
                href={`mailto:${email}`}
                aria-label="Email"
                className="grid h-10 w-10 place-items-center rounded-full border border-mist/25 transition-colors hover:bg-mist/10"
              >
                <Mail className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-mist/75 transition-colors hover:text-mist">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Find us</p>
          <ul className="mt-4 space-y-3 text-sm text-mist/75">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              {address}
            </li>
            {support?.phone && (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`tel:${support.phone.replace(/[^+\d]/g, "")}`} className="hover:text-mist">
                  {support.phone}
                </a>
              </li>
            )}
            {support?.whatsapp && (
              <li className="flex gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a
                  href={`https://wa.me/${support.whatsapp.replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-mist"
                >
                  WhatsApp us
                </a>
              </li>
            )}
            {email && (
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${email}`} className="hover:text-mist">
                  {email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-mist/15">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-mist/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VagamonHub. All rights reserved.</p>
          <p>Photography from Unsplash · demo catalogue data</p>
        </div>
      </div>
    </footer>
  );
}
