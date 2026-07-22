"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { User, Mail, Calendar, Bookmark, Edit2, Save, X, LogOut, Shield, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { logout, auth } from "@/lib/firebase";
import { updateProfile } from "firebase/auth";
import { posterUrl } from "@/lib/tmdb";

export default function ProfilePage() {
  const { user, loading, watchlist } = useAuth();
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => { if (!loading && !user) router.push("/login"); }, [user, loading, router]);
  useEffect(() => { if (user) setName(user.displayName || ""); }, [user]);

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="w-12 h-12 rounded-full border-2 border-t-2 animate-spin"
        style={{ borderColor:"rgba(229,9,20,0.15)", borderTopColor:"#e50914" }} />
    </div>
  );

  const saveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await updateProfile(auth.currentUser!, { displayName: name.trim() });
      setMsg("Name updated!"); setEdit(false);
      setTimeout(() => setMsg(""), 3000);
    } catch { setMsg("Update failed."); }
    finally { setSaving(false); }
  };

  const joined = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", { month:"long", year:"numeric" })
    : "Unknown";
  const initials = user.displayName
    ? user.displayName.split(" ").map((n:string) => n[0]).join("").slice(0,2).toUpperCase()
    : user.email?.[0]?.toUpperCase() || "?";

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center text-2xl font-bold text-white shadow-xl"
            style={{ background:"linear-gradient(135deg,#e50914,#ff6b35)", boxShadow:"0 0 40px rgba(229,9,20,0.3)" }}>
            {user.photoURL
              ? <Image src={user.photoURL} alt="" width={80} height={80} className="object-cover w-full h-full" unoptimized />
              : initials}
          </div>
          {user.emailVerified && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
              style={{ border:"2px solid #080808" }} title="Verified">
              <Shield size={10} className="text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1.5">
            {edit ? (
              <div className="flex items-center gap-2">
                <input value={name} onChange={e => setName(e.target.value)}
                  className="sv-input py-2 text-base font-bold w-52" maxLength={40} />
                <button onClick={saveName} disabled={saving}
                  className="p-2 rounded-xl transition-all"
                  style={{ background:"rgba(34,197,94,0.12)", border:"1px solid rgba(34,197,94,0.3)" }}>
                  <Save size={14} className="text-green-400" />
                </button>
                <button onClick={() => { setEdit(false); setName(user.displayName||""); }}
                  className="p-2 rounded-xl transition-all"
                  style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)" }}>
                  <X size={14} className="text-gray-400" />
                </button>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-white">{user.displayName || "Viewer"}</h1>
                <button onClick={() => setEdit(true)}
                  className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 transition-all">
                  <Edit2 size={13} />
                </button>
              </>
            )}
          </div>
          {msg && <p className="text-green-400 text-xs mb-1.5">{msg}</p>}
          <div className="flex items-center gap-4 flex-wrap text-sm text-gray-500">
            <span className="flex items-center gap-1.5"><Mail size={13} />{user.email}</span>
            <span className="flex items-center gap-1.5"><Calendar size={13} />Joined {joined}</span>
            <span className="flex items-center gap-1.5"><Bookmark size={13} />{watchlist.length} saved</span>
          </div>
        </div>

        <button onClick={async () => { await logout(); router.push("/"); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-400 transition-all"
          style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.2)" }}>
          <LogOut size={14} />Sign Out
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-10">
        {[
          { label:"Total Saved",  value:watchlist.length, grad:"linear-gradient(135deg,#e50914,#ff6b35)" },
          { label:"Movies",       value:watchlist.filter(w=>w.mediaType==="movie").length, grad:"linear-gradient(135deg,#3b82f6,#2563eb)" },
          { label:"TV Shows",     value:watchlist.filter(w=>w.mediaType==="tv").length,    grad:"linear-gradient(135deg,#8b5cf6,#7c3aed)" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-5"
            style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
            <div className="text-3xl font-bold font-['Orbitron'] mb-1"
              style={{ background:s.grad, WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              {s.value}
            </div>
            <div className="text-xs text-gray-600 tracking-wide">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Watchlist preview */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-1 h-5 rounded-full" style={{ background:"linear-gradient(to bottom,#e50914,#ff6b35)" }} />
            <h2 className="font-['Orbitron'] font-bold text-lg tracking-wide"
              style={{ background:"linear-gradient(135deg,#ff4444,#e50914)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              MY WATCHLIST
            </h2>
          </div>
          {watchlist.length > 0 && (
            <Link href="/watchlist" className="text-xs font-bold transition-colors" style={{ color:"#ff4444" }}>
              View All →
            </Link>
          )}
        </div>

        {watchlist.length === 0 ? (
          <div className="rounded-2xl p-12 text-center"
            style={{ background:"rgba(229,9,20,0.03)", border:"1px solid rgba(229,9,20,0.1)" }}>
            <Bookmark size={32} style={{ color:"rgba(229,9,20,0.25)" }} className="mx-auto mb-3" />
            <p className="text-gray-600 text-sm mb-4">Nothing saved yet</p>
            <Link href="/" className="btn-primary">Browse Content</Link>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {[...watchlist].sort((a,b) => b.addedAt-a.addedAt).slice(0,16).map(item => (
              <Link key={`${item.id}-${item.mediaType}`} href={`/${item.mediaType}/${item.id}`} className="group">
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-lg media-card"
                  style={{ background:"#161616", border:"1px solid rgba(229,9,20,0.08)" }}>
                  <Image src={posterUrl(item.posterPath)} alt={item.title} fill
                    className="object-cover transition-transform duration-400 group-hover:scale-105" unoptimized />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background:"rgba(8,8,8,0.4)" }} />
                </div>
                <p className="text-[10px] text-gray-500 group-hover:text-white mt-1 lc2 transition-colors leading-tight">{item.title}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
