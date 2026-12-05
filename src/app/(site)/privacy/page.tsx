import type { Metadata } from "next";
import Link from "next/link";
import { SparkleField } from "@/components/Art";
import { fullAddress, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses and protects your personal information when you book, in line with South Africa's POPIA.`,
  alternates: { canonical: "/privacy" },
};

const h2 = "mt-10 font-display text-2xl text-berry";
const ul = "mt-3 list-disc space-y-1.5 pl-6";

export default function Privacy() {
  return (
    <>
      <header className="bg-dreamy relative overflow-hidden px-6 pb-14 pt-40 text-center">
        <SparkleField />
        <p className="relative text-xs uppercase tracking-[0.5em] text-hot">Your information</p>
        <h1 className="relative mt-4 font-display text-5xl sm:text-7xl">Privacy <em className="pink-text">policy</em></h1>
        <p className="relative mx-auto mt-4 max-w-md text-plum/75">Plain words about what we keep, why, and your rights under POPIA.</p>
      </header>

      <section className="bg-dreamy px-6 pb-24">
        <article className="mx-auto max-w-3xl rounded-[2rem] border-4 border-white bg-white p-7 leading-relaxed text-plum/90 shadow-[0_24px_50px_-28px_rgba(255,79,154,.7)] sm:p-12">
          <p className="text-sm text-plum/60">Last updated: 6 December 2026</p>
          <p className="mt-4">
            {site.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) respects your privacy. This page explains how we handle your personal information when you
            use this website or book an appointment, as required by the Protection of Personal Information Act, 2013 (POPIA).
          </p>

          <h2 className={h2}>Who is responsible</h2>
          <p className="mt-3">
            {site.name}, {fullAddress}. For anything about your information, contact us at{" "}
            <a className="underline" href={`mailto:${site.email}`}>{site.email}</a> or on WhatsApp/phone at {site.phone}. The owner of {site.name} acts as our Information Officer.
          </p>

          <h2 className={h2}>What we collect</h2>
          <ul className={ul}>
            <li><strong>Your booking details:</strong> your name, WhatsApp/phone number and email address, the services, date and time you choose, and any notes you add.</li>
            <li><strong>Inspiration photos</strong> you choose to upload so we can see the nails you want. We remove location data from them.</li>
            <li><strong>Technical information:</strong> your IP address is used briefly to limit repeated requests and keep the site safe. Our hosting provider also keeps standard server logs.</li>
          </ul>
          <p className="mt-3">We do <strong>not</strong> collect card details. The deposit is paid by EFT directly to our bank account, and any proof of payment you send us on WhatsApp stays in that chat.</p>

          <h2 className={h2}>Why we use it</h2>
          <ul className={ul}>
            <li>To make, confirm and manage your appointment.</li>
            <li>To contact you about it (confirmation, changes, reminders), by email, phone or WhatsApp.</li>
            <li>To prepare for your appointment, for example looking at your inspiration photos.</li>
            <li>To keep business records and protect the site from abuse.</li>
          </ul>
          <p className="mt-3">We do not sell your information and we do not use it for advertising. We only send you messages about your booking.</p>

          <h2 className={h2}>Who it is shared with</h2>
          <p className="mt-3">We use trusted service providers to run the site. They only process your information on our behalf:</p>
          <ul className={ul}>
            <li><strong>Vercel</strong>, which hosts the website.</li>
            <li><strong>Neon</strong>, which stores our database. Our data is stored in <strong>Frankfurt, Germany</strong>.</li>
            <li><strong>Brevo</strong>, which delivers our booking emails.</li>
            <li><strong>Google</strong>, which provides the map on our Contact page. If you tap &ldquo;Add to Google Calendar&rdquo;, you are taken to Google.</li>
            <li><strong>WhatsApp</strong>, when you message us there.</li>
          </ul>
          <p className="mt-3">Some of these providers handle information outside South Africa. Your information is kept with providers that protect it under laws and agreements that offer a similar level of protection to POPIA.</p>

          <h2 className={h2}>Cookies</h2>
          <p className="mt-3">
            This website does not use advertising or tracking cookies, and we do not run analytics on visitors. A small sign-in cookie is used for our staff admin area only.
            The map on the Contact page is provided by Google, which may set its own cookies.
          </p>

          <h2 className={h2}>How long we keep it</h2>
          <p className="mt-3">We keep your booking details for as long as we need them to run your appointment and for our normal business and tax records. Inspiration photos are used for your appointment. If you would like your details deleted sooner, ask us.</p>

          <h2 className={h2}>How we protect it</h2>
          <p className="mt-3">
            The site uses encrypted (HTTPS) connections. Your booking page can only be opened with a private link that we email to you. Only authorised staff can open the admin area,
            and it requires a personal login. Banking details are shown only after a booking is made. No online system is perfectly secure, but we take reasonable steps to protect your information.
          </p>

          <h2 className={h2}>Your rights</h2>
          <p className="mt-3">You can ask us at any time to:</p>
          <ul className={ul}>
            <li>tell you what personal information we hold about you;</li>
            <li>correct information that is wrong or out of date;</li>
            <li>delete your information;</li>
            <li>stop using your information for a purpose, or withdraw your consent.</li>
          </ul>
          <p className="mt-3">
            Contact us using the details above and we will respond as soon as we reasonably can. If you are unhappy with how we have handled your information, you also have the
            right to complain to the Information Regulator (South Africa) at{" "}
            <a className="underline" href="https://inforegulator.org.za" target="_blank" rel="noopener">inforegulator.org.za</a>.
          </p>

          <h2 className={h2}>Children</h2>
          <p className="mt-3">Online booking is meant for adults. If you are under 18, please ask a parent or guardian to make the booking for you.</p>

          <h2 className={h2}>Changes to this policy</h2>
          <p className="mt-3">If we change how we handle your information, we will update this page and the date at the top.</p>

          <p className="mt-10 text-center"><Link href="/book" className="inline-block rounded-full bg-gradient-to-r from-hot to-bubble px-8 py-3 text-xs font-medium uppercase tracking-[0.25em] text-white shadow-lg">Book your set</Link></p>
        </article>
      </section>
    </>
  );
}
