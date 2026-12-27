import { Link } from "react-router-dom";

import { useSiteSettings } from "../../hooks/queries";
import { useExploreLinks } from "../../hooks/useExploreLinks";
import { SupportLines } from "../ui/SupportLines";

const ACCOUNT = [
  { to: "/trips", label: "My trips" },
  { to: "/messages", label: "Messages" },
  { to: "/favourites", label: "Saved" },
  { to: "/notifications", label: "Notifications" },
  { to: "/profile", label: "Profile" },
];

const HELP = [
  { to: "/about", label: "About us" },
  { to: "/contact", label: "Contact us" },
  { to: "/pricing", label: "Pricing details" },
  { to: "/refunds", label: "Cancellation and refunds" },
  { to: "/shipping", label: "Shipping and delivery" },
  { to: "/terms", label: "Terms and conditions" },
  { to: "/privacy", label: "Privacy policy" },
];

export function Footer() {
  const support = useSiteSettings().data?.support;
  const columns = [
    { title: "Explore", links: useExploreLinks() },
    { title: "Your account", links: ACCOUNT },
    { title: "Help", links: HELP },
  ];

  return (
    <footer className="mt-24 bg-forest text-mist">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-12 py-16 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr_1.3fr]">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-serif text-2xl">VagamonHub</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist/70">
            Stays in the hills of Vagamon, booked slowly, the human way.
          </p>
        </div>

        {columns.map((col) => (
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Reach us</p>
          <SupportLines support={support} className="mt-4 text-mist/75" linkClassName="hover:text-mist" />
        </div>
      </div>

      <div className="border-t border-mist/15">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-mist/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {support?.businessName ?? "VagamonHub"}. All rights reserved.
          </p>
          <p>Photos of each stay belong to the property.</p>
        </div>
      </div>
    </footer>
  );
}
