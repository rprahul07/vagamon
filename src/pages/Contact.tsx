import { Link } from "react-router-dom";

import { SupportLines } from "../components/ui/SupportLines";
import { useSiteSettings } from "../hooks/queries";
import { usePageTitle } from "../hooks/usePageTitle";

export default function Contact() {
  usePageTitle("Contact us");
  const support = useSiteSettings().data?.support;
  const reachable = !!(support?.phone || support?.whatsapp || support?.email);

  return (
    <div className="container-page max-w-4xl pb-10 pt-32">
      <p className="eyebrow">Help</p>
      <h1 className="mt-1 font-serif text-4xl sm:text-5xl">Contact us</h1>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="surface p-7">
          <h2 className="font-serif text-2xl">{support?.businessName ?? "VagamonHub"}</h2>
          <p className="mt-2 text-sm text-muted-fg">
            {reachable
              ? "For help with a booking, a payment or your account. Have your booking code ready if you have one."
              : "We're based in Vagamon."}
          </p>
          <SupportLines
            support={support}
            className="mt-6"
            linkClassName="font-semibold text-forest underline-offset-4 hover:underline"
          />
        </section>

        <section className="surface p-7">
          <h2 className="font-serif text-2xl">Already booked?</h2>
          <p className="mt-2 text-sm text-muted-fg">
            Open the trip and message the property there. It&apos;s the quickest way to ask about check-in, meals or
            directions, and the property&apos;s phone number shows there once your stay is approved.
          </p>
          <Link to="/trips" className="btn-primary mt-6">
            My trips
          </Link>
        </section>
      </div>
    </div>
  );
}
