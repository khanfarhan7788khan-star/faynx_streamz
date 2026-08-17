"use client";
import { useState, useEffect } from "react";
import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  Users, Crown, TrendingUp, Eye, Film, Tv2,
  Zap, ArrowUpRight, ArrowDownRight, RefreshCw,
  Star, Clock, Activity, DollarSign, UserCheck, UserX
} from "lucide-react";
import Link from "next/link";

interface Stats {
  totalUsers: number;
  premiumUsers: number;
  freeUsers: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  lifetimeRevenue: number;
  newUsersToday: number;
  newUsersWeek: number;
  expiringSoon: number;
  recentUsers: any[];
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchStats = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const users = usersSnap.docs.map(d => ({ id: d.id, ...d.data() })) as any[];

      const now = Date.now();
      const todayStart = new Date(); todayStart.setHours(0,0,0,0);
      const weekStart  = new Date(now - 7 * 86400000);

      const premiumUsers   = users.filter(u => u.premium?.isPremium && (u.premium.expiresAt === null || u.premium.expiresAt > now));
      const monthly        = premiumUsers.filter(u => u.premium?.plan === "monthly");
      const yearly         = premiumUsers.filter(u => u.premium?.plan === "yearly");
      const lifetime       = premiumUsers.filter(u => u.premium?.plan === "lifetime");
      const expiringSoon   = premiumUsers.filter(u => u.premium?.expiresAt && u.premium.expiresAt - now < 7 * 86400000);
      const newUsersToday  = users.filter(u => u.createdAt?.toMillis?.() > todayStart.getTime()).length;
      const newUsersWeek   = users.filter(u => u.createdAt?.toMillis?.() > weekStart.getTime()).length;
      const recent         = [...users].sort((a,b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)).slice(0,6);

