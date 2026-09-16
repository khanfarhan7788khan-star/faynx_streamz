"use client";
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Search, Crown, UserX, RefreshCw, Filter, Download, Users, ChevronUp, ChevronDown } from "lucide-react";

type SortKey = "displayName"|"email"|"createdAt"|"plan"|"watchlist";
type SortDir = "asc"|"desc";

export default function UsersPage() {
  const [users, setUsers]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");
  const [filter, setFilter]   = useState<"all"|"premium"|"free"|"expiring">("all");
  const [sort, setSort]       = useState<SortKey>("createdAt");
  const [dir, setDir]         = useState<SortDir>("desc");
  const [page, setPage]       = useState(1);
  const PER = 15;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db,"users"));
      setUsers(snap.docs.map(d=>({id:d.id,...d.data()})));
    } catch(e){console.error(e);}
    setLoading(false);
  };

  useEffect(()=>{ fetchUsers(); },[]);

  const now = Date.now();
  const isActivePremium = (u:any) => u.premium?.isPremium && (u.premium.expiresAt===null||u.premium.expiresAt>now);
  const isExpiring = (u:any) => isActivePremium(u) && u.premium.expiresAt && u.premium.expiresAt-now < 7*86400000;

  const filtered = users
    .filter(u => {
      const q = search.toLowerCase();
      if(q && !((u.displayName||"").toLowerCase().includes(q)||(u.email||"").toLowerCase().includes(q))) return false;
      if(filter==="premium") return isActivePremium(u);
      if(filter==="free")    return !isActivePremium(u);
      if(filter==="expiring")return isExpiring(u);
      return true;
    })
    .sort((a,b) => {
      let va:any, vb:any;
      if(sort==="createdAt")  { va=a.createdAt?.toMillis?.()||0; vb=b.createdAt?.toMillis?.()||0; }
      else if(sort==="plan")  { va=a.premium?.plan||"free"; vb=b.premium?.plan||"free"; }
      else if(sort==="watchlist"){ va=a.watchlist?.length||0; vb=b.watchlist?.length||0; }
      else { va=(a[sort]||"").toLowerCase(); vb=(b[sort]||"").toLowerCase(); }
      return dir==="asc" ? (va>vb?1:-1) : (va<vb?1:-1);
    });

  const pages     = Math.max(1,Math.ceil(filtered.length/PER));
  const paginated = filtered.slice((page-1)*PER, page*PER);

  const toggleSort = (k:SortKey) => { if(sort===k) setDir(d=>d==="asc"?"desc":"asc"); else{setSort(k);setDir("desc");} };
  const SortIcon = ({k}:{k:SortKey}) => sort===k
    ? (dir==="asc"?<ChevronUp size={11} className="text-red-400"/>:<ChevronDown size={11} className="text-red-400"/>)
    : <ChevronDown size={11} className="text-gray-700"/>;

  const exportCSV = () => {
    const rows = [["Name","Email","Plan","Joined","Watchlist"],...filtered.map(u=>[
      u.displayName||"",u.email||"",u.premium?.plan||"free",
      u.createdAt?.toMillis?new Date(u.createdAt.toMillis()).toLocaleDateString():"",
      u.watchlist?.length||0,
    ])];
    const csv = rows.map(r=>r.join(",")).join("\n");
    const a   = document.createElement("a");
    a.href    = "data:text/csv;charset=utf-8,"+encodeURIComponent(csv);
    a.download= "faynx-users.csv";
    a.click();
  };

  return (
    <div className="p-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-['Orbitron'] font-bold text-2xl text-white tracking-wider">USERS</h1>
          <p className="text-gray-500 text-sm mt-0.5">{users.length} total accounts</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchUsers} disabled={loading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-white transition-all"
            style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
            <RefreshCw size={13} className={loading?"animate-spin":""}/>
          </button>
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.2)" }}>
            <Download size={13}/>Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"/>
          <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}
            placeholder="Search by name or email…"
            className="sv-input pl-10 py-2.5 text-sm rounded-xl"/>
        </div>
        <div className="flex gap-1.5">
          {(["all","premium","free","expiring"] as const).map(f=>(
            <button key={f} onClick={()=>{setFilter(f);setPage(1);}}
              className="px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all"
              style={{
                background: filter===f?"rgba(229,9,20,0.2)":"rgba(255,255,255,0.04)",
                color: filter===f?"#ff4444":"#6b7280",
                border: filter===f?"1px solid rgba(229,9,20,0.35)":"1px solid rgba(255,255,255,0.07)",
              }}>
              {f==="expiring"?"⚠ Expiring":f}
            </button>
          ))}
        </div>
      </div>

      {/* Stats mini */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label:"Showing",  val:filtered.length },
          { label:"Premium",  val:users.filter(u=>isActivePremium(u)).length },
          { label:"Free",     val:users.filter(u=>!isActivePremium(u)).length },
          { label:"Expiring", val:users.filter(u=>isExpiring(u)).length },
        ].map(s=>(
          <div key={s.label} className="rounded-xl p-3 text-center"
            style={{ background:"rgba(14,14,14,0.8)", border:"1px solid rgba(229,9,20,0.08)" }}>
            <div className="font-['Orbitron'] text-lg font-bold text-white">{s.val}</div>
            <div className="text-[10px] text-gray-600 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-x-auto" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
        {/* Table header */}
        <div className="min-w-[600px] grid grid-cols-12 gap-2 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-600"
          style={{ background:"rgba(229,9,20,0.04)", borderBottom:"1px solid rgba(229,9,20,0.08)" }}>
          <div className="col-span-4 cursor-pointer flex items-center gap-1 hover:text-gray-300 transition-colors" onClick={()=>toggleSort("displayName")}>
            User<SortIcon k="displayName"/>
          </div>
          <div className="col-span-3 cursor-pointer flex items-center gap-1 hover:text-gray-300 transition-colors" onClick={()=>toggleSort("plan")}>
            Plan<SortIcon k="plan"/>
          </div>
          <div className="col-span-2 cursor-pointer flex items-center gap-1 hover:text-gray-300 transition-colors" onClick={()=>toggleSort("watchlist")}>
            Saved<SortIcon k="watchlist"/>
          </div>
          <div className="col-span-3 cursor-pointer flex items-center gap-1 hover:text-gray-300 transition-colors" onClick={()=>toggleSort("createdAt")}>
            Joined<SortIcon k="createdAt"/>
          </div>
        </div>

        {loading ? (
          <div className="p-4 space-y-3">{[...Array(8)].map((_,i)=><div key={i} className="h-14 skeleton rounded-xl"/>)}</div>
        ) : paginated.length === 0 ? (
          <div className="py-20 text-center">
            <UserX size={32} className="text-gray-700 mx-auto mb-3"/>
            <p className="text-gray-500">No users found</p>
          </div>
        ) : (
          <div className="min-w-[600px] divide-y" style={{ borderColor:"rgba(229,9,20,0.05)" }}>
            {paginated.map(u=>{
              const prem  = isActivePremium(u);
              const expir = isExpiring(u);
              const exAt  = u.premium?.expiresAt;
              const joined= u.createdAt?.toMillis
                ? new Date(u.createdAt.toMillis()).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"2-digit"})
                : "—";
              return (
                <div key={u.id} className="grid grid-cols-12 gap-2 px-5 py-3.5 items-center hover:bg-white/[0.02] transition-colors">
                  <div className="col-span-4 flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ background: prem?"linear-gradient(135deg,#f59e0b,#d97706)":"linear-gradient(135deg,#e50914,#c50812)" }}>
                      {(u.displayName||u.email||"?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{u.displayName||"Anonymous"}</p>
                      <p className="text-[11px] text-gray-600 truncate">{u.email}</p>
                    </div>
                  </div>
                  <div className="col-span-3">
                    {prem ? (
                      <div>
                        <span className="badge badge-gold capitalize">{u.premium?.plan}</span>
                        {expir && <p className="text-[10px] text-yellow-500 mt-1">⚠ Expires soon</p>}
                        {exAt===null && <p className="text-[10px] text-green-400 mt-0.5">Legacy access</p>}
                        {exAt && exAt!==null && !expir && <p className="text-[10px] text-gray-600 mt-0.5">{new Date(exAt).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</p>}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-600">Free</span>
                    )}
                  </div>
                  <div className="col-span-2 text-sm text-gray-400">{u.watchlist?.length||0}</div>
                  <div className="col-span-3 text-xs text-gray-600">{joined}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3"
            style={{ borderTop:"1px solid rgba(229,9,20,0.08)" }}>
            <span className="text-xs text-gray-600">
              {(page-1)*PER+1}–{Math.min(page*PER,filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-1.5">
              {Array.from({length:pages},(_,i)=>i+1).filter(p=>p===1||p===pages||Math.abs(p-page)<=1).map((p,idx,arr)=>(
                <div key={p} className="flex items-center gap-1.5">
                  {idx>0&&arr[idx-1]!==p-1&&<span className="text-gray-700 text-xs">…</span>}
                  <button onClick={()=>setPage(p)}
                    className="w-8 h-8 rounded-lg text-xs font-bold transition-all"
                    style={{
                      background:p===page?"linear-gradient(135deg,#e50914,#c50812)":"rgba(255,255,255,0.05)",
                      color:p===page?"#fff":"#6b7280",
                    }}>{p}</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
