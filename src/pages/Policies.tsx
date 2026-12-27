import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { SupportLines } from "../components/ui/SupportLines";
import { useSiteSettings } from "../hooks/queries";
import { usePageTitle } from "../hooks/usePageTitle";

const UPDATED = "26 December 2026";

/** The pages Razorpay asks for. All share one plain layout. */
function PolicyPage({
  title,
  intro,
  dated = true,
  children,
}: {
  title: string;
  intro: ReactNode;
  dated?: boolean;
  children: ReactNode;
}) {
  usePageTitle(title);
  return (
    <article className="container-page max-w-3xl pb-10 pt-32">
      <p className="eyebrow">Help</p>
      <h1 className="mt-1 font-serif text-4xl sm:text-5xl">{title}</h1>
      {dated && <p className="mt-3 text-xs text-muted-fg">Last updated {UPDATED}</p>}
      <p className="mt-6 text-lg leading-relaxed text-ink/85">{intro}</p>
      {children}
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink/80 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
        {children}
      </div>
    </section>
  );
}

function To({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-semibold text-forest underline underline-offset-4 hover:no-underline">
      {children}
    </Link>
  );
}

export function About() {
  const support = useSiteSettings().data?.support;
  return (
    <PolicyPage
      title="About us"
      dated={false}
      intro={
        <>
          VagamonHub is a website and app for booking resorts, villas and homestays in Vagamon, a hill town in Idukki,
          Kerala.{support?.businessName && ` It is run by ${support.businessName}.`}
        </>
      }
    >
      <Section title="What we do">
        <p>
          Each stay is run by its own owner and team. We show its photos, rooms and prices, pass on your request and
          messages, and take your payment online.
        </p>
      </Section>
      <Section title="How booking works">
        <ul>
          <li>Choose your dates and send a request. This is free.</li>
          <li>The property checks that it has a room for you and approves the request.</li>
          <li>You pay online through Razorpay, and your stay is confirmed with a booking code.</li>
        </ul>
      </Section>
      <Section title="Reach us">
        <p>
          For help with a booking, a payment or your account, <To to="/contact">contact us</To>.
        </p>
      </Section>
      <SupportLines
        support={support}
        className="mt-5"
        linkClassName="font-semibold text-forest underline-offset-4 hover:underline"
      />
    </PolicyPage>
  );
}

export function Pricing() {
  return (
    <PolicyPage
      title="Pricing details"
      intro="The booking panel on each stay shows the full amount, with GST, before you send a request. That is the amount you pay."
    >
      <Section title="What the price covers">
        <ul>
          <li>Prices are in Indian rupees, per room per night, for the number of guests shown with the room.</li>
          <li>If a room can take more people, its extra-guest price per night is shown with it.</li>
          <li>We don&apos;t add a booking or payment fee.</li>
        </ul>
      </Section>
      <Section title="GST">
        <p>
          GST is 5% when a night costs ₹7,500 or less, and 18% when it costs more. Extra guests count towards that
          amount.
        </p>
        <p>
          For example, two nights at ₹4,000 come to ₹8,000, plus ₹400 GST: ₹8,400 in total. Two nights at ₹10,000 come
          to ₹20,000, plus ₹3,600 GST: ₹23,600 in total.
        </p>
      </Section>
      <Section title="When you pay">
        <p>
          Sending a request is free. Once the property approves it, you pay online through Razorpay before the deadline
          shown on your trip, which is usually 24 hours. If you don&apos;t pay in time, the room is released and nothing
          is charged.
        </p>
        <p>Prices can change, but not for a request you&apos;ve already sent.</p>
      </Section>
    </PolicyPage>
  );
}

export function Refunds() {
  return (
    <PolicyPage
      title="Cancellation and refunds"
      intro="Before you pay, you can withdraw a request for free. After you pay, the property's own cancellation terms apply."
    >
      <Section title="How to cancel">
        <p>
          Open <To to="/trips">My trips</To>, choose the booking and select &ldquo;Withdraw request&rdquo; or
          &ldquo;Cancel booking&rdquo;. If you can&apos;t get to your account, <To to="/contact">contact us</To>.
        </p>
      </Section>
      <Section title="What you get back">
        <ul>
          <li>
            Each stay&apos;s cancellation terms are on its page, and on your trip before you pay. Some properties confirm
            their terms when they approve your request. The date you cancel decides how much is refunded.
          </li>
          <li>If the property can&apos;t host you after you&apos;ve paid, you get the full amount back.</li>
          <li>
            If a payment can&apos;t be matched to a booking, for example because you paid twice or after the deadline, we
            refund it in full automatically.
          </li>
        </ul>
      </Section>
      <Section title="When it arrives">
        <p>
          Refunds go back to the card, bank account or UPI ID you paid with. After we send a refund, banks usually take 5
          to 7 working days to show it.
        </p>
      </Section>
    </PolicyPage>
  );
}

