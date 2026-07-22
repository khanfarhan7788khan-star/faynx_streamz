"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  User,
  Mail,
  Calendar,
  Bookmark,
  Edit2,
  Save,
  X,
  LogOut,
  Shield,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { logout, auth } from "@/lib/firebase";
import { updateProfile } from "firebase/auth";
import { posterUrl } from "@/lib/tmdb";

export default function ProfileClient() {
  const { user, loading, watchlist } = useAuth();
  const router = useRouter();

  const [editName, setEditName] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      setNewName(user.displayName || "");
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-10 h-10 border-2 border-[#e50914]/30 border-t-[#e50914] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const handleSaveName = async () => {
    if (!newName.trim()) return;

    setSaving(true);

    try {
      await updateProfile(auth.currentUser!, {
        displayName: newName.trim(),
      });

      setMsg("Name updated!");
      setEditName(false);

      setTimeout(() => setMsg(""), 3000);
    } catch {
      setMsg("Failed to update name.");
    } finally {
      setSaving(false);
    }
  };

  const joinDate = user.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Unknown";

  const initials = user.displayName
    ? user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : user.email?.[0]?.toUpperCase() || "?";

  return (
    <div className="min-h-screen pt-20 pb-16 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-[#e50914] to-[#ff6b6b] flex items-center justify-center text-2xl font-bold text-white shadow-xl">
            {user.photoURL ? (
              <Image
                src={user.photoURL}
                alt=""
                width={80}
                height={80}
                className="object-cover w-full h-full"
                unoptimized
              />
            ) : (
              initials
            )}
          </div>

          {user.emailVerified && (
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-[#060606]">
              <Shield size={10} className="text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            {editName ? (
              <div className="flex items-center gap-2">
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="input-field py-2 text-lg font-bold w-48 sm:w-64"
                  maxLength={40}
                />

                <button
                  onClick={handleSaveName}
                  disabled={saving}
                  className="p-2 bg-green-600 hover:bg-green-500 text-white rounded-lg"
                >
                  <Save size={15} />
                </button>

                <button
                  onClick={() => {
                    setEditName(false);
                    setNewName(user.displayName || "");
                  }}
                  className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg"
                >
                  <X size={15} />
                </button>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-white">
                  {user.displayName || "Viewer"}
                </h1>

                <button
                  onClick={() => setEditName(true)}
                  className="p-1.5 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg"
                >
                  <Edit2 size={13} />
                </button>
              </>
            )}
          </div>

          {msg && <p className="text-green-400 text-xs mb-1">{msg}</p>}

          <div className="flex items-center gap-4 flex-wrap text-sm text-gray-400">
            <span className="flex items-center gap-1.5">
              <Mail size={13} />
              {user.email}
            </span>

            <span className="flex items-center gap-1.5">
              <Calendar size={13} />
              Joined {joinDate}
            </span>

            <span className="flex items-center gap-1.5">
              <Bookmark size={13} />
              {watchlist.length} saved
            </span>
          </div>
        </div>

        <button
          onClick={async () => {
            await logout();
            router.push("/");
          }}
          className="flex items-center gap-2 px-4 py-2 bg-red-900/20 hover:bg-red-900/40 border border-red-800/40 text-red-400 text-sm rounded-xl"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {[
          {
            label: "Watchlist",
            value: watchlist.length,
            icon: <Bookmark size={18} />,
            color: "text-[#e50914]",
          },
          {
            label: "Movies Saved",
            value: watchlist.filter((w) => w.mediaType === "movie").length,
            icon: <User size={18} />,
            color: "text-blue-400",
          },
          {
            label: "TV Shows Saved",
            value: watchlist.filter((w) => w.mediaType === "tv").length,
            icon: <User size={18} />,
            color: "text-purple-400",
          },
        ].map((s) => (
          <div key={s.label} className="glass rounded-xl p-4">
            <div className={`${s.color} mb-2`}>{s.icon}</div>
            <div className="text-2xl font-bold text-white">{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Watchlist */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white uppercase">
            My Watchlist
          </h2>

          {watchlist.length > 0 && (
            <Link
              href="/watchlist"
              className="text-xs text-[#e50914] hover:text-[#ff6b6b]"
            >
              View All →
            </Link>
          )}
        </div>

        {watchlist.length === 0 ? (
          <div className="glass rounded-xl p-10 text-center">
            <Bookmark
              size={36}
              className="text-gray-700 mx-auto mb-3"
            />

            <p className="text-gray-400 text-sm mb-4">
              Nothing saved yet
            </p>

            <Link
              href="/"
              className="px-5 py-2 bg-[#e50914] hover:bg-[#ff2020] text-white text-sm rounded-lg"
            >
              Browse Content
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {[...watchlist]
              .sort((a, b) => b.addedAt - a.addedAt)
              .slice(0, 16)
              .map((item) => (
                <Link
                  key={`${item.id}-${item.mediaType}`}
                  href={`/${item.mediaType}/${item.id}`}
                  className="group"
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#1a1a1a] shadow-lg">
                    <Image
                      src={posterUrl(item.posterPath)}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      unoptimized
                    />
                  </div>

                  <p className="text-[11px] text-gray-400 group-hover:text-white mt-1 line-clamp-2">
                    {item.title}
                  </p>
                </Link>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}