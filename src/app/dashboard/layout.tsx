"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Users, Crown, Server, BarChart3,
  Zap, LogOut, ChevronRight, Menu, X, Shield, Home,
  TrendingUp, Settings
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { logout, isAdmin } from "@/lib/firebase";

const NAV = [
  { href:"/dashboard",          label:"Overview",   icon:<LayoutDashboard size={16}/> },
  { href:"/dashboard/analytics",label:"Analytics",  icon:<BarChart3 size={16}/> },
  { href:"/dashboard/users",    label:"Users",       icon:<Users size={16}/> },
  { href:"/dashboard/premium",  label:"Premium",     icon:<Crown size={16}/> },
  { href:"/dashboard/servers",  label:"Servers",     icon:<Server size={16}/> },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path   = usePathname();
  const [sideOpen, setSideOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) { router.push("/login?next=/dashboard"); return; }
      if (!isAdmin(user.email)) { setAuthorized(false); return; }
      setAuthorized(true);
    }
  }, [user, loading, router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:"#080808" }}>
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2" style={{ borderColor:"rgba(229,9,20,0.15)" }}/>
          <div className="absolute inset-0 rounded-full border-t-2 animate-spin" style={{ borderColor:"#e50914" }}/>
        </div>
        <span className="font-['Orbitron'] text-xs tracking-widest text-red-500">VERIFYING ACCESS</span>
      </div>
    </div>
  );

  if (!user) return null;
  if (!authorized) return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background:"#080808" }}>
      <div className="max-w-md text-center rounded-2xl p-8" style={{ background:"rgba(14,14,14,.95)", border:"1px solid rgba(229,9,20,.25)" }}>
        <Shield size={28} className="mx-auto mb-4 text-red-400" />
        <h1 className="text-xl font-bold text-white mb-2">Dashboard access denied</h1>
        <p className="text-sm text-gray-400 mb-5">Sign in with an authorized admin email, then open the dashboard again.</p>
        <div className="flex justify-center gap-3">
          <Link href="/" className="btn-ghost">Back to site</Link>
          <button onClick={async () => { await logout(); router.push("/login"); }} className="btn-primary">Switch account</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background:"#080808" }}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col transition-all duration-300 ${sideOpen ? "w-60" : "w-16"} hidden md:flex`}
        style={{ background:"rgba(10,10,10,0.98)", borderRight:"1px solid rgba(229,9,20,0.12)" }}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 flex-shrink-0" style={{ borderBottom:"1px solid rgba(229,9,20,0.1)" }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 16px rgba(229,9,20,0.4)" }}>
            <Zap size={14} className="text-white" fill="white"/>
          </div>
          {sideOpen && (
            <div>
              <div className="font-['Orbitron'] text-[10px] tracking-[0.18em]"
                style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                FAYNX
              </div>
              <div className="font-['Orbitron'] text-[7px] tracking-[0.2em] text-gray-600">DASHBOARD</div>
            </div>
          )}
          <button onClick={()=>setSideOpen(v=>!v)} className="ml-auto text-gray-600 hover:text-white transition-colors">
            <ChevronRight size={14} className={`transition-transform ${sideOpen?"rotate-180":""}`}/>
          </button>
        </div>

        {/* Admin badge */}
        {sideOpen && (
          <div className="mx-3 mt-3 px-3 py-2 rounded-xl flex items-center gap-2"
            style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
            <Shield size={12} style={{ color:"#ff4444" }}/>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Admin</p>
              <p className="text-[10px] text-gray-600 truncate">{user?.email}</p>
            </div>
          </div>
        )}
        {!sideOpen && (
          <div className="mx-auto mt-3 w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
            <Shield size={13} style={{ color:"#ff4444" }}/>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          {NAV.map(n => {
            const active = n.href==="/dashboard" ? path==="/dashboard" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} title={!sideOpen?n.label:undefined}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium"
                style={{
                  background: active ? "rgba(229,9,20,0.15)" : "transparent",
                  color: active ? "#fff" : "rgba(255,255,255,0.4)",
                  border: active ? "1px solid rgba(229,9,20,0.25)" : "1px solid transparent",
                }}>
                <span className="flex-shrink-0" style={{ color: active?"#ff4444":"rgba(229,9,20,0.4)" }}>{n.icon}</span>
                {sideOpen && <span>{n.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-2 space-y-1" style={{ borderTop:"1px solid rgba(229,9,20,0.08)" }}>
          <Link href="/" title={!sideOpen?"Back to Site":undefined}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm text-gray-500 hover:text-white">
            <Home size={16} style={{ color:"rgba(229,9,20,0.4)" }} className="flex-shrink-0"/>
            {sideOpen && "Back to Site"}
          </Link>
          <button onClick={async()=>{await logout();router.push("/login");}}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm text-gray-500 hover:text-red-400">
            <LogOut size={16} className="flex-shrink-0 text-red-900"/>
            {sideOpen && "Sign Out"}
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 h-14"
        style={{ background:"rgba(8,8,8,0.98)", borderBottom:"1px solid rgba(229,9,20,0.1)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background:"linear-gradient(135deg,#e50914,#c50812)" }}>
            <Zap size={12} className="text-white" fill="white"/>
          </div>
          <span className="font-['Orbitron'] text-xs tracking-widest text-red-400">DASHBOARD</span>
        </div>
        <button onClick={()=>setSideOpen(v=>!v)} className="p-2 text-gray-400 hover:text-white">
          {sideOpen ? <X size={20}/> : <Menu size={20}/>}
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      {sideOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-black/80" onClick={()=>setSideOpen(false)}>
          <div className="w-60 h-full flex flex-col" style={{ background:"rgba(10,10,10,0.99)", borderRight:"1px solid rgba(229,9,20,0.12)" }}
            onClick={e=>e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 h-14 flex-shrink-0" style={{ borderBottom:"1px solid rgba(229,9,20,0.1)" }}>
              <Shield size={14} style={{ color:"#ff4444" }}/>
              <span className="font-['Orbitron'] text-xs tracking-widest text-red-400">ADMIN</span>
            </div>
            <nav className="flex-1 py-4 space-y-1 px-2">
              {NAV.map(n=>(
                <Link key={n.href} href={n.href} onClick={()=>setSideOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{ color: path===n.href?"#fff":"rgba(255,255,255,0.5)", background: path===n.href?"rgba(229,9,20,0.15)":"transparent" }}>
                  <span style={{ color:"rgba(229,9,20,0.5)" }}>{n.icon}</span>{n.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 md:pl-16 pt-14 md:pt-0 min-h-screen overflow-auto">
        {children}
      </main>
    </div>
  );
}
