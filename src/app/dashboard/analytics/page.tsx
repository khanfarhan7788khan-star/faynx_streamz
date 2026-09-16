"use client";
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { BarChart3, TrendingUp, Users, Crown, RefreshCw, Film, Tv2, Bookmark } from "lucide-react";

export default function AnalyticsPage() {
  const [users, setUsers]    = useState<any[]>([]);
  const [loading, setLoading]= useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db,"users"));
      setUsers(snap.docs.map(d=>({id:d.id,...d.data()})));
    } catch(e){console.error(e);}
    setLoading(false);
  };
  useEffect(()=>{ fetchData(); },[]);

  const now = Date.now();
  const isActive = (u:any) => u.premium?.isPremium && (u.premium.expiresAt===null||u.premium.expiresAt>now);

  // Signup trends — last 30 days by day
  const signupTrend = (() => {
    const days: Record<string,number> = {};
    for(let i=29;i>=0;i--) {
      const d = new Date(now - i*86400000);
      days[d.toLocaleDateString("en-US",{month:"short",day:"numeric"})] = 0;
    }
    users.forEach(u => {
      if(!u.createdAt?.toMillis) return;
      const d = new Date(u.createdAt.toMillis());
      const key = d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
      if(days[key]!==undefined) days[key]++;
    });
    return Object.entries(days);
  })();

  const maxSignups = Math.max(...signupTrend.map(([,v])=>v), 1);

  // Premium trend — last 30 days
  const premiumTrend = (() => {
    const days: Record<string,number> = {};
    for(let i=29;i>=0;i--) {
      const d = new Date(now - i*86400000);
      days[d.toLocaleDateString("en-US",{month:"short",day:"numeric"})] = 0;
    }
    users.forEach(u => {
      if(!u.premium?.purchasedAt) return;
      const d = new Date(u.premium.purchasedAt);
      const key = d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
      if(days[key]!==undefined) days[key]++;
    });
    return Object.entries(days);
  })();
  const maxPremium = Math.max(...premiumTrend.map(([,v])=>v), 1);

  // Watchlist stats
  const watchlistStats = (() => {
    const all = users.flatMap(u=>u.watchlist||[]);
    const movieCount = all.filter(w=>w.mediaType==="movie").length;
    const tvCount    = all.filter(w=>w.mediaType==="tv").length;
    return { total:all.length, movies:movieCount, tv:tvCount, avgPerUser: users.length>0?(all.length/users.length).toFixed(1):"0" };
  })();

  // Geo/language distribution (placeholder — not tracked in current db)
  const planDist = [
    { label:"Free",     count:users.filter(u=>!isActive(u)).length, color:"rgba(255,255,255,0.2)" },
    { label:"Monthly",  count:users.filter(u=>u.premium?.plan==="monthly"&&isActive(u)).length, color:"#e50914" },
    { label:"Yearly",   count:users.filter(u=>u.premium?.plan==="yearly"&&isActive(u)).length, color:"#22c55e" },
    { label:"Weekly", count:users.filter(u=>u.premium?.plan==="weekly"&&isActive(u)).length, color:"#06b6d4" },
  ];
  const maxPlan = Math.max(...planDist.map(p=>p.count), 1);

  const BarChart = ({ data, max, color="#e50914", label="" }: any) => (
    <div>
      {label && <h3 className="text-sm font-bold text-white mb-4">{label}</h3>}
      <div className="flex items-end gap-1 h-36">
        {data.map(([k,v]:any,i:number)=>(
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
            <div className="absolute bottom-full mb-1 px-2 py-1 rounded-lg text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap"
              style={{ background:"rgba(229,9,20,0.9)", zIndex:10 }}>
              {k}: {v}
            </div>
            <div className="w-full rounded-t transition-all duration-500"
              style={{ height:`${Math.max((v/max)*100,2)}%`, background:color, minHeight:2 }}/>
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-1 text-[9px] text-gray-700">
        <span>{data[0]?.[0]}</span>
        <span>{data[Math.floor(data.length/2)]?.[0]}</span>
        <span>{data[data.length-1]?.[0]}</span>
      </div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="font-['Orbitron'] font-bold text-2xl text-white tracking-wider">ANALYTICS</h1>
          <p className="text-gray-500 text-sm mt-0.5">Last 30 days</p>
        </div>
        <button onClick={fetchData} disabled={loading}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-white transition-all"
          style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
          <RefreshCw size={13} className={loading?"animate-spin":""}/>
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label:"Total Users",      val:users.length,                    icon:<Users size={16}/>,    color:"#e50914" },
          { label:"Premium Rate",     val:`${users.length>0?((users.filter(isActive).length/users.length)*100).toFixed(1):0}%`, icon:<TrendingUp size={16}/>, color:"#f59e0b" },
          { label:"Avg Watchlist",    val:watchlistStats.avgPerUser,       icon:<Bookmark size={16}/>, color:"#06b6d4" },
          { label:"Total Saved",      val:watchlistStats.total.toLocaleString(), icon:<BarChart3 size={16}/>, color:"#22c55e" },
        ].map(s=>(
          <div key={s.label} className="rounded-2xl p-5"
            style={{ background:"rgba(14,14,14,0.9)", border:`1px solid ${s.color}18` }}>
            <div className="flex items-center gap-2 mb-3">
              <span style={{ color:s.color }}>{s.icon}</span>
              <span className="text-xs text-gray-500 uppercase tracking-wider">{s.label}</span>
            </div>
            <div className="font-['Orbitron'] text-2xl font-bold text-white">
              {loading?"…":s.val}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="rounded-2xl p-6" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          {loading ? <div className="h-48 skeleton rounded-xl"/> : <BarChart data={signupTrend} max={maxSignups} color="#e50914" label="📈 New Signups (30 days)"/>}
        </div>
        <div className="rounded-2xl p-6" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          {loading ? <div className="h-48 skeleton rounded-xl"/> : <BarChart data={premiumTrend} max={maxPremium} color="#f59e0b" label="👑 New Premium (30 days)"/>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Plan distribution */}
        <div className="rounded-2xl p-6" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          <h3 className="text-sm font-bold text-white mb-5">📊 Plan Distribution</h3>
          {loading ? <div className="h-36 skeleton rounded-xl"/> : (
            <div className="space-y-4">
              {planDist.map(p=>(
                <div key={p.label}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-400">{p.label}</span>
                    <div className="flex gap-2">
                      <span className="text-white font-bold">{p.count}</span>
                      <span className="text-gray-600">{users.length>0?((p.count/users.length)*100).toFixed(0):0}%</span>
                    </div>
                  </div>
                  <div className="h-2.5 rounded-full w-full" style={{ background:"rgba(255,255,255,0.05)" }}>
                    <div className="h-2.5 rounded-full transition-all duration-700"
                      style={{ width:`${(p.count/maxPlan)*100}%`, background:p.color }}/>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Watchlist breakdown */}
        <div className="rounded-2xl p-6" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          <h3 className="text-sm font-bold text-white mb-5">🔖 Watchlist Breakdown</h3>
          {loading ? <div className="h-36 skeleton rounded-xl"/> : (
            <div className="space-y-5">
              <div className="flex items-center justify-center gap-8">
                {[
                  { label:"Movies", val:watchlistStats.movies, icon:<Film size={24}/>, color:"#e50914" },
                  { label:"TV Shows",val:watchlistStats.tv,   icon:<Tv2 size={24}/>,  color:"#3b82f6" },
                ].map(s=>(
                  <div key={s.label} className="text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-2"
                      style={{ background:`${s.color}12`, border:`1px solid ${s.color}25` }}>
                      <span style={{ color:s.color }}>{s.icon}</span>
                    </div>
                    <div className="font-['Orbitron'] text-2xl font-bold text-white">{s.val.toLocaleString()}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                    <div className="text-[10px] text-gray-700 mt-0.5">
                      {watchlistStats.total>0?((s.val/watchlistStats.total)*100).toFixed(0):0}% of all saves
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-3 rounded-full overflow-hidden" style={{ background:"rgba(255,255,255,0.05)" }}>
                <div className="h-full flex">
                  <div style={{ width:`${watchlistStats.total>0?(watchlistStats.movies/watchlistStats.total)*100:50}%`, background:"#e50914" }}/>
                  <div style={{ width:`${watchlistStats.total>0?(watchlistStats.tv/watchlistStats.total)*100:50}%`, background:"#3b82f6" }}/>
                </div>
              </div>
              <p className="text-xs text-gray-600 text-center">
                {watchlistStats.total} total saves · avg {watchlistStats.avgPerUser} per user
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
