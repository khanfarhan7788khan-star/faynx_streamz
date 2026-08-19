"use client";
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Crown, Clock, AlertTriangle, CheckCircle, RefreshCw, TrendingUp, DollarSign, Users, Infinity } from "lucide-react";

type PremiumUser = {
  id: string;
  displayName?: string;
  email?: string;
  premium?: {
    isPremium?: boolean;
    purchasedAt?: number;
    plan?: string | null;
    expiresAt?: number | null;
  };
};

export default function PremiumPage() {
  const [users, setUsers]   = useState<any[]>([]);
  const [loading, setLoading]= useState(true);
  const [tab, setTab]        = useState<"active"|"expired"|"expiring">("active");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db,"users"));
      const all  = snap.docs.map(d=>({id:d.id,...d.data()} as PremiumUser));
      setUsers(all.filter(u=>u.premium?.isPremium||u.premium?.purchasedAt));
    } catch(e){console.error(e);}
    setLoading(false);
  };
  useEffect(()=>{ fetchUsers(); },[]);

  const now = Date.now();
  const active   = users.filter(u=>u.premium?.isPremium&&(u.premium.expiresAt===null||u.premium.expiresAt>now));
  const expired  = users.filter(u=>u.premium?.purchasedAt&&(!u.premium.isPremium||(u.premium.expiresAt&&u.premium.expiresAt<=now)));
  const expiring = active.filter(u=>u.premium.expiresAt&&u.premium.expiresAt-now<7*86400000);
  const lifetime = active.filter(u=>u.premium.expiresAt===null);
  const monthly  = active.filter(u=>u.premium.plan==="monthly");
  const yearly   = active.filter(u=>u.premium.plan==="yearly");

  const list = tab==="active"?active:tab==="expired"?expired:expiring;

  const formatDate = (ts:number|null) => {
    if(ts===null) return "♾ Lifetime";
    return new Date(ts).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
  };
  const daysLeft = (ts:number|null) => {
    if(ts===null) return "∞";
    const d = Math.ceil((ts-now)/86400000);
    return d>0?`${d}d left`:"Expired";
  };

  return (
    <div className="p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="font-['Orbitron'] font-bold text-2xl text-white tracking-wider">PREMIUM</h1>
          <p className="text-gray-500 text-sm mt-0.5">Subscription management</p>
        </div>
        <button onClick={fetchUsers} disabled={loading}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-white transition-all"
          style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
          <RefreshCw size={13} className={loading?"animate-spin":""}/>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label:"Active Premium", val:active.length,   icon:<Crown size={18}/>,    color:"#f59e0b" },
          { label:"Monthly",        val:monthly.length,  icon:<TrendingUp size={18}/>,color:"#e50914" },
          { label:"Yearly",         val:yearly.length,   icon:<DollarSign size={18}/>,color:"#22c55e" },
          { label:"Lifetime",       val:lifetime.length, icon:<Infinity size={18}/>, color:"#8b5cf6" },
        ].map(s=>(
          <div key={s.label} className="rounded-2xl p-5 transition-all hover:scale-[1.02]"
            style={{ background:"rgba(14,14,14,0.9)", border:`1px solid ${s.color}20` }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
              style={{ background:`${s.color}15`, border:`1px solid ${s.color}25` }}>
              <span style={{ color:s.color }}>{s.icon}</span>
            </div>
            <div className="font-['Orbitron'] text-2xl font-bold text-white mb-1">
              {loading ? <div className="h-7 w-12 skeleton rounded-lg"/> : s.val}
            </div>
            <p className="text-gray-500 text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Revenue estimate card */}
      <div className="rounded-2xl p-6 mb-6"
        style={{ background:"linear-gradient(135deg,rgba(229,9,20,0.1),rgba(255,107,53,0.06))", border:"1px solid rgba(229,9,20,0.2)" }}>
        <h2 className="font-bold text-white mb-4 flex items-center gap-2">
          <DollarSign size={16} style={{ color:"#22c55e" }}/>Monthly Revenue Estimate
        </h2>
        <div className="grid grid-cols-3 gap-6">
          {[
            { label:"Monthly subs", val:`$${(monthly.length*4.99).toFixed(2)}`, sub:`${monthly.length} × $4.99` },
            { label:"Yearly subs",  val:`$${(yearly.length*(29.99/12)).toFixed(2)}`, sub:`${yearly.length} × $2.50/mo` },
            { label:"Lifetime (amortized)", val:`$${(lifetime.length*(79.99/12)).toFixed(2)}`, sub:`${lifetime.length} × one-time` },
          ].map(r=>(
            <div key={r.label}>
              <div className="font-['Orbitron'] text-xl font-bold mb-1"
                style={{ background:"linear-gradient(135deg,#22c55e,#16a34a)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                {loading?"…":r.val}
              </div>
              <p className="text-gray-500 text-xs">{r.label}</p>
              <p className="text-gray-700 text-[10px] mt-0.5">{r.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs + list */}
      <div className="rounded-2xl overflow-hidden" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
        <div className="flex items-center gap-1 p-3" style={{ borderBottom:"1px solid rgba(229,9,20,0.08)" }}>
          {([
            { id:"active",   label:"Active",   count:active.length,   icon:<CheckCircle size={12}/> },
            { id:"expiring", label:"Expiring", count:expiring.length, icon:<AlertTriangle size={12}/> },
            { id:"expired",  label:"Expired",  count:expired.length,  icon:<Clock size={12}/> },
          ] as const).map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all"
              style={{
                background:tab===t.id?"rgba(229,9,20,0.15)":"transparent",
                color:tab===t.id?"#ff4444":"#6b7280",
                border:tab===t.id?"1px solid rgba(229,9,20,0.25)":"1px solid transparent",
              }}>
              {t.icon}{t.label}
              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black"
                style={{ background:tab===t.id?"rgba(229,9,20,0.25)":"rgba(255,255,255,0.06)", color:tab===t.id?"#ff6b6b":"#555" }}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="p-4 space-y-3">{[...Array(5)].map((_,i)=><div key={i} className="h-16 skeleton rounded-xl"/>)}</div>
        ) : list.length === 0 ? (
          <div className="py-16 text-center">
            <Crown size={28} className="text-gray-700 mx-auto mb-3"/>
            <p className="text-gray-500 text-sm">No users in this category</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor:"rgba(229,9,20,0.05)" }}>
            {list.map(u=>{
              const plan = u.premium?.plan;
              const exAt = u.premium?.expiresAt;
              const planColor = plan==="yearly"?"#22c55e":plan==="lifetime"?"#8b5cf6":"#e50914";
              return (
                <div key={u.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ background:`linear-gradient(135deg,${planColor},${planColor}99)` }}>
                    {(u.displayName||u.email||"?")[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{u.displayName||"Anonymous"}</p>
                    <p className="text-xs text-gray-600 truncate">{u.email}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="badge capitalize" style={{ background:`${planColor}15`, color:planColor, border:`1px solid ${planColor}30` }}>
                      {plan}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(exAt)}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: daysLeft(exAt)==="∞"?"#22c55e":daysLeft(exAt).includes("Expired")?"#e50914":"#f59e0b" }}>
                      {daysLeft(exAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