export function Shipping() {
  return (
    <PolicyPage title="Shipping and delivery" intro="We don't ship anything. Bookings are confirmed online.">
      <Section title="How your booking reaches you">
        <p>
          As soon as your payment goes through, the booking shows as confirmed in <To to="/trips">My trips</To>, with its
          booking code. There is nothing to print or wait for, and no delivery charge.
        </p>
        <p>If you&apos;ve paid and the booking still isn&apos;t confirmed after an hour, please contact us.</p>
      </Section>
    </PolicyPage>
  );
}

export function Terms() {
  const name = useSiteSettings().data?.support.businessName;
  return (
    <PolicyPage
      title="Terms and conditions"
      intro={
        <>
          VagamonHub{name && `, run by ${name},`} is a website and app for booking stays in Vagamon, Kerala. The stays are
          run by their own owners and teams. By using VagamonHub you agree to these terms.
        </>
      }
    >
      <Section title="Your account">
        <ul>
          <li>You must be 18 or older to book.</li>
          <li>Give your real name and a phone number that works, so the property can reach you.</li>
          <li>Keep your password to yourself. Bookings made from your account are your responsibility.</li>
        </ul>
      </Section>
      <Section title="Booking and paying">
        <ul>
          <li>
            A request isn&apos;t a booking yet. Your stay is confirmed when the property has approved it and your payment
            has gone through.
          </li>
          <li>
            Prices and GST are explained in <To to="/pricing">Pricing details</To>, and refunds in{" "}
            <To to="/refunds">Cancellation and refunds</To>.
          </li>
          <li>Don&apos;t send requests you don&apos;t mean to keep. We may refuse them or close the account.</li>
        </ul>
      </Section>
      <Section title="At the property">
        <ul>
          <li>Bring a government photo ID for every adult. Properties need to see it at check-in.</li>
          <li>Check-in and check-out times are on the stay&apos;s page and on your trip.</li>
          <li>Follow the house rules, and don&apos;t bring more people than you booked for.</li>
          <li>The property may charge you for damage you cause.</li>
        </ul>
      </Section>
      <Section title="Who is responsible for what">
        <p>
          We show each stay with the photos and details the property publishes, and pass on your request, messages and
          payment. The property is responsible for the stay itself. If something isn&apos;t right when you arrive, tell the
          property first, then <To to="/contact">tell us</To>.
        </p>
      </Section>
      <Section title="Changes and law">
        <p>
          We may update these terms. The version that applies to a booking is the one shown here on the day you booked.
          Indian law applies.
        </p>
      </Section>
    </PolicyPage>
  );
}

export function Privacy() {
  return (
    <PolicyPage
      title="Privacy policy"
      intro="We keep only what we need to run your bookings. We don't show ads, use tracking tools or sell your details."
    >
      <Section title="What we keep">
        <ul>
          <li>Your name, email address and phone number, and anything else you add to your profile.</li>
          <li>Your requests, bookings, saved stays, messages with properties, and what you write in travel circles.</li>
          <li>
            The amount, date and reference of each payment. Razorpay handles your card, bank or UPI details, and we never
            see them.
          </li>
        </ul>
      </Section>
      <Section title="Who sees it">
        <ul>
          <li>The property you book with sees your name and booking, and your phone number once it approves.</li>
          <li>
            Travel circles are group chats in the app. Anyone signed in can read them, and sees your first name next to
            what you write.
          </li>
          <li>Razorpay processes payments and gets your name, email address and phone number to do so.</li>
          <li>Supabase stores our accounts and data. Amazon Web Services and Netlify run the app and website.</li>
          <li>
            Google provides the maps and lettering on this website, so your browser contacts Google when you open it.
          </li>
          <li>We share details with the authorities only when the law requires it.</li>
        </ul>
      </Section>
      <Section title="On your device">
        <p>
          Your browser stores your sign-in, so you stay signed in, and remembers a notice you&apos;ve closed. Signing out
          removes your sign-in.
        </p>
      </Section>
      <Section title="Your choices">
        <p>
          You can change your details in <To to="/profile">your profile</To>. To get a copy of your data or have your
          account deleted, <To to="/contact">contact us</To>. We may have to keep records of payments for as long as tax
          law requires.
        </p>
      </Section>
    </PolicyPage>
  );
}
