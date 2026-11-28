"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Users, Video } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

type MediaType = "movie" | "tv";
type AccessMode = "room_code" | "invite_link";

export default function WatchPartyPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [capacity, setCapacity] = useState(3);
  const [accessMode, setAccessMode] = useState<AccessMode>("room_code");
  const [mediaType, setMediaType] = useState<MediaType>("movie");
  const [tmdbId, setTmdbId] = useState("");
  const [season, setSeason] = useState("1");
  const [episode, setEpisode] = useState("1");
  const [title, setTitle] = useState("");
  const [created, setCreated] = useState<{ code: string; accessMode: AccessMode; inviteLink: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [joinCode, setJoinCode] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setMediaType(params.get("mediaType") === "tv" ? "tv" : "movie");
    setTmdbId(params.get("tmdbId") ?? "");
    setSeason(params.get("season") ?? "1");
    setEpisode(params.get("episode") ?? "1");
    setTitle(params.get("title") ?? "");
  }, []);

  async function createRoom(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setError("");
    setBusy(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/watch-party/rooms", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          capacity, accessMode, mediaType, tmdbId: Number(tmdbId), title,
          season: mediaType === "tv" ? Number(season) : null,
          episode: mediaType === "tv" ? Number(episode) : null,
        }),
      });
      const result = await response.json() as { code?: string; accessMode?: AccessMode; inviteLink?: string | null; error?: string };
      if (!response.ok || !result.code || !result.accessMode) throw new Error(result.error || "Unable to create a room.");
      setCreated({ code: result.code, accessMode: result.accessMode, inviteLink: result.inviteLink ?? null });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create a room.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }
    catch { setError("Clipboard access is unavailable in this browser."); }
  }

  return (
    <div className="min-h-screen bg-[#080808] px-4 pb-20 pt-28 text-white sm:px-6">
      <main className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-gray-500 hover:text-white">← Back to FAYNX</Link>
        <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#191010] via-[#101010] to-black p-6 shadow-2xl sm:p-10">
          <div className="mb-8 flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-red-600/15 text-red-400"><Users /></span>
            <div><p className="text-xs font-semibold uppercase tracking-[.28em] text-red-400">Watch together</p><h1 className="mt-1 font-['Orbitron'] text-2xl font-bold sm:text-3xl">Create a room</h1></div>
          </div>

          {created ? (
            <section className="rounded-2xl border border-red-500/20 bg-black/40 p-6">
              <p className="text-sm text-gray-400">Room created · {created.accessMode === "room_code" ? "Room Code" : "Invite Link"}</p>
              <p className="mt-2 break-all font-mono text-2xl tracking-[.18em] text-white">{created.accessMode === "room_code" ? created.code : created.inviteLink}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button onClick={() => void copy(created.accessMode === "room_code" ? created.code : created.inviteLink ?? "")} className="btn-ghost"><Copy size={16} />{copied ? "Copied" : created.accessMode === "room_code" ? "Copy Code" : "Copy Link"}</button>
                <button onClick={() => router.push(created.accessMode === "room_code" ? `/watch-party/${created.code}` : `/watch-party/${created.code}#invite=${new URL(created.inviteLink!).hash.slice("#invite=".length)}`)} className="btn-primary">Enter Room</button>
              </div>
            </section>
          ) : (
            <form onSubmit={createRoom} className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm text-gray-300">Movie or show title
                  <input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} className="sv-input mt-2" placeholder="Title" />
                </label>
                <label className="text-sm text-gray-300">TMDB ID
                  <input required min={1} type="number" step="1" value={tmdbId} onChange={(e) => setTmdbId(e.target.value)} className="sv-input mt-2" placeholder="For example, 550" />
                </label>
                <label className="text-sm text-gray-300">Media type
                  <select value={mediaType} onChange={(e) => setMediaType(e.target.value as MediaType)} className="sv-input mt-2"><option value="movie">Movie</option><option value="tv">TV episode</option></select>
                </label>
                {mediaType === "tv" && <div className="grid grid-cols-2 gap-3"><label className="text-sm text-gray-300">Season<input required min={1} type="number" value={season} onChange={(e) => setSeason(e.target.value)} className="sv-input mt-2" /></label><label className="text-sm text-gray-300">Episode<input required min={1} type="number" value={episode} onChange={(e) => setEpisode(e.target.value)} className="sv-input mt-2" /></label></div>}
                <label className="text-sm text-gray-300">People limit <span className="text-gray-500">(including you)</span>
                  <select value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="sv-input mt-2">{Array.from({ length: 98 }, (_, i) => i + 2).map((n) => <option key={n} value={n}>{n} people</option>)}</select>
                </label>
              </div>
              <fieldset>
                <legend className="mb-3 text-sm text-gray-300">How should guests join?</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([["room_code", "Room Code", "Guests enter your room code."], ["invite_link", "Invite Link", "Only people with your private link can join."]] as const).map(([value, label, description]) => (
                    <label key={value} className={`cursor-pointer rounded-2xl border p-4 transition ${accessMode === value ? "border-red-500/60 bg-red-500/10" : "border-white/10 bg-white/[.02]"}`}>
                      <input className="sr-only" type="radio" name="accessMode" value={value} checked={accessMode === value} onChange={() => setAccessMode(value)} />
                      <span className="font-semibold">{label}</span><span className="mt-1 block text-xs text-gray-500">{description}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {!loading && !user && <p className="text-sm text-amber-300">Sign in to create a Watch Party. <Link className="underline" href="/login">Sign in</Link></p>}
              {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
              <button disabled={busy || loading || !user} className="btn-primary w-full sm:w-auto"><Video size={17} />{busy ? "Creating room…" : "Create Room"}</button>
            </form>
          )}
          {!created && <div className="mt-8 border-t border-white/10 pt-6">
            <h2 className="text-sm font-semibold text-gray-200">Joining with a room code?</h2>
            <form onSubmit={(event) => { event.preventDefault(); if (joinCode.trim()) router.push(`/watch-party/${encodeURIComponent(joinCode.trim().toUpperCase())}`); }} className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input value={joinCode} onChange={(event) => setJoinCode(event.target.value.replace(/[^a-z0-9]/gi, "").slice(0, 8))} maxLength={8} className="sv-input uppercase tracking-[.18em]" placeholder="8-character room code" aria-label="Room code" />
              <button disabled={joinCode.length !== 8 || loading || !user} className="btn-ghost shrink-0">Join Room</button>
            </form>
          </div>}
        </div>
        <p className="mt-5 text-center text-xs text-gray-600">Rooms expire after six hours. Each room supports up to 99 people.</p>
      </main>
    </div>
  );
}
