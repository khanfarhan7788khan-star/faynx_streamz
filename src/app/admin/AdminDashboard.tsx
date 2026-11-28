"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { BarChart3, ClipboardList, Codesandbox, Clapperboard, Crown, LayoutDashboard, Menu, Search, Settings, Shield, Users, X } from "lucide-react";
import { validateGeneratedCodes } from "@/lib/redeem";

type View = "overview" | "users" | "codes" | "access" | "history" | "analytics" | "audit" | "settings" | "rewards";
const navigation: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard }, { id: "users", label: "Users", icon: Users },
  { id: "codes", label: "Redeem Codes", icon: Codesandbox }, { id: "access", label: "Ads-Free Access", icon: Crown },
  { id: "history", label: "Redemption History", icon: ClipboardList }, { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "audit", label: "Audit Logs", icon: Shield }, { id: "settings", label: "Settings", icon: Settings }, { id: "rewards", label: "Smartlink Rewards", icon: Clapperboard },
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const [view, setView] = useState<View>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [createdCodes, setCreatedCodes] = useState<string[]>([]);
  const [count, setCount] = useState("1");
  const [duration, setDuration] = useState("30");
  const [unit, setUnit] = useState("days");
  const [note, setNote] = useState("");
  const [maxRedemptions, setMaxRedemptions] = useState("1");
  const [targetUid, setTargetUid] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [redeemBy, setRedeemBy] = useState("");
  const [expiryAt, setExpiryAt] = useState("");
  const [page, setPage] = useState(0);
  const [codeStatus, setCodeStatus] = useState("all");
  const [rewardSettings, setRewardSettings] = useState<{ offer_enabled?: number; reward_duration_hours?: number } | null>(null);

  const api = useCallback(async (path: string, init?: RequestInit) => {
    if (!user) throw new Error("Sign in with an administrator account.");
    const token = await user.getIdToken();
    const response = await fetch(path, { ...init, cache: "no-store", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...init?.headers } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || (response.status === 403 ? "This account is not an administrator." : "Request failed."));
    return data;
  }, [user]);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const query = view === "overview" ? "overview" : view === "access" || view === "users" ? "users" : view === "history" ? "redemptions" : view === "analytics" ? "overview" : view;
      const data = await api(`/api/admin?view=${query}${query === "users" && search ? `&q=${encodeURIComponent(search)}` : ""}`);
      setRows(data.rows || data.recent || []);
      setStats(data.stats || {});
      if (view === "rewards") setRewardSettings(data.settings || null);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load dashboard data."); }
  }, [api, search, view]);

  useEffect(() => { if (user) void refresh(); }, [user, refresh]);

  const filtered = useMemo(() => {
    const searched = !search || view === "users" || view === "access" ? rows : rows.filter((row) => JSON.stringify(row).toLowerCase().includes(search.toLowerCase()));
    return view === "codes" && codeStatus !== "all" ? searched.filter((row) => row.status === codeStatus) : searched;
  }, [rows, search, view, codeStatus]);

  async function submit(action: Record<string, unknown>) {
    setBusy(true); setError("");
    if (action.action === "generate") setCreatedCodes([]);
    try {
      const result = await api("/api/admin", { method: "POST", body: JSON.stringify(action) });
      if (action.action === "generate") setCreatedCodes(validateGeneratedCodes(result.codes, Number(action.count)));
      else setCreatedCodes([]);
      await refresh();
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Action failed."); }
    finally { setBusy(false); }
  }

  async function revoke(row: Record<string, unknown>) {
    const isCode = view === "codes";
    const target = String(isCode ? row.id : row.uid);
    if (!window.confirm(isCode ? "Revoke this unused code? This cannot be undone." : `Revoke ads-free access for ${target}? This takes effect immediately.`)) return;
    await submit(isCode ? { action: "revoke-code", id: target } : { action: "revoke-entitlement", uid: target });
  }

  async function exportCodes() {
    try {
      const data = await api("/api/admin?view=codes");
      const fields = ["id", "created_by", "created_at", "duration_ms", "starts_at", "redeem_by", "max_redemptions", "redeemed_count", "note", "revoked_at"];
      const csv = [fields.join(","), ...(data.rows || []).map((row: Record<string, unknown>) => fields.map((field) => JSON.stringify(row[field] ?? "")).join(","))].join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "faynx-redeem-codes.csv"; a.click(); URL.revokeObjectURL(a.href);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Export failed."); }
  }

  const title = navigation.find((item) => item.id === view)?.label || "Overview";
  const showGenerator = view === "codes";
  const allRows = view === "overview" ? rows : filtered;
  const rowsToShow = allRows.slice(page * 20, (page + 1) * 20);

  return <div className="min-h-screen bg-[#08090d] text-slate-100">
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-white/[.07] bg-[#0d0e13] p-5 transition-transform lg:translate-x-0 ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-9 flex items-center justify-between"><div><div className="font-['Orbitron'] text-lg font-bold tracking-widest text-red-400">FAYNX</div><div className="mt-1 text-[10px] uppercase tracking-[.25em] text-slate-600">Control center</div></div><button className="lg:hidden" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={19}/></button></div>
      <nav className="space-y-1">{navigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setView(id); setMobileNav(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${view === id ? "bg-red-500/10 font-semibold text-red-300" : "text-slate-500 hover:bg-white/[.04] hover:text-white"}`}><Icon size={17}/>{label}</button>)}</nav>
      <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-white/[.06] bg-white/[.025] p-3 text-xs text-slate-500"><Shield size={15} className="mb-2 text-emerald-400"/>Protected by verified Firebase admin claims</div>
    </aside>
    {mobileNav && <button className="fixed inset-0 z-30 bg-black/70 lg:hidden" onClick={() => setMobileNav(false)} aria-label="Close navigation overlay"/>}
    <main className="min-h-screen lg:pl-64"><header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/[.07] bg-[#08090d]/90 px-5 py-4 backdrop-blur-xl md:px-9"><div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu/></button><div><p className="text-xs text-slate-600">FAYNX / Admin</p><h1 className="text-lg font-semibold">{title}</h1></div></div><div className="hidden items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-xs text-slate-400 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-400"/>{user?.email || "Account"}</div></header>
      <section className="mx-auto max-w-7xl space-y-6 p-5 md:p-9">
        {authLoading && <p className="text-sm text-slate-500">Checking your account…</p>}
        {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/[.06] p-4 text-sm text-red-300">{error} <button className="ml-3 underline" onClick={() => void refresh()}>Retry</button></div>}
        {view === "overview" && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Codes created", stats.codes], ["Successful redemptions", stats.redemptions], ["Active ads-free users", stats.activeEntitlements], ["Expired codes", stats.expiredCodes]].map(([label, value]) => <article key={String(label)} className="rounded-2xl border border-white/[.07] bg-white/[.025] p-5"><p className="text-xs text-slate-500">{label}</p><p className="mt-3 text-3xl font-semibold">{value ?? "—"}</p></article>)}</div>}
        {view === "rewards" && <div className="space-y-5"><div className="grid gap-3 sm:grid-cols-4">{[["Offer visits", stats.total], ["Active rewards", stats.active], ["Expired", stats.expired], ["Rejected", stats.rejected]].map(([label, value]) => <article key={String(label)} className="rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold">{value ?? 0}</p></article>)}</div><div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5"><h2 className="font-semibold">UPLCM sponsored offer</h2><p className="mt-1 text-xs leading-5 text-amber-200/70">Automatic reward activation is locked off because available provider documentation does not establish an authenticated rewarded completion callback.</p><div className="mt-4 flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-sm"><input id="rewardOfferEnabled" type="checkbox" key={String(rewardSettings?.offer_enabled ?? 1)} defaultChecked={rewardSettings?.offer_enabled !== 0}/> Offer enabled</label><label className="text-xs text-slate-400">Configured reward duration<select id="rewardDuration" className="sv-input ml-2 w-28" key={String(rewardSettings?.reward_duration_hours ?? 24)} defaultValue={rewardSettings?.reward_duration_hours ?? 24}>{[1,3,6,12,24].map((h)=><option key={h} value={h}>{h} hour{h>1?"s":""}</option>)}</select></label><button disabled={busy} onClick={() => void submit({ action: "update-reward-settings", offerEnabled: (document.getElementById("rewardOfferEnabled") as HTMLInputElement).checked, durationHours: (document.getElementById("rewardDuration") as HTMLSelectElement).value })} className="btn-primary">Save settings</button></div><p className="mt-3 text-[11px] text-slate-500">Activation remains disabled by the backend regardless of these settings.</p></div></div>}{showGenerator && <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5 md:p-6"><div className="mb-5"><h2 className="font-semibold">Generate redeem codes</h2><p className="mt-1 text-xs text-slate-500">The redeem code is shown once after creation and is never stored in plaintext. The UUID in the table is an internal record ID, not a redeem code.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><label className="text-xs text-slate-500">Count (up to 99)<input className="sv-input mt-2" type="number" min="1" max="99" value={count} onChange={(e) => setCount(e.target.value)}/></label><label className="text-xs text-slate-500">Duration<input className="sv-input mt-2" type="number" min="1" value={duration} onChange={(e) => setDuration(e.target.value)}/></label><label className="text-xs text-slate-500">Unit<select className="sv-input mt-2" value={unit} onChange={(e) => setUnit(e.target.value)}><option value="minutes">Minutes</option><option value="hours">Hours</option><option value="days">Days</option></select></label><label className="text-xs text-slate-500">Max redemptions<input className="sv-input mt-2" type="number" min="1" max="10000" value={maxRedemptions} onChange={(e) => setMaxRedemptions(e.target.value)}/></label><label className="text-xs text-slate-500">Activation time (optional)<input className="sv-input mt-2" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)}/></label><label className="text-xs text-slate-500">Redeem before (optional)<input className="sv-input mt-2" type="datetime-local" value={redeemBy} onChange={(e) => setRedeemBy(e.target.value)}/></label><label className="text-xs text-slate-500 xl:col-span-2">Internal note<input className="sv-input mt-2" maxLength={240} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional"/></label></div><button disabled={busy} onClick={() => void submit({ action: "generate", count, duration, unit, maxRedemptions, note, startsAt: startsAt ? new Date(startsAt).toISOString() : undefined, redeemBy: redeemBy ? new Date(redeemBy).toISOString() : undefined })} className="btn-primary mt-5">{busy ? "Generating…" : "Generate codes"}</button>
          {createdCodes.length > 0 && <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[.05] p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-emerald-300">Codes created — copy them now</p><button className="text-xs underline" onClick={() => void navigator.clipboard.writeText(createdCodes.join("\n"))}>Copy all</button></div><pre className="mt-3 whitespace-pre-wrap font-mono text-sm text-slate-300">{createdCodes.join("\n")}</pre></div>}</div>}
        {view === "access" && <div className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5"><h2 className="font-semibold">Grant or adjust ads-free access</h2><p className="mt-1 text-xs text-slate-500">Search is limited to UIDs with an entitlement record.</p><div className="mt-4 flex max-w-5xl flex-wrap gap-3"><input className="sv-input flex-1" placeholder="Firebase UID" value={targetUid} onChange={(e) => setTargetUid(e.target.value)}/><input id="grantDuration" className="sv-input w-28" type="number" defaultValue="30" min="1"/><select id="grantUnit" className="sv-input w-32" defaultValue="days"><option value="hours">Hours</option><option value="days">Days</option></select><button disabled={busy} onClick={() => void submit({ action: "grant", uid: targetUid, duration: (document.getElementById("grantDuration") as HTMLInputElement)?.value, unit: (document.getElementById("grantUnit") as HTMLSelectElement)?.value })} className="btn-primary">Grant / extend</button><input aria-label="Set expiry" className="sv-input w-64" type="datetime-local" value={expiryAt} onChange={(e) => setExpiryAt(e.target.value)}/><button disabled={busy || !expiryAt} onClick={() => { if (window.confirm("Change this user's expiry? Setting an earlier date shortens access immediately.")) void submit({ action: "set-expiry", uid: targetUid, expiresAt: expiryAt ? new Date(expiryAt).toISOString() : "" }); }} className="btn-ghost">Set expiry</button></div></div>}
        {(["users", "access", "codes", "history", "audit"].includes(view)) && <div className="flex items-center gap-3"><div className="relative max-w-md flex-1"><Search className="absolute left-3 top-3 text-slate-600" size={16}/><input className="sv-input pl-10" placeholder={view === "users" || view === "access" ? "Search by Firebase UID" : "Search records"} value={search} onChange={(e) => { setPage(0); setSearch(e.target.value); }}/></div>{view === "codes" && <select className="sv-input w-40" aria-label="Filter codes by status" value={codeStatus} onChange={(event) => { setPage(0); setCodeStatus(event.target.value); }}><option value="all">All statuses</option>{["Active", "Scheduled", "Redeemed", "Exhausted", "Expired", "Revoked"].map((status) => <option key={status} value={status}>{status}</option>)}</select>}</div>}
        {(["codes", "users", "access", "history", "analytics", "audit", "settings", "rewards"].includes(view)) && <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">{view === "analytics" ? "Only measured code and entitlement activity is available. Traffic and ad statistics are not connected." : view === "settings" ? "Security and deployment settings are documented in the repository README." : `${allRows.length} records loaded · page ${page + 1}`}</p>{view === "codes" && <button className="btn-ghost" onClick={() => void exportCodes()}>Export CSV</button>}</div>}
        {!["overview", "access", "settings"].includes(view) && <div className="overflow-hidden rounded-2xl border border-white/[.08] bg-white/[.02]"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="border-b border-white/[.07] text-slate-500"><tr>{(view === "codes" ? ["Record ID", "Creator UID", "Created", "Duration", "Uses", "Status", "Action"] : view === "users" ? ["Firebase UID", "Status", "Expiry", "Grant source", "Redemptions", "Action"] : view === "rewards" ? ["Reward ID", "User UID", "Created", "Duration", "Expiry", "Verification / transaction"] : ["User / Actor", "Action / Note", "Date", "Duration / Details", "Expiry", "Target"]).map((item) => <th key={item} className="px-4 py-3 font-medium">{item}</th>)}</tr></thead><tbody className="divide-y divide-white/[.05]">{rowsToShow.map((row, i) => {
          const createdAt = Number(row.created_at || row.redeemed_at || row.updated_at || 0);
          const isCode = view === "codes";
          const status = String(row.status || "—");
          const durationMs = Number(row.duration_ms || 0);
          const durationLabel = durationMs >= 86_400_000 ? `${Math.floor(durationMs / 86_400_000)} days` : durationMs >= 3_600_000 ? `${Math.floor(durationMs / 3_600_000)} hours` : durationMs ? `${Math.floor(durationMs / 60_000)} minutes` : "—";
          return <tr key={String(row.id || row.uid || i)} className="text-slate-300"><td className="px-4 py-3 font-mono">{String(view === "rewards" ? row.id || "—" : isCode ? row.id : row.uid || "—")}</td><td className="px-4 py-3">{String(view === "rewards" ? row.uid || "—" : isCode ? row.created_by : row.action || row.note || row.status || row.code_id || "—")}</td><td className="px-4 py-3">{createdAt ? new Date(createdAt).toLocaleString() : "—"}</td><td className="px-4 py-3">{isCode ? durationLabel : view === "rewards" ? String(row.verification_status || row.status || "—") : row.duration_ms ? durationLabel : String(row.grant_source || row.details_json || "—")}</td><td className="px-4 py-3">{isCode ? `${Math.max(0, Number(row.max_redemptions) - Number(row.redeemed_count))} left` : row.expires_at ? new Date(Number(row.expires_at)).toLocaleString() : row.entitlement_expires_at ? new Date(Number(row.entitlement_expires_at)).toLocaleString() : String(row.target_id || "—")}</td><td className="px-4 py-3">{isCode ? <>{status}{row.redeem_by ? <p className="mt-1 text-[10px] text-slate-600">Redeem by {new Date(Number(row.redeem_by)).toLocaleDateString()}</p> : null}</> : view === "rewards" ? String(row.provider_transaction_id || "—") : row.revoked_at ? "Revoked" : "—"}</td>{(isCode || view === "users" || view === "access") && <td className="px-4 py-3"><button disabled={!!row.revoked_at || (isCode && Number(row.redeemed_count) > 0)} onClick={() => void revoke(row)} className="text-red-300 underline disabled:opacity-30">Revoke</button></td>}</tr>;
        })}{rowsToShow.length === 0 && <tr><td className="px-4 py-8 text-center text-slate-600" colSpan={7}>{error ? "Data could not be loaded." : "No records yet."}</td></tr>}</tbody></table></div></div>}
        {allRows.length > 20 && <div className="flex justify-end gap-2"><button className="btn-ghost" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}>Previous</button><button className="btn-ghost" disabled={(page + 1) * 20 >= allRows.length} onClick={() => setPage((value) => value + 1)}>Next</button></div>}
      </section>
    </main>
  </div>;
}
