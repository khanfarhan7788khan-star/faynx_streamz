"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { AlertCircle, RefreshCw, ChevronDown, ExternalLink, Server, Zap, Settings, Globe, X, Play, SkipForward } from "lucide-react";
import { useContinueWatching } from "@/hooks/useContinueWatching";
import type { MediaType } from "@/types";

// ── REAL servers only — correct embed URLs, no fake language labels ──────────
// Language servers use autoembed.co dubLang param (actual dubbed content)
// English servers are verified embed endpoints

const SERVERS = [
  // ── English / Multi-language servers ──
  { id:"nxshaspace", name:"NXSha Pro",   flag:"🇺🇸", lang:"EN", hot:true,
    movie:(id:number)=>`https://nxsha.space/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://nxsha.space/embed/tv/${id}/${s}/${e}` },
  { id:"vidsrc",     name:"VidSrc",      flag:"🇺🇸", lang:"EN", hot:true,
    movie:(id:number)=>`https://vidsrc.to/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://vidsrc.to/embed/tv/${id}/${s}/${e}` },
  { id:"autoembed",  name:"AutoEmbed",   flag:"🇺🇸", lang:"EN", hot:true,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}` },
  { id:"vidsrc2",    name:"VidSrc 2",    flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://vidsrc.me/embed/movie?tmdb=${id}`,
    tv:(id:number,s:number,e:number)=>`https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` },
  { id:"vidsrcxyz",  name:"VidSrc XYZ",  flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://vidsrc.xyz/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}` },
  { id:"vidlink",    name:"VidLink",     flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://vidlink.pro/movie/${id}?primaryColor=e50914&secondaryColor=ff6b35`,
    tv:(id:number,s:number,e:number)=>`https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=e50914` },
  { id:"embedsu",    name:"EmbedSu",     flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://embed.su/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://embed.su/embed/tv/${id}/${s}/${e}` },
  { id:"2embed",     name:"2Embed",      flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://www.2embed.cc/embed/${id}`,
    tv:(id:number,s:number,e:number)=>`https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` },
  { id:"smashystream",name:"Smashy",     flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://player.smashy.stream/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://player.smashy.stream/tv/${id}?s=${s}&e=${e}` },
  { id:"moviesapi",  name:"MoviesAPI",   flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://moviesapi.club/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://moviesapi.club/tv/${id}-${s}-${e}` },
  { id:"multiembed", name:"MultiEmbed",  flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://multiembed.mov/?video_id=${id}&tmdb=1`,
    tv:(id:number,s:number,e:number)=>`https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
  { id:"nxsha",      name:"NXSha Alt",   flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://web.nxsha.app/watch/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://web.nxsha.app/watch/tv/${id}/${s}/${e}` },

  // ── Real dubbed servers (autoembed dubLang — actual dub if available) ──
  { id:"hindi",      name:"Hindi Dub",   flag:"🇮🇳", lang:"HI", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=hi`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=hi` },
  { id:"tamil",      name:"Tamil Dub",   flag:"🇮🇳", lang:"TA", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ta`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ta` },
  { id:"telugu",     name:"Telugu Dub",  flag:"🇮🇳", lang:"TE", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=te`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=te` },
  { id:"french",     name:"French Dub",  flag:"🇫🇷", lang:"FR", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=fr`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=fr` },
  { id:"spanish",    name:"Spanish Dub", flag:"🇪🇸", lang:"ES", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=es`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=es` },
  { id:"german",     name:"German Dub",  flag:"🇩🇪", lang:"DE", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=de`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=de` },
  { id:"arabic",     name:"Arabic Dub",  flag:"🇸🇦", lang:"AR", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ar`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ar` },
  { id:"portuguese", name:"Portuguese",  flag:"🇧🇷", lang:"PT", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=pt`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=pt` },
  { id:"russian",    name:"Russian Dub", flag:"🇷🇺", lang:"RU", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ru`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ru` },
  { id:"italian",    name:"Italian Dub", flag:"🇮🇹", lang:"IT", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=it`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=it` },
  { id:"japanese",   name:"Japanese",    flag:"🇯🇵", lang:"JA", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ja`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ja` },
  { id:"turkish",    name:"Turkish Dub", flag:"🇹🇷", lang:"TR", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=tr`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=tr` },
  { id:"korean",     name:"Korean",      flag:"🇰🇷", lang:"KO", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ko`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ko` },
  { id:"thai",       name:"Thai Dub",    flag:"🇹🇭", lang:"TH", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=th`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=th` },
  { id:"polish",     name:"Polish Dub",  flag:"🇵🇱", lang:"PL", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=pl`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=pl` },
] as const;

type Server = typeof SERVERS[number];

interface Props {
  tmdbId: number;
  mediaType: MediaType;
  season?: number;
  episode?: number;
  title: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  episodeName?: string;
}

const QUICK = ["nxshaspace","vidsrc","autoembed","vidlink","hindi","tamil","french"];
const LANG_TABS = [
  { id:"ALL",  label:"🌐 All" },
  { id:"EN",   label:"🇺🇸 English" },
  { id:"LANG", label:"🌍 Dubbed" },
];

export default function EmbedPlayer({
  tmdbId, mediaType, season=1, episode=1,
  title, posterPath, backdropPath, episodeName,
}: Props) {
  const [serverId, setServerId]     = useState<string>("nxshaspace");
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(false);
  const [failCount, setFailCount]   = useState(0);
  const [autoFailed, setAutoFailed] = useState(false);
  const [panel, setPanel]           = useState<"none"|"server"|"settings">("none");
  const [langTab, setLangTab]       = useState("ALL");
  const [key, setKey]               = useState(0);
  const [loadTimeout, setLoadTimeout] = useState<ReturnType<typeof setTimeout>|null>(null);
  const ref  = useRef<HTMLDivElement>(null);
  const { add: addCW } = useContinueWatching();

  const current = (SERVERS.find(s => s.id === serverId) ?? SERVERS[0]) as Server;
  const url = mediaType === "movie"
    ? current.movie(tmdbId)
    : current.tv(tmdbId, season, episode);

  // Close panel on outside click
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setPanel("none");
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  // Track to Continue Watching when player loads successfully
  useEffect(() => {
    if (!loading && !error) {
      addCW({
        id: tmdbId, mediaType, title, posterPath: posterPath ?? null,
        backdropPath: backdropPath ?? null,
        season: mediaType === "tv" ? season : undefined,
        episode: mediaType === "tv" ? episode : undefined,
        episodeName: mediaType === "tv" ? episodeName : undefined,
      });
    }
  }, [loading, error]);

  // Auto-failover: if loading takes >12s, try next server with same lang
  const startTimeout = useCallback(() => {
    if (loadTimeout) clearTimeout(loadTimeout);
    const t = setTimeout(() => {
      autoFailover();
    }, 12000);
    setLoadTimeout(t);
    return t;
  }, [serverId]);

  useEffect(() => {
    const t = startTimeout();
    return () => clearTimeout(t);
  }, [key]);

  const autoFailover = useCallback(() => {
    const currentServer = SERVERS.find(s => s.id === serverId) ?? SERVERS[0];
    const sameLang = SERVERS.filter(s => s.lang === currentServer.lang && s.id !== serverId);
    const anyOther = SERVERS.filter(s => s.id !== serverId);
    const next = sameLang[0] ?? anyOther[0];
    if (next) {
      setAutoFailed(true);
      setServerId(next.id);
      setLoading(true);
      setError(false);
      setFailCount(c => c + 1);
      setKey(k => k + 1);
      setTimeout(() => setAutoFailed(false), 3000);
    }
  }, [serverId]);

  const pick = (id: string) => {
    if (loadTimeout) clearTimeout(loadTimeout);
    setServerId(id); setLoading(true); setError(false);
    setPanel("none"); setKey(k => k + 1); setFailCount(0);
  };

  const reload = () => {
    if (loadTimeout) clearTimeout(loadTimeout);
    setLoading(true); setError(false); setKey(k => k + 1);
  };

  const onLoad = () => {
    if (loadTimeout) clearTimeout(loadTimeout);
    setLoading(false); setError(false);
  };

  const onError = () => {
    if (loadTimeout) clearTimeout(loadTimeout);
    setLoading(false); setError(true);
    // Auto-failover immediately on error
    autoFailover();
  };

  const filtered = langTab === "ALL" ? [...SERVERS]
    : langTab === "EN" ? SERVERS.filter(s => s.lang === "EN")
    : SERVERS.filter(s => s.lang !== "EN");

  return (
    <div className="rounded-2xl overflow-visible shadow-2xl relative"
      style={{ border:"1px solid rgba(229,9,20,0.25)", boxShadow:"0 0 60px rgba(229,9,20,0.08)" }}>

      {/* ── TOP BAR ── */}
      <div className="flex items-center justify-between px-4 py-3 rounded-t-2xl"
        style={{ background:"rgba(10,10,10,0.98)", borderBottom:"1px solid rgba(229,9,20,0.12)" }}>

        {/* Left */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0"
            style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.25)" }}>
            <Zap size={10} className="text-red-400" fill="currentColor"/>
            <span className="text-[10px] font-bold text-red-300 tracking-wider hidden sm:inline">FAYNX STREAMX</span>
          </div>
          <span className="text-base leading-none">{current.flag}</span>
          <span className="text-sm font-bold text-white">{current.name}</span>
          <span className="badge badge-blue text-[9px] py-0.5">{current.lang}</span>

          {/* Status */}
          {autoFailed && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-yellow-400 animate-pulse">
              <SkipForward size={10}/>Auto-switched
            </span>
          )}
          {!loading && !error && !autoFailed && (
            <span className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-green-400">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/>LIVE
            </span>
          )}
          {failCount > 0 && (
            <span className="text-[9px] text-gray-600">({failCount} auto-switch{failCount > 1 ? "es" : ""})</span>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5 flex-shrink-0" ref={ref}>
          <button onClick={reload}
            className="p-2 rounded-xl text-gray-500 hover:text-white transition-all"
            style={{ background:"rgba(229,9,20,0.08)", border:"1px solid rgba(229,9,20,0.15)" }}>
            <RefreshCw size={12}/>
          </button>

          {/* Servers */}
          <button onClick={() => setPanel(p => p === "server" ? "none" : "server")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-[12px] font-bold transition-all"
            style={{
              background: panel === "server" ? "rgba(229,9,20,0.25)" : "rgba(229,9,20,0.1)",
              border: "1px solid rgba(229,9,20,0.3)",
              boxShadow: panel === "server" ? "0 0 16px rgba(229,9,20,0.3)" : "none",
            }}>
            <Server size={11}/>Servers
            <ChevronDown size={10} className={`transition-transform ${panel === "server" ? "rotate-180" : ""}`}/>
          </button>

          {/* Settings */}
          <button onClick={() => setPanel(p => p === "settings" ? "none" : "settings")}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-[12px] font-bold transition-all"
            style={{
              background: panel === "settings" ? "rgba(229,9,20,0.25)" : "rgba(229,9,20,0.1)",
              border: "1px solid rgba(229,9,20,0.3)",
            }}>
            <Globe size={11}/>Language
          </button>

          {/* ── SERVER PANEL ── */}
          {panel === "server" && (
            <div className="absolute right-0 top-[52px] z-50 rounded-2xl shadow-2xl overflow-hidden"
              style={{ width: 460, maxWidth:"95vw", background:"rgba(8,8,8,0.99)", border:"1px solid rgba(229,9,20,0.25)", backdropFilter:"blur(24px)" }}>
              <div className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom:"1px solid rgba(229,9,20,0.12)" }}>
                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-red-500"/>
                  <span className="text-sm font-bold text-white font-['Orbitron'] tracking-wider">SERVERS</span>
                  <span className="text-[10px] text-gray-600">auto-failover enabled</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {LANG_TABS.map(t => (
                    <button key={t.id} onClick={() => setLangTab(t.id)}
                      className="px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all"
                      style={{
                        background: langTab === t.id ? "linear-gradient(135deg,#e50914,#c50812)" : "rgba(229,9,20,0.08)",
                        color: langTab === t.id ? "#fff" : "#555",
                        border: langTab === t.id ? "1px solid rgba(229,9,20,0.5)" : "1px solid rgba(229,9,20,0.1)",
                      }}>{t.label}</button>
                  ))}
                  <button onClick={() => setPanel("none")} className="p-1 text-gray-600 hover:text-white ml-1"><X size={14}/></button>
                </div>
              </div>

              <div className="p-3 overflow-y-auto no-scroll" style={{ maxHeight:360 }}>
                <div className="grid grid-cols-4 gap-2">
                  {filtered.map(s => (
                    <button key={s.id} onClick={() => pick(s.id)}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all text-center"
                      style={{
                        background: s.id === serverId ? "rgba(229,9,20,0.2)" : "rgba(255,255,255,0.03)",
                        border: s.id === serverId ? "1px solid rgba(229,9,20,0.55)" : "1px solid rgba(255,255,255,0.05)",
                        boxShadow: s.id === serverId ? "0 0 16px rgba(229,9,20,0.25)" : "none",
                      }}>
                      <span className="text-2xl leading-none">{s.flag}</span>
                      <div>
                        <span className="text-[11px] font-semibold block leading-tight"
                          style={{ color: s.id === serverId ? "#ff6b6b" : "#9ca3af" }}>
                          {s.name}
                        </span>
                        {s.hot && s.id !== serverId && <span className="text-[9px] font-bold text-orange-400">HOT</span>}
                        {s.id === serverId && <span className="text-[9px] font-bold" style={{ color:"#ff6b6b" }}>● ACTIVE</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-2.5 text-[10px] text-gray-600 flex items-center justify-between"
                style={{ borderTop:"1px solid rgba(229,9,20,0.08)" }}>
                <span>{SERVERS.length} servers · auto-switches on failure</span>
                <a href={url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-red-500 hover:text-red-400 transition-colors">
                  <ExternalLink size={9}/>Open tab
                </a>
              </div>
            </div>
          )}

          {/* ── LANGUAGE PANEL ── */}
          {panel === "settings" && (
            <div className="absolute right-0 top-[52px] z-50 rounded-2xl shadow-2xl overflow-hidden"
              style={{ width:320, background:"rgba(8,8,8,0.99)", border:"1px solid rgba(229,9,20,0.25)", backdropFilter:"blur(24px)" }}>
              <div className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom:"1px solid rgba(229,9,20,0.12)" }}>
                <div className="flex items-center gap-2">
                  <Globe size={14} className="text-red-500"/>
                  <span className="text-sm font-bold text-white font-['Orbitron'] tracking-wider">AUDIO LANGUAGE</span>
                </div>
                <button onClick={() => setPanel("none")} className="p-1 text-gray-600 hover:text-white"><X size={14}/></button>
              </div>
              <div className="p-4">
                <p className="text-[10px] text-gray-600 mb-3 leading-relaxed">
                  Dubbed versions depend on availability. If a dub doesn't exist, original audio plays.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id:"nxshaspace", flag:"🇺🇸", label:"English (Default)" },
                    { id:"hindi",      flag:"🇮🇳", label:"Hindi Dub" },
                    { id:"tamil",      flag:"🇮🇳", label:"Tamil Dub" },
                    { id:"telugu",     flag:"🇮🇳", label:"Telugu Dub" },
                    { id:"french",     flag:"🇫🇷", label:"French Dub" },
                    { id:"spanish",    flag:"🇪🇸", label:"Spanish Dub" },
                    { id:"german",     flag:"🇩🇪", label:"German Dub" },
                    { id:"arabic",     flag:"🇸🇦", label:"Arabic Dub" },
                    { id:"portuguese", flag:"🇧🇷", label:"Portuguese" },
                    { id:"russian",    flag:"🇷🇺", label:"Russian Dub" },
                    { id:"italian",    flag:"🇮🇹", label:"Italian Dub" },
                    { id:"japanese",   flag:"🇯🇵", label:"Japanese" },
                    { id:"turkish",    flag:"🇹🇷", label:"Turkish Dub" },
                    { id:"korean",     flag:"🇰🇷", label:"Korean" },
                    { id:"thai",       flag:"🇹🇭", label:"Thai Dub" },
                    { id:"polish",     flag:"🇵🇱", label:"Polish Dub" },
                  ].map(opt => (
                    <button key={opt.id} onClick={() => pick(opt.id)}
                      className="flex items-center gap-2 px-2.5 py-2 text-[11px] font-medium rounded-xl text-left transition-all"
                      style={{
                        background: serverId === opt.id ? "rgba(229,9,20,0.18)" : "rgba(255,255,255,0.04)",
                        color: serverId === opt.id ? "#ff6b6b" : "#6b7280",
                        border: serverId === opt.id ? "1px solid rgba(229,9,20,0.4)" : "1px solid rgba(255,255,255,0.06)",
                      }}>
                      <span className="text-base">{opt.flag}</span>{opt.label}
                    </button>
                  ))}
                </div>
                <a href={url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-white w-full transition-all mt-4"
                  style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.2)" }}>
                  <ExternalLink size={13} style={{ color:"#ff4444" }}/>Open in new tab
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── PLAYER ── */}
      <div className="relative w-full" style={{ paddingTop:"56.25%", background:"#000" }}>
        {/* Loading */}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-5"
            style={{ background:"#080808" }}>
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2" style={{ borderColor:"rgba(229,9,20,0.12)" }}/>
              <div className="absolute inset-0 rounded-full border-t-2 animate-spin" style={{ borderColor:"#e50914" }}/>
              <div className="absolute inset-2 rounded-full border-t-2 animate-spin"
                style={{ borderColor:"#ff6b35", animationDirection:"reverse", animationDuration:"0.7s" }}/>
              <div className="absolute inset-0 flex items-center justify-center">
                <Play size={14} className="text-red-400" fill="currentColor"/>
              </div>
            </div>
            <div className="text-center px-8">
              <p className="font-['Orbitron'] text-xs tracking-widest mb-1" style={{ color:"#ff4444" }}>
                LOADING {current.name.toUpperCase()}
              </p>
              <p className="text-gray-600 text-xs">Auto-switches server if this takes too long</p>
            </div>
          </div>
        )}

        {/* Error — auto-failover triggers, show briefly */}
        {error && !loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-4 px-8 text-center"
            style={{ background:"#080808" }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background:"rgba(229,9,20,0.1)", border:"1px solid rgba(229,9,20,0.3)" }}>
              <AlertCircle size={26} style={{ color:"#ff4444" }}/>
            </div>
            <div>
              <p className="font-['Orbitron'] text-sm tracking-widest text-white mb-1">SWITCHING SERVER…</p>
              <p className="text-gray-400 text-sm">{current.name} failed. Trying next server automatically.</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {SERVERS.filter(s => s.id !== serverId && s.lang === current.lang).slice(0, 3).map(s => (
                <button key={s.id} onClick={() => pick(s.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm rounded-xl font-semibold text-white transition-all"
                  style={{ background:"rgba(229,9,20,0.15)", border:"1px solid rgba(229,9,20,0.3)" }}>
                  {s.flag} {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ✅ NO sandbox — removed to fix "Sandbox not allowed" */}
        <iframe
          key={`${key}-${serverId}-${season}-${episode}`}
          src={url} title={title} allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write; accelerometer; gyroscope"
          onLoad={onLoad}
          onError={onError}
          className={`absolute inset-0 w-full h-full border-0 transition-opacity duration-300 ${loading || error ? "opacity-0" : "opacity-100"}`}
          referrerPolicy="no-referrer"
        />
      </div>

      {/* ── BOTTOM QUICK BAR ── */}
      <div className="px-4 py-2.5 rounded-b-2xl flex items-center justify-between gap-2"
        style={{ background:"rgba(10,10,10,0.98)", borderTop:"1px solid rgba(229,9,20,0.1)" }}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[9px] font-bold uppercase tracking-widest mr-1" style={{ color:"rgba(229,9,20,0.4)" }}>Quick:</span>
          {SERVERS.filter(s => QUICK.includes(s.id)).map(s => (
            <button key={s.id} onClick={() => pick(s.id)}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all"
              style={{
                background: s.id === serverId ? "linear-gradient(135deg,#e50914,#c50812)" : "rgba(229,9,20,0.06)",
                color: s.id === serverId ? "#fff" : "#555",
                border: s.id === serverId ? "1px solid rgba(229,9,20,0.6)" : "1px solid rgba(229,9,20,0.1)",
                boxShadow: s.id === serverId ? "0 0 10px rgba(229,9,20,0.4)" : "none",
              }}>
              {s.flag} {s.name}
            </button>
          ))}
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 text-[10px] flex-shrink-0 transition-colors"
          style={{ color:"rgba(229,9,20,0.4)" }}>
          <ExternalLink size={10}/>Tab
        </a>
      </div>
    </div>
  );
}
