"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Calendar, Edit2, LogOut, Mail, Save, Shield, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { logout, updateDisplayName } from "@/lib/firebase";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => setName(user?.displayName || ""), [user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-12 h-12 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(229,9,20,0.15)", borderTopColor: "#e50914" }} />
      </div>
    );
  }

  const initials = user.displayName
    ? user.displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()
    : user.email?.[0]?.toUpperCase() || "?";
  const joined = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Unknown";

  const saveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      await updateDisplayName(user, name.trim());
      setEdit(false);
      setMessage("Name updated.");
    } catch {
      setMessage("Name could not be updated. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    await logout();
    router.replace("/");
  };

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-4xl mx-auto px-4 sm:px-6">
      <section className="rounded-3xl p-6 sm:p-9" style={{ background: "rgba(14,14,14,0.9)", border: "1px solid rgba(229,9,20,0.14)" }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative w-20 h-20 rounded-2xl overflow-hidden flex items-center justify-center text-2xl font-bold text-white" style={{ background: "linear-gradient(135deg,#e50914,#ff6b35)" }}>
            {user.photoURL ? <Image src={user.photoURL} alt="" width={80} height={80} className="object-cover w-full h-full" unoptimized /> : initials}
            {user.emailVerified && <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center" title="Verified"><Shield size={12} className="text-white" /></span>}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              {edit ? (
                <>
                  <input value={name} onChange={(event) => setName(event.target.value)} className="sv-input py-2 text-base font-bold w-52" maxLength={40} aria-label="Display name" />
                  <button onClick={saveName} disabled={saving} aria-label="Save display name" className="p-2 rounded-xl" style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)" }}><Save size={14} className="text-green-400" /></button>
                  <button onClick={() => { setEdit(false); setName(user.displayName || ""); }} aria-label="Cancel editing" className="p-2 rounded-xl" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}><X size={14} className="text-gray-400" /></button>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-white">{user.displayName || "Viewer"}</h1>
                  <button onClick={() => setEdit(true)} aria-label="Edit display name" className="p-1.5 rounded-lg text-gray-500 hover:text-red-400"><Edit2 size={14} /></button>
                </>
              )}
            </div>
            {message && <p role="status" className="text-green-400 text-xs mb-2">{message}</p>}
            <div className="flex items-center gap-4 flex-wrap text-sm text-gray-500">
              <span className="flex items-center gap-1.5"><Mail size={13} />{user.email || "No email address"}</span>
              <span className="flex items-center gap-1.5"><Calendar size={13} />Joined {joined}</span>
            </div>
          </div>

          <button onClick={signOut} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-400" style={{ background: "rgba(229,9,20,0.08)", border: "1px solid rgba(229,9,20,0.2)" }}>
            <LogOut size={14} />Sign Out
          </button>
        </div>
      </section>
    </div>
  );
}