      setStats({
        totalUsers:     users.length,
        premiumUsers:   premiumUsers.length,
        freeUsers:      users.length - premiumUsers.length,
        monthlyRevenue: monthly.length  * 4.99,
        yearlyRevenue:  yearly.length   * 29.99,
        lifetimeRevenue:lifetime.length * 79.99,
        newUsersToday, newUsersWeek,
        expiringSoon:   expiringSoon.length,
        recentUsers:    recent,
      });
    } catch(e) { console.error(e); }
    setLoading(false);
    setLastRefresh(new Date());
  };

  useEffect(() => { fetchStats(); }, []);

  const totalRevenue = stats ? stats.monthlyRevenue + stats.yearlyRevenue + stats.lifetimeRevenue : 0;
  const premiumPct   = stats && stats.totalUsers > 0 ? ((stats.premiumUsers / stats.totalUsers) * 100).toFixed(1) : "0";

  const StatCard = ({ icon, label, value, sub, color, href }: any) => (
    <Link href={href || "#"} className="block rounded-2xl p-5 transition-all hover:scale-[1.02]"
      style={{ background:"rgba(14,14,14,0.9)", border:`1px solid ${color}20` }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background:`${color}15`, border:`1px solid ${color}30` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <ArrowUpRight size={14} className="text-gray-700"/>
      </div>
      <div className="font-['Orbitron'] font-bold text-2xl text-white mb-1">
        {loading ? <div className="h-7 w-20 skeleton rounded-lg"/> : value}
      </div>
      <p className="text-gray-500 text-sm">{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color }}>{sub}</p>}
    </Link>
  );

  return (
    <div className="p-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-['Orbitron'] font-bold text-2xl text-white tracking-wider">OVERVIEW</h1>
          <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.displayName || "Admin"} · Last updated {lastRefresh.toLocaleTimeString()}</p>
        </div>
        <button onClick={fetchStats} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
          style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.2)" }}>
          <RefreshCw size={14} className={loading?"animate-spin":""}/>Refresh
        </button>
      </div>

      {/* Main stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<Users size={18}/>}   label="Total Users"    value={stats?.totalUsers?.toLocaleString() ?? "—"} color="#e50914" sub={`+${stats?.newUsersWeek||0} this week`} href="/dashboard/users"/>
        <StatCard icon={<Crown size={18}/>}   label="Premium Users"  value={stats?.premiumUsers?.toLocaleString() ?? "—"} color="#f59e0b" sub={`${premiumPct}% conversion`} href="/dashboard/premium"/>
        <StatCard icon={<DollarSign size={18}/>} label="Est. Revenue" value={`$${totalRevenue.toFixed(0)}`} color="#22c55e" sub="monthly estimate"/>
        <StatCard icon={<UserCheck size={18}/>} label="New Today"    value={stats?.newUsersToday ?? "—"} color="#06b6d4" sub={`${stats?.newUsersWeek||0} this week`}/>
      </div>

      {/* Revenue breakdown + user split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Revenue breakdown */}
        <div className="lg:col-span-2 rounded-2xl p-6" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          <h2 className="font-bold text-white mb-5 flex items-center gap-2">
            <DollarSign size={16} style={{ color:"#22c55e" }}/>Revenue Breakdown
          </h2>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
          ) : (
            <div className="space-y-3">
              {[
                { label:"Monthly Plans ($4.99/mo)", users: Math.round((stats?.monthlyRevenue||0)/4.99), rev: stats?.monthlyRevenue||0, color:"#e50914", pct: totalRevenue>0?(((stats?.monthlyRevenue||0)/totalRevenue)*100):0 },
                { label:"Yearly Plans ($29.99/yr)",  users: Math.round((stats?.yearlyRevenue||0)/29.99), rev: stats?.yearlyRevenue||0, color:"#f59e0b", pct: totalRevenue>0?(((stats?.yearlyRevenue||0)/totalRevenue)*100):0 },
                { label:"Lifetime Plans ($79.99)",   users: Math.round((stats?.lifetimeRevenue||0)/79.99), rev: stats?.lifetimeRevenue||0, color:"#8b5cf6", pct: totalRevenue>0?(((stats?.lifetimeRevenue||0)/totalRevenue)*100):0 },
              ].map(r => (
                <div key={r.label}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-gray-400">{r.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-600">{r.users} users</span>
                      <span className="text-white font-bold">${r.rev.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full w-full" style={{ background:"rgba(255,255,255,0.05)" }}>
                    <div className="h-2 rounded-full transition-all duration-700" style={{ width:`${r.pct}%`, background:r.color }}/>
                  </div>
                </div>
              ))}
              <div className="pt-3 mt-3 flex items-center justify-between" style={{ borderTop:"1px solid rgba(255,255,255,0.06)" }}>
                <span className="text-gray-500 text-sm font-bold uppercase tracking-wider">Total Est.</span>
                <span className="font-['Orbitron'] text-xl font-bold" style={{ background:"linear-gradient(135deg,#22c55e,#16a34a)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                  ${totalRevenue.toFixed(2)}/mo
                </span>
              </div>
            </div>
          )}
        </div>

        {/* User split donut */}
        <div className="rounded-2xl p-6" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          <h2 className="font-bold text-white mb-5 flex items-center gap-2">
            <Users size={16} style={{ color:"#e50914" }}/>User Split
          </h2>
          {loading ? <div className="h-40 skeleton rounded-xl"/> : (
            <div>
              {/* Visual circle */}
              <div className="relative w-36 h-36 mx-auto mb-5">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3"/>
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e50914" strokeWidth="3"
                    strokeDasharray={`${parseFloat(premiumPct)} ${100-parseFloat(premiumPct)}`}
                    strokeLinecap="round"/>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-['Orbitron'] font-bold text-xl text-white">{premiumPct}%</span>
                  <span className="text-[10px] text-gray-500">Premium</span>
                </div>
              </div>
              <div className="space-y-2.5">
                {[
                  { label:"Premium Users", val:stats?.premiumUsers||0, color:"#e50914" },
                  { label:"Free Users",    val:stats?.freeUsers||0,    color:"rgba(255,255,255,0.15)" },
                ].map(i=>(
                  <div key={i.label} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background:i.color }}/>
                      <span className="text-gray-400">{i.label}</span>
                    </div>
                    <span className="text-white font-bold">{i.val.toLocaleString()}</span>
                  </div>
                ))}
                {(stats?.expiringSoon || 0) > 0 && (
                  <div className="flex items-center justify-between text-sm pt-2" style={{ borderTop:"1px solid rgba(255,255,255,0.05)" }}>
                    <span className="text-yellow-500 flex items-center gap-1"><Clock size={11}/>Expiring in 7d</span>
                    <span className="text-yellow-500 font-bold">{stats?.expiringSoon}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent users */}
      <div className="rounded-2xl overflow-hidden" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom:"1px solid rgba(229,9,20,0.08)" }}>
          <h2 className="font-bold text-white flex items-center gap-2">
            <Activity size={16} style={{ color:"#e50914" }}/>Recent Signups
          </h2>
          <Link href="/dashboard/users" className="text-xs font-bold transition-colors" style={{ color:"#ff4444" }}>View All →</Link>
        </div>
        {loading ? (
          <div className="p-4 space-y-3">{[1,2,3,4].map(i=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
        ) : (
          <div className="divide-y" style={{ borderColor:"rgba(229,9,20,0.06)" }}>
            {(stats?.recentUsers || []).map((u: any) => {
              const isPremium = u.premium?.isPremium && (u.premium.expiresAt===null||u.premium.expiresAt>Date.now());
              const joined = u.createdAt?.toMillis
                ? new Date(u.createdAt.toMillis()).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})
                : "Unknown";
              return (
                <div key={u.id} className="flex items-center justify-between px-6 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                      style={{ background:isPremium?"linear-gradient(135deg,#f59e0b,#d97706)":"linear-gradient(135deg,#e50914,#c50812)" }}>
                      {(u.displayName||u.email||"?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{u.displayName||"Anonymous"}</p>
                      <p className="text-xs text-gray-600 truncate">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {isPremium
                      ? <span className="badge badge-gold capitalize">{u.premium?.plan}</span>
                      : <span className="badge" style={{ background:"rgba(255,255,255,0.06)", color:"#6b7280", border:"1px solid rgba(255,255,255,0.08)" }}>Free</span>}
                    <span className="text-xs text-gray-600 hidden sm:block">{joined}</span>
                    <span className="text-xs text-gray-700">
                      {(u.watchlist?.length||0)} saved
                    </span>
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
