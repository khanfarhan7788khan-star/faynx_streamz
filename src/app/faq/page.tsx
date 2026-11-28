import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

export const metadata: Metadata = { title: "FAQ", description: "Frequently asked questions about FAYNX StreamX." };

const groups = [
  { title: "General", items: [
    ["What is FAYNX StreamX?", "FAYNX StreamX helps users discover movies and TV shows through its available catalog and features."],
    ["How do I find a movie or TV show?", "Use the search feature or browse the Movies and TV Shows sections."],
    ["Do I need an account?", "Some features may require an account. Follow the sign-in instructions displayed on the website."],
  ] },
  { title: "Account and Access", items: [
    ["I cannot log in. What should I do?", "Check your internet connection, verify your login details, and try again. Contact support if the issue continues."],
    ["What should I do if a feature is not working?", "Refresh the page, check your connection, and try again. If the issue persists, contact official support."],
  ] },
  { title: "Subscriptions and Payments", items: [
    ["What subscription plans are available?", "No subscription plan pricing is configured in the current website interface. Review the current offer and its price, if any, on the applicable purchase screen before paying."],
    ["What should I do if my payment succeeds but access is not activated?", "Check your account and payment status. Contact official support with your payment reference or receipt if access is still unavailable. Never share your password or OTP."],
    ["How do redeem codes work?", "Open the Redeem Code section, enter your valid code, and follow the on-screen instructions. Access depends on the code's validity and eligibility."],
    ["Can I reuse a redeem code?", "Codes are subject to their configured redemption limit, validity dates, and eligibility. A code may be single-use; check its offer details or contact support if unsure."],
  ] },
  { title: "Technical Support", items: [
    ["How do I report a bug?", "Contact official support through the Help menu and describe the problem. You may attach a screenshot if appropriate, but hide sensitive information."],
  ] },
];

export default function FAQPage() {
  return <div className="mx-auto max-w-4xl px-5 pb-20 pt-28 sm:px-8">
    <p className="text-xs font-bold uppercase tracking-[.25em] text-red-400">Help Center</p>
    <h1 className="mt-3 text-4xl font-bold text-white sm:text-5xl">Frequently asked questions</h1>
    <p className="mt-4 max-w-2xl leading-7 text-gray-400">Answers about finding titles, account access, redeem codes, and getting support.</p>
    <div className="mt-10 space-y-8">{groups.map(group => <section key={group.title}>
      <h2 className="mb-3 text-lg font-semibold text-white">{group.title}</h2>
      <div className="divide-y divide-white/[.08] rounded-2xl border border-white/[.08] bg-white/[.025] px-5">{group.items.map(([question, answer]) => <details key={question} className="group py-4">
        <summary className="cursor-pointer list-none pr-8 font-medium text-gray-200 marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 [&::-webkit-details-marker]:hidden">{question}<span aria-hidden="true" className="float-right text-red-400 transition-transform group-open:rotate-45">＋</span></summary>
        <p className="max-w-3xl pt-3 text-sm leading-6 text-gray-400">{answer}</p>
      </details>)}</div>
    </section>)}</div>
    <div className="mt-10 rounded-2xl border border-red-500/20 bg-red-500/[.04] p-6"><h2 className="font-semibold text-white">Still need help?</h2><p className="mt-2 text-sm text-gray-400">Need help? Contact our official support channel.</p><a href="https://t.me/faynx_me" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"><MessageCircle size={16}/>Contact Support</a></div>
    <p className="mt-6 text-sm text-gray-500">Read our <Link href="/terms" className="text-red-300 underline underline-offset-4">Terms &amp; Policies</Link>.</p>
  </div>;
}
