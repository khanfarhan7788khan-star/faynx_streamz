import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Policies", description: "Draft terms and policies for FAYNX StreamX." };

const sections = [
  ["Acceptance of Terms", "Users must follow the applicable terms when using this website."],
  ["Permitted Use", "Do not misuse the service, interfere with its operation, attempt unauthorized access, or abuse accounts and redeem codes."],
  ["Accounts and Security", "You are responsible for keeping your login credentials secure. Official support will never ask you to share your password or OTP."],
  ["Subscriptions and Payments", "Subscriptions, if offered, provide the benefits stated on the applicable plan page. Review the current price, billing conditions, and applicable refund and cancellation conditions on the purchase screen before payment. No plan prices or additional billing terms are configured in this site's current interface."],
  ["Redeem Codes and Promotions", "Codes may have expiration dates, eligibility conditions, and redemption limits configured by the system. Offers do not promise rewards or access beyond their stated terms."],
  ["Content and Third-Party Services", "Metadata, external links, and third-party services may be subject to their own terms and availability. This page makes no claim about ownership or licensing rights."],
  ["Availability and Changes", "Features may change or become temporarily unavailable. Continuous, uninterrupted service is not guaranteed."],
  ["Privacy", "A Privacy Policy has not been published on this website. The site owner must complete and publish a Privacy Policy before these terms are published as final."],
];

export default function TermsPage() {
  return <article className="mx-auto max-w-4xl px-5 pb-20 pt-28 sm:px-8">
    <div role="status" className="rounded-2xl border border-amber-400/30 bg-amber-400/[.07] p-4 text-sm leading-6 text-amber-100"><strong>Draft — owner review required.</strong> These terms require review by the site owner before publication. A Privacy Policy must also be completed before publication.</div>
    <p className="mt-8 text-xs font-bold uppercase tracking-[.25em] text-red-400">Policies</p>
    <h1 className="mt-3 text-4xl font-bold text-white sm:text-5xl">Terms &amp; Policies</h1>
    <p className="mt-4 leading-7 text-gray-400">Please review these draft terms before using the website.</p>
    <div className="mt-10 space-y-8">{sections.map(([heading, body], index) => <section key={heading} className="border-b border-white/[.08] pb-7">
      <h2 className="text-xl font-semibold text-white"><span className="mr-3 text-sm text-red-400">{String(index + 1).padStart(2, "0")}</span>{heading}</h2>
      <p className="mt-3 leading-7 text-gray-400">{body}</p>
    </section>)}
      <section className="pb-4"><h2 className="text-xl font-semibold text-white"><span className="mr-3 text-sm text-red-400">09</span>Contact</h2><p className="mt-3 leading-7 text-gray-400">Official support channel: <a className="text-red-300 underline underline-offset-4" href="https://t.me/faynx_me" target="_blank" rel="noopener noreferrer">Telegram support</a>.</p></section>
    </div>
  </article>;
}
