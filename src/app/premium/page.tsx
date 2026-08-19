"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Crown, FileImage, QrCode, Send, Shield, Upload, Wallet, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import type { ManualPremiumPlan, PaymentMethod } from "@/types";

type Plan = { id: ManualPremiumPlan; name: string; amount: number; currency: string; durationDays: number };
type Payment = { id: string; orderId: string; plan: ManualPremiumPlan; amount: number; currency: string; status: string; premiumCode?: string | null; codeStatus?: string; createdAt: number };

const statusLabel: Record<string, string> = { pending: "Payment pending", verified: "Payment verified", rejected: "Payment rejected", activated: "Premium activated" };

export default function PremiumPage() {
  const { user, isPremium, premium } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [upiId, setUpiId] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [instructions, setInstructions] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [selected, setSelected] = useState<ManualPremiumPlan>("monthly");
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", amount: "", utr: "", paymentDate: new Date().toISOString().slice(0, 10), screenshot: "" });

  const token = () => user?.getIdToken() || Promise.reject(new Error("Please sign in"));
  const loadPayments = async () => {
    if (!user) return;
    const response = await fetch("/api/payments/manual", { headers: { Authorization: `Bearer ${await token()}` } });
    if (response.ok) setPayments((await response.json()).payments || []);
  };
  useEffect(() => {
    fetch("/api/payments/settings").then(r => r.json()).then(data => { setPlans(data.plans || []); setCurrency(data.currency || "INR"); setUpiId(data.upiId || ""); setQrCode(data.qrCode || ""); setInstructions(data.instructions || ""); }).catch(() => setError("Payment settings are unavailable."));
    loadPayments().catch(() => {});
  }, [user]);

  const selectedPlan = plans.find(plan => plan.id === selected) || { id: selected, name: selected, amount: 0, currency, durationDays: 0 };
  const money = (amount: number, code = currency) => new Intl.NumberFormat(undefined, { style: "currency", currency: code }).format(amount);
  const copy = async (value: string) => { await navigator.clipboard?.writeText(value); setMessage("Copied to clipboard."); };
  const updateForm = (key: string, value: string) => setForm(current => ({ ...current, [key]: value }));
  const choosePlan = (id: ManualPremiumPlan) => { setSelected(id); const plan = plans.find(item => item.id === id); updateForm("amount", plan ? String(plan.amount) : ""); };
  const readScreenshot = (file: File) => { if (file.size > 1_800_000) { setError("Screenshot must be smaller than 1.8 MB."); return; } const reader = new FileReader(); reader.onload = () => updateForm("screenshot", String(reader.result)); reader.readAsDataURL(file); };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/payments/manual", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await token()}` }, body: JSON.stringify({ ...form, plan: selected, currency, paymentMethod: method, amount: selectedPlan.amount }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("Payment submitted — awaiting verification."); setShowForm(false); setForm(current => ({ ...current, utr: "", screenshot: "" })); await loadPayments();
    } catch (e: any) { setError(e.message || "Unable to submit payment."); } finally { setBusy(false); }
  };

  const redeem = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const code = new FormData(event.currentTarget).get("code"); setBusy(true); setError(""); setMessage("");
    try { const response = await fetch("/api/redeem", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await token()}` }, body: JSON.stringify({ code }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setMessage("Premium activated successfully."); window.location.reload(); } catch (e: any) { setError(e.message || "Unable to redeem code."); } finally { setBusy(false); }
  };

  return <main className="min-h-screen pt-24 pb-20 px-4 sm:px-6" style={{ background: "#080808" }}>
    <div className="max-w-5xl mx-auto">
      {isPremium && <section className="rounded-2xl p-5 mb-8" style={{ background: "rgba(229,9,20,.12)", border: "1px solid rgba(229,9,20,.35)" }}><div className="flex items-center gap-3"><Crown className="text-red-400" fill="currentColor"/><div><h2 className="font-bold text-white">PREMIUM ACTIVE</h2><p className="text-sm text-gray-400">{premium?.plan} plan · expires {premium?.expiresAt ? new Date(premium.expiresAt).toLocaleDateString() : "never"}</p></div></div></section>}
      <header className="text-center mb-10"><Crown className="mx-auto text-red-400 mb-4" size={30}/><h1 className="font-['Orbitron'] text-3xl sm:text-5xl font-bold text-white">FAYNX PREMIUM</h1><p className="text-gray-400 mt-3">Manual payment verification with secure Premium Codes.</p></header>
      {(message || error) && <div className={`mb-6 rounded-xl px-4 py-3 text-sm text-center ${error ? "text-red-300" : "text-green-300"}`} style={{ background: error ? "rgba(229,9,20,.1)" : "rgba(34,197,94,.1)", border: `1px solid ${error ? "rgba(229,9,20,.3)" : "rgba(34,197,94,.3)"}` }}>{error || message}</div>}
      <section className="grid md:grid-cols-3 gap-4 mb-8">{plans.map(plan => <button key={plan.id} onClick={() => choosePlan(plan.id)} className="text-left rounded-2xl p-5 transition-all" style={{ background: selected === plan.id ? "rgba(229,9,20,.16)" : "rgba(255,255,255,.03)", border: `2px solid ${selected === plan.id ? "#e50914" : "rgba(255,255,255,.1)"}` }}><div className="flex justify-between"><span className="font-bold uppercase tracking-wider text-gray-300">{plan.name}</span>{selected === plan.id && <Check className="text-red-400" size={18}/>}</div><div className="text-3xl font-bold text-white mt-4">{money(plan.amount, plan.currency)}</div><p className="text-gray-500 text-sm mt-1">{plan.durationDays} days</p></button>)}</section>
      <section className="rounded-2xl p-5 mb-8" style={{ background: "rgba(14,14,14,.9)", border: "1px solid rgba(229,9,20,.15)" }}><h2 className="font-bold text-white mb-4 flex items-center gap-2"><Wallet size={18} className="text-red-400"/>Choose payment method</h2><div className="grid sm:grid-cols-3 gap-3">{(["upi", "qr", "bank_transfer"] as PaymentMethod[]).map(item => <button key={item} onClick={() => setMethod(item)} className="rounded-xl px-4 py-3 text-sm font-bold" style={{ background: method === item ? "rgba(229,9,20,.18)" : "rgba(255,255,255,.04)", color: method === item ? "#ff6666" : "#888", border: `1px solid ${method === item ? "rgba(229,9,20,.4)" : "rgba(255,255,255,.08)"}` }}>{item === "bank_transfer" ? "Bank Transfer" : item.toUpperCase()}</button>)}</div><div className="mt-5 grid md:grid-cols-2 gap-4"><div className="rounded-xl p-4" style={{ background: "rgba(255,255,255,.03)" }}><p className="text-xs text-gray-500 mb-2">FAYNX UPI ID</p><div className="flex items-center gap-2"><code className="text-white flex-1 break-all">{upiId || "Loading..."}</code><button onClick={() => copy(upiId)} title="Copy UPI ID" className="text-red-400"><Copy size={16}/></button></div><p className="text-gray-500 text-xs mt-3">{instructions}</p></div><div className="rounded-xl p-4 text-center" style={{ background: "rgba(255,255,255,.03)" }}><p className="text-xs text-gray-500 mb-2">UPI QR CODE</p>{qrCode ? <><img src={qrCode} alt="FAYNX payment QR code" className="w-28 h-28 object-contain mx-auto"/><button onClick={() => setShowQr(true)} className="text-sm text-red-400 mt-2 inline-flex items-center gap-2"><QrCode size={15}/>Scan & Pay / Enlarge</button></> : <p className="text-gray-600 text-sm py-10">QR code coming soon</p>}</div></div><button onClick={() => { if (!user) return; choosePlan(selected); setShowForm(true); }} className="btn-primary w-full mt-5" disabled={!user}><Send size={16}/> {user ? "I've Paid" : "Sign in to submit payment"}</button>{!user && <Link href="/login?next=/premium" className="block text-center text-sm text-red-400 mt-3">Sign in or create an account</Link>}</section>
      <section className="rounded-2xl p-5 mb-8" style={{ background: "rgba(14,14,14,.9)", border: "1px solid rgba(255,255,255,.08)" }}><h2 className="font-bold text-white mb-3">Redeem Premium Code</h2><p className="text-sm text-gray-500 mb-4">Enter a code generated for your verified payment.</p><form onSubmit={redeem} className="flex flex-col sm:flex-row gap-3"><input name="code" required placeholder="FAYNX-XXXX-XXXX-XXXX" className="sv-input flex-1 uppercase" disabled={!user || busy}/><button className="btn-primary" disabled={!user || busy}>Redeem Code</button></form></section>
      {payments.length > 0 && <section><h2 className="font-bold text-white mb-3">Your payment history</h2><div className="space-y-3">{payments.map(payment => <div key={payment.id} className="rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.08)" }}><div><p className="text-white font-semibold">{payment.orderId} · {payment.plan}</p><p className="text-gray-500 text-sm">{money(payment.amount, payment.currency)} · {statusLabel[payment.status] || payment.status}</p>{payment.premiumCode && <div className="flex items-center gap-2 mt-2"><code className="text-red-300">{payment.premiumCode}</code><button onClick={() => copy(payment.premiumCode || "")} className="text-red-400"><Copy size={14}/></button></div>}</div><span className="text-xs uppercase text-gray-500">{payment.codeStatus || "pending"}</span></div>)}</div></section>}
    </div>
    {showForm && <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"><form onSubmit={submit} className="w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto" style={{ background: "#111", border: "1px solid rgba(229,9,20,.35)" }}><div className="flex justify-between mb-5"><h2 className="text-white font-bold text-xl">Submit payment</h2><button type="button" onClick={() => setShowForm(false)} className="text-gray-500"><X/></button></div><div className="grid sm:grid-cols-2 gap-3">{[["name", "Name"], ["email", "Email"], ["phone", "Phone number"], ["utr", "UTR / Transaction ID"]].map(([key, label]) => <input key={key} required className="sv-input" type={key === "email" ? "email" : "text"} placeholder={label} value={form[key as keyof typeof form] as string} onChange={e => updateForm(key, e.target.value)}/>)}</div><div className="grid sm:grid-cols-2 gap-3 mt-3"><input className="sv-input" value={`${selectedPlan.name} · ${money(selectedPlan.amount, currency)}`} readOnly/><input className="sv-input" type="date" required value={form.paymentDate} onChange={e => updateForm("paymentDate", e.target.value)}/></div><label className="mt-3 flex items-center gap-2 text-sm text-gray-400"><Upload size={15}/>Optional payment screenshot<input type="file" accept="image/*" className="sr-only" onChange={e => e.target.files?.[0] && readScreenshot(e.target.files[0])}/></label>{form.screenshot && <div className="text-xs text-green-400 flex items-center gap-2 mt-2"><FileImage size={14}/>Screenshot attached</div>}<button className="btn-primary w-full mt-5" disabled={busy}>{busy ? "Submitting..." : "Submit I've Paid"}</button><p className="text-gray-600 text-xs mt-3 flex items-center gap-2"><Shield size={13}/>Your payment remains pending until an authorized admin verifies it.</p></form></div>}
    {showQr && <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowQr(false)}><div className="bg-white p-4 rounded-2xl" onClick={e => e.stopPropagation()}><img src={qrCode} alt="FAYNX payment QR code enlarged" className="max-w-[80vw] max-h-[70vh]"/><button onClick={() => setShowQr(false)} className="w-full mt-3 text-gray-700">Close</button></div></div>}
  </main>;
}
