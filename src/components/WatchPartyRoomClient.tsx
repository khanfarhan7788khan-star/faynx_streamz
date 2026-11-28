"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Copy, LogOut, Send, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import EmbedPlayerFrame from "@/components/EmbedPlayerFrame";
import { getPlaybackDetailsHref, resolvePlayback, type PlaybackRequest } from "@/lib/playback";
import { nxshaPlaybackSyncAdapter } from "@/lib/watch-party-playback";

interface Room {
  code: string; creator_uid: string; capacity: number; access_mode: "room_code" | "invite_link";
  media_type: "movie" | "tv"; tmdb_id: number; season: number | null; episode: number | null;
  title: string; expires_at: number; closed_at: number | null;
}
interface Member { uid: string; displayName: string; joinedAt: number }
interface ChatMessage { id: number; uid: string; displayName: string; body: string; createdAt: number }
interface RoomPayload { room: Room; members: Member[]; count: number; isMember: boolean; error?: string }

export default function WatchPartyRoomClient({ code }: { code: string }) {
  const { user, loading: authLoading } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [count, setCount] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reconnecting, setReconnecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [left, setLeft] = useState(false);
  const [inviteToken, setInviteToken] = useState("");
  const [inviteLoaded, setInviteLoaded] = useState(false);
  const chatEnd = useRef<HTMLDivElement>(null);
  const newestMessage = useRef(0);
  const roomLoaded = useRef(false);

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("invite") ?? "";
    setInviteToken(token);
    if (token) window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    setInviteLoaded(true);
  }, []);

  const request = useMemo<PlaybackRequest | null>(() => room ? {
    tmdbId: room.tmdb_id, mediaType: room.media_type,
    ...(room.media_type === "tv" ? { season: room.season ?? undefined, episode: room.episode ?? undefined } : {}),
  } : null, [room]);
  const playback = request ? resolvePlayback(request) : null;
  const detailsHref = request ? getPlaybackDetailsHref(request) : "/";

  const refreshRoom = useCallback(async (signal?: AbortSignal) => {
    if (!user) return;
    const auth = await user.getIdToken();
    const response = await fetch(`/api/watch-party/rooms/${encodeURIComponent(code)}`, {
      headers: { Authorization: `Bearer ${auth}`, ...(inviteToken ? { "X-Watch-Party-Invite": inviteToken } : {}) }, cache: "no-store", signal,
    });
    const result = await response.json() as RoomPayload;
    if (!response.ok) throw new Error(result.error || "Unable to open this room.");
    if (!result.isMember) {
      const joined = await fetch(`/api/watch-party/rooms/${encodeURIComponent(code)}`, {
        method: "POST", headers: { Authorization: `Bearer ${auth}`, "Content-Type": "application/json" },
        body: JSON.stringify(inviteToken ? { method: "invite_link", invite: inviteToken } : { method: "room_code" }), signal,
      });
      const joinResult = await joined.json() as { error?: string };
      if (!joined.ok) throw new Error(joinResult.error || "Unable to join this room.");
      const finalResponse = await fetch(`/api/watch-party/rooms/${encodeURIComponent(code)}`, {
        headers: { Authorization: `Bearer ${auth}` }, cache: "no-store", signal,
      });
      const finalResult = await finalResponse.json() as RoomPayload;
      if (!finalResponse.ok) throw new Error(finalResult.error || "Unable to load room details.");
      setRoom(finalResult.room); roomLoaded.current = true; setMembers(finalResult.members); setCount(finalResult.count);
    } else {
      setRoom(result.room); roomLoaded.current = true; setMembers(result.members); setCount(result.count);
    }
  }, [user, code, inviteToken]);

  const refreshChat = useCallback(async (signal?: AbortSignal) => {
    if (!user) return;
    const auth = await user.getIdToken();
    const response = await fetch(`/api/watch-party/rooms/${encodeURIComponent(code)}/messages?after=${newestMessage.current}`, {
      headers: { Authorization: `Bearer ${auth}` }, cache: "no-store", signal,
    });
    const result = await response.json() as { messages?: ChatMessage[]; error?: string };
    if (!response.ok) throw new Error(result.error || "Unable to load chat.");
    if (result.messages?.length) {
      newestMessage.current = result.messages.at(-1)!.id;
      setMessages((current) => [...current, ...result.messages!].slice(-100));
    }
  }, [user, code]);

  useEffect(() => {
    if (!inviteLoaded || authLoading || !user || left) return;
    const controller = new AbortController();
    let active = true;
    const load = async () => {
      try {
        await refreshRoom(controller.signal);
        await refreshChat(controller.signal);
        if (active) { setError(""); setReconnecting(false); setBusy(false); }
      } catch (reason) {
        if (controller.signal.aborted || !active) return;
        const message = reason instanceof Error ? reason.message : "Connection interrupted.";
        if (/expired or closed/i.test(message)) {
          roomLoaded.current = false; setRoom(null); setReconnecting(false); setError(message);
        } else if (roomLoaded.current) setReconnecting(true);
        else setError(message);
        setBusy(false);
      }
    };
    void load();
    const timer = setInterval(() => void load(), 4000);
    return () => { active = false; controller.abort(); clearInterval(timer); };
  }, [inviteLoaded, authLoading, user, left, refreshRoom, refreshChat]);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length]);

  async function leaveRoom() {
    if (!user) return;
    const auth = await user.getIdToken();
    await fetch(`/api/watch-party/rooms/${encodeURIComponent(code)}`, { method: "DELETE", headers: { Authorization: `Bearer ${auth}` } });
    setLeft(true);
  }

  async function copyInvite() {
    const url = new URL(window.location.href);
    if (room?.access_mode === "invite_link") url.hash = `invite=${inviteToken}`;
    else { url.search = ""; url.hash = ""; }
    await navigator.clipboard.writeText(room?.access_mode === "invite_link" ? url.toString() : room?.code ?? code);
    setCopied(true); window.setTimeout(() => setCopied(false), 1500);
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!user || !body || body.length > 500) return;
    setSending(true); setError("");
    try {
      const auth = await user.getIdToken();
      const response = await fetch(`/api/watch-party/rooms/${encodeURIComponent(code)}/messages`, {
        method: "POST", headers: { Authorization: `Bearer ${auth}`, "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const result = await response.json() as { message?: ChatMessage; error?: string };
      if (!response.ok) throw new Error(result.error || "Message could not be sent.");
      if (result.message) {
        newestMessage.current = result.message.id;
        setMessages((current) => [...current, result.message!].slice(-100));
      }
      setDraft("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Message could not be sent."); }
    finally { setSending(false); }
  }

  if (authLoading || busy) return <Status title="Opening your room" detail="Connecting securely…" />;
  if (!user) return <Status title="Sign in to join" detail="Watch Party rooms are available to authenticated members." link="/login" />;
  if (left) return <Status title="You left the room" detail="The room has been closed for everyone if you were its host." link="/watch-party" />;
  if (!room) return <Status title={error || "Room unavailable"} detail="This room may be invalid, closed, expired, or require a different joining method." link="/watch-party" />;

  return (
    <div className="min-h-screen bg-[#080808] px-4 pb-16 pt-24 text-white sm:px-6">
      <main className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div><Link href="/watch-party" className="text-xs text-gray-500 hover:text-white">WATCH PARTY</Link><h1 className="mt-1 font-['Orbitron'] text-xl font-bold sm:text-2xl">{room.title}</h1>
            <p className="mt-1 text-sm text-gray-500">{room.media_type === "movie" ? "Movie" : `Season ${room.season} · Episode ${room.episode}`} · {count}/{room.capacity} people{reconnecting && <span className="ml-2 text-amber-300">· Reconnecting…</span>}</p></div>
          <div className="flex gap-2">
            <button onClick={() => void copyInvite()} className="btn-ghost !px-3 !py-2"><Copy size={15} />{copied ? "Copied" : room.access_mode === "room_code" ? "Copy Code" : "Copy Link"}</button>
            <button onClick={() => void leaveRoom()} className="btn-ghost !px-3 !py-2 text-red-300"><LogOut size={15} />Leave</button>
          </div>
        </div>
        {error && <p role="alert" className="mb-4 rounded-xl border border-red-500/20 bg-red-950/30 p-3 text-sm text-red-200">{error}</p>}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="min-w-0">
            {playback?.kind === "embed" ? <EmbedPlayerFrame src={playback.url} title={`${room.title} video player`} detailsHref={detailsHref} /> : <div className="grid aspect-video place-items-center rounded-2xl border border-white/10 bg-black p-8 text-center"><div><h2 className="text-lg font-semibold">{room.title}</h2><p className="mt-2 max-w-md text-sm text-gray-400">{playback?.kind === "fallback" ? playback.reason === "unsupported_tv_source" ? "TV playback is not configured for this episode yet." : "This title has no available playback source." : "Loading player…"}</p><Link href={detailsHref} className="mt-4 inline-block text-sm text-red-300 underline">Title details</Link></div></div>}
            {!nxshaPlaybackSyncAdapter.supportsSynchronizedControls && <div className="mt-4 rounded-2xl border border-amber-500/15 bg-amber-950/10 p-4"><p className="text-sm font-semibold text-amber-200">Playback controls are not synchronized</p><p className="mt-1 text-xs leading-5 text-gray-400">Nxsha is embedded as a standard iframe here. No supported player control API is exposed, so play, pause, and seek stay local to each viewer.</p></div>}
          </section>
          <aside className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <section className="rounded-2xl border border-white/10 bg-[#101010] p-4"><h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users size={16} className="text-red-400" />People <span className="text-gray-500">{count}/{room.capacity}</span></h2><ul className="space-y-2">{members.map((member) => <li key={member.uid} className="flex items-center gap-2 text-sm text-gray-300"><span className="h-2 w-2 rounded-full bg-emerald-400" />{member.displayName}{member.uid === room.creator_uid && <span className="text-[10px] uppercase text-amber-300">Host</span>}</li>)}</ul><p className="mt-4 border-t border-white/5 pt-3 text-xs text-gray-600">Join method: {room.access_mode === "room_code" ? "Room Code" : "Invite Link"}</p></section>
            <section className="flex min-h-[320px] flex-col rounded-2xl border border-white/10 bg-[#101010] p-4 sm:col-span-2 xl:col-span-1"><h2 className="mb-3 text-sm font-semibold">Live chat</h2><div className="flex-1 space-y-3 overflow-y-auto pr-1">{messages.map((message) => <article key={message.id} className="text-sm"><p className="text-[11px] text-gray-500">{message.displayName}</p><p className="break-words text-gray-200">{message.body}</p></article>)}<div ref={chatEnd} /></div><form onSubmit={sendMessage} className="mt-4 flex gap-2"><input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} className="sv-input !py-2.5" placeholder="Say something…" aria-label="Chat message" /><button disabled={sending || !draft.trim()} aria-label="Send message" className="btn-primary !px-3 !py-2"><Send size={16} /></button></form><p className="mt-2 text-right text-[10px] text-gray-600">{draft.length}/500</p></section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function Status({ title, detail, link }: { title: string; detail: string; link?: string }) {
  return <main className="grid min-h-[70vh] place-items-center bg-[#080808] px-5 pt-20 text-center text-white"><div><h1 className="font-['Orbitron'] text-xl font-bold">{title}</h1><p className="mt-2 text-sm text-gray-400">{detail}</p>{link && <Link className="mt-5 inline-block text-sm text-red-300 underline" href={link}>Continue</Link>}</div></main>;
}
