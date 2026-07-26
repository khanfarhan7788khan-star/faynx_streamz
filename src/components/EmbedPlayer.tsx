"use client";
import { useState, useRef, useEffect } from "react";
import { AlertCircle, RefreshCw, ChevronDown, ExternalLink, Server, Zap, Settings, Globe, X, Play } from "lucide-react";

// ── Correct embed-only URLs (NO full website, just the player) ───────────────
const SERVERS = [
  // Primary English servers
  { id:"nxshaspace", name:"NXSha Pro",   flag:"🇺🇸", lang:"EN", hot:true,
    movie:(id:number)=>`https://nxsha.space/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://nxsha.space/embed/tv/${id}/${s}/${e}` },
  { id:"vidsrc",     name:"VidSrc",      flag:"🇺🇸", lang:"EN", hot:true,
    movie:(id:number)=>`https://vidsrc.to/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://vidsrc.to/embed/tv/${id}/${s}/${e}` },
  { id:"vidsrc2",    name:"VidSrc 2",    flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://vidsrc.me/embed/movie?tmdb=${id}`,
    tv:(id:number,s:number,e:number)=>`https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}` },
  { id:"vidsrcxyz",  name:"VidSrc XYZ",  flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://vidsrc.xyz/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://vidsrc.xyz/embed/tv?tmdb=${id}&season=${s}&episode=${e}` },
  { id:"autoembed",  name:"AutoEmbed",   flag:"🇺🇸", lang:"EN", hot:true,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}` },
  { id:"vidlink",    name:"VidLink",     flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://vidlink.pro/movie/${id}?primaryColor=e50914&secondaryColor=ff6b35`,
    tv:(id:number,s:number,e:number)=>`https://vidlink.pro/tv/${id}/${s}/${e}?primaryColor=e50914` },
  { id:"embedsu",    name:"EmbedSu",     flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://embed.su/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://embed.su/embed/tv/${id}/${s}/${e}` },
  { id:"2embed",     name:"2Embed",      flag:"🇦🇺", lang:"EN", hot:false,
    movie:(id:number)=>`https://www.2embed.cc/embed/${id}`,
    tv:(id:number,s:number,e:number)=>`https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}` },
  { id:"smashystream",name:"Smashy",     flag:"🇬🇧", lang:"EN", hot:false,
    movie:(id:number)=>`https://player.smashy.stream/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://player.smashy.stream/tv/${id}?s=${s}&e=${e}` },
  { id:"moviesapi",  name:"MoviesAPI",   flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://moviesapi.club/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://moviesapi.club/tv/${id}-${s}-${e}` },
  { id:"nontonkuy",  name:"NontonKuy",   flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://www.NontonKuy.me/embed/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://www.NontonKuy.me/embed/tv/${id}/${s}/${e}` },
  { id:"multiembed", name:"MultiEmbed",  flag:"🇬🇧", lang:"EN", hot:false,
    movie:(id:number)=>`https://multiembed.mov/?video_id=${id}&tmdb=1`,
    tv:(id:number,s:number,e:number)=>`https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}` },
  { id:"nxsha",      name:"NXSha",       flag:"🇺🇸", lang:"EN", hot:false,
    movie:(id:number)=>`https://web.nxsha.app/watch/movie/${id}`,
    tv:(id:number,s:number,e:number)=>`https://web.nxsha.app/watch/tv/${id}/${s}/${e}` },
  // Dubbed / Language servers
  { id:"hindi",      name:"Hindi",       flag:"🇮🇳", lang:"HI", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=hi`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=hi` },
  { id:"tamil",      name:"Tamil",       flag:"🇮🇳", lang:"TA", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ta`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ta` },
  { id:"telugu",     name:"Telugu",      flag:"🇮🇳", lang:"TE", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=te`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=te` },
  { id:"french",     name:"French",      flag:"🇫🇷", lang:"FR", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=fr`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=fr` },
  { id:"spanish",    name:"Spanish",     flag:"🇪🇸", lang:"ES", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=es`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=es` },
  { id:"german",     name:"German",      flag:"🇩🇪", lang:"DE", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=de`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=de` },
  { id:"arabic",     name:"Arabic",      flag:"🇸🇦", lang:"AR", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ar`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ar` },
  { id:"portuguese", name:"Portuguese",  flag:"🇧🇷", lang:"PT", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=pt`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=pt` },
  { id:"russian",    name:"Russian",     flag:"🇷🇺", lang:"RU", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ru`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ru` },
  { id:"italian",    name:"Italian",     flag:"🇮🇹", lang:"IT", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=it`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=it` },
  { id:"japanese",   name:"Japanese",    flag:"🇯🇵", lang:"JA", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ja`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ja` },
  { id:"turkish",    name:"Turkish",     flag:"🇹🇷", lang:"TR", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=tr`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=tr` },
  { id:"korean",     name:"Korean",      flag:"🇰🇷", lang:"KO", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ko`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=ko` },
  { id:"polish",     name:"Polish",      flag:"🇵🇱", lang:"PL", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=pl`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=pl` },
  { id:"thai",       name:"Thai",        flag:"🇹🇭", lang:"TH", hot:false,
    movie:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=th`,
    tv:(id:number,s:number,e:number)=>`https://autoembed.co/tv/tmdb/${id}-${s}-${e}?dubLang=th` },
];

const LANG_TABS = [
  { id:"ALL", label:"🌐 All" },
  { id:"EN",  label:"🇺🇸 English" },
  { id:"LANG",label:"🌍 Dubbed" },
];

interface Props { tmdbId:number; mediaType:"movie"|"tv"; season?:number; episode?:number; title:string; }

export default function EmbedPlayer({ tmdbId, mediaType, season=1, episode=1, title }:Props) {
  const [serverId, setServerId] = useState("nxshaspace");
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(false);
  const [panel, setPanel]       = useState<"none"|"server"|"settings">("none");
  const [langTab, setLangTab]   = useState("ALL");
  const [key, setKey]           = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const current = SERVERS.find(s=>s.id===serverId) ?? SERVERS[0];
  const url = mediaType==="movie" ? current.movie(tmdbId) : current.tv(tmdbId, season, episode);

  useEffect(()=>{
    const fn=(e:MouseEvent)=>{ if(ref.current&&!ref.current.contains(e.target as Node)) setPanel("none"); };
    document.addEventListener("mousedown",fn);
    return ()=>document.removeEventListener("mousedown",fn);
  },[]);

  const pick=(id:string)=>{ setServerId(id); setLoading(true); setError(false); setPanel("none"); setKey(k=>k+1); };
  const reload=()=>{ setLoading(true); setError(false); setKey(k=>k+1); };

  const filtered = langTab==="ALL" ? SERVERS : langTab==="EN" ? SERVERS.filter(s=>s.lang==="EN") : SERVERS.filter(s=>s.lang!=="EN");

  return (
    <div className="rounded-2xl overflow-visible shadow-2xl relative"
      style={{border:"1px solid rgba(229,9,20,0.25)",boxShadow:"0 0 60px rgba(229,9,20,0.08)"}}>

      {/* ── TOP BAR ── */}
      <div className="flex items-center justify-between px-4 py-3 rounded-t-2xl"
        style={{background:"rgba(10,10,10,0.98)",borderBottom:"1px solid rgba(229,9,20,0.12)"}}>

        {/* Left: server info */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{background:"rgba(229,9,20,0.1)",border:"1px solid rgba(229,9,20,0.25)"}}>
            <Zap size={10} className="text-red-400" fill="currentColor"/>
            <span className="text-[10px] font-bold text-red-300 tracking-wider">FAYNX STREAMX</span>
          </div>
          <div className="w-px h-4" style={{background:"rgba(255,255,255,0.08)"}}/>
          <span className="text-base leading-none">{current.flag}</span>
          <span className="text-sm font-bold text-white">{current.name}</span>
          <span className="badge badge-blue text-[9px] py-0.5">{current.lang}</span>
          {!loading&&!error&&(
            <span className="hidden sm:flex items-center gap-1 text-[10px] font-bold text-green-400">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/>LIVE
            </span>
          )}
          {error&&<span className="text-[10px] font-bold text-red-500">UNAVAILABLE</span>}
        </div>

        {/* Right: buttons */}
        <div className="flex items-center gap-2" ref={ref}>
          <button onClick={reload}
            className="p-2 rounded-xl text-gray-500 hover:text-white transition-all"
            style={{background:"rgba(229,9,20,0.08)",border:"1px solid rgba(229,9,20,0.15)"}}>
            <RefreshCw size={13}/>
          </button>

          {/* Servers btn */}
          <button onClick={()=>setPanel(p=>p==="server"?"none":"server")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-[13px] font-bold transition-all"
            style={{
              background:panel==="server"?"rgba(229,9,20,0.25)":"rgba(229,9,20,0.1)",
              border:"1px solid rgba(229,9,20,0.3)",
              boxShadow:panel==="server"?"0 0 16px rgba(229,9,20,0.3)":"none"
            }}>
            <Server size={12}/> Servers
            <ChevronDown size={11} className={`transition-transform ${panel==="server"?"rotate-180":""}`}/>
          </button>

          {/* Settings btn */}
          <button onClick={()=>setPanel(p=>p==="settings"?"none":"settings")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-[13px] font-bold transition-all"
            style={{
              background:panel==="settings"?"rgba(229,9,20,0.25)":"rgba(229,9,20,0.1)",
              border:"1px solid rgba(229,9,20,0.3)",
              boxShadow:panel==="settings"?"0 0 16px rgba(229,9,20,0.3)":"none"
            }}>
            <Settings size={12}/> Settings
          </button>

          {/* ── SERVER PANEL ── */}
          {panel==="server"&&(
            <div className="absolute right-0 top-[56px] z-50 rounded-2xl shadow-2xl overflow-hidden"
              style={{width:480,background:"rgba(8,8,8,0.99)",border:"1px solid rgba(229,9,20,0.25)",backdropFilter:"blur(24px)"}}>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3"
                style={{borderBottom:"1px solid rgba(229,9,20,0.12)"}}>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-lg flex items-center justify-center"
                    style={{background:"linear-gradient(135deg,#e50914,#c50812)"}}>
                    <Zap size={11} className="text-white" fill="white"/>
                  </div>
                  <span className="text-sm font-bold text-white font-['Orbitron'] tracking-wider">SELECT SERVER</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {LANG_TABS.map(t=>(
                    <button key={t.id} onClick={()=>setLangTab(t.id)}
                      className="px-2.5 py-1 text-[10px] font-bold rounded-lg transition-all"
                      style={{
                        background:langTab===t.id?"linear-gradient(135deg,#e50914,#c50812)":"rgba(229,9,20,0.08)",
                        color:langTab===t.id?"#fff":"#666",
                        border:langTab===t.id?"1px solid rgba(229,9,20,0.5)":"1px solid rgba(229,9,20,0.15)"
                      }}>{t.label}
                    </button>
                  ))}
                  <button onClick={()=>setPanel("none")} className="p-1 text-gray-600 hover:text-white ml-1"><X size={14}/></button>
                </div>
              </div>
              {/* Server grid */}
              <div className="p-3 overflow-y-auto no-scroll" style={{maxHeight:320}}>
                <div className="grid grid-cols-4 gap-2">
                  {filtered.map(s=>(
                    <button key={s.id} onClick={()=>pick(s.id)}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all text-center group"
                      style={{
                        background:s.id===serverId?"rgba(229,9,20,0.18)":"rgba(255,255,255,0.03)",
                        border:s.id===serverId?"1px solid rgba(229,9,20,0.5)":"1px solid rgba(255,255,255,0.05)",
                        boxShadow:s.id===serverId?"0 0 16px rgba(229,9,20,0.25)":"none",
                      }}>
                      <span className="text-2xl leading-none">{s.flag}</span>
                      <div>
                        <span className="text-[11px] font-semibold block leading-tight"
                          style={{color:s.id===serverId?"#ff4444":"#9ca3af"}}>
                          {s.name}
                        </span>
                        {s.hot&&s.id!==serverId&&(
                          <span className="text-[9px] font-bold text-orange-400">HOT</span>
                        )}
                        {s.id===serverId&&(
                          <span className="text-[9px] font-bold" style={{color:"#ff6b6b"}}>● ACTIVE</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="px-4 py-2.5 flex items-center justify-between"
                style={{borderTop:"1px solid rgba(229,9,20,0.08)"}}>
                <span className="text-[10px] text-gray-600">{SERVERS.length} servers · click to switch</span>
                <a href={url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-300 transition-colors">
                  <ExternalLink size={9}/>Open tab
                </a>
              </div>
            </div>
          )}

          {/* ── SETTINGS PANEL ── */}
          {panel==="settings"&&(
            <div className="absolute right-0 top-[56px] z-50 rounded-2xl shadow-2xl overflow-hidden"
              style={{width:320,background:"rgba(8,8,8,0.99)",border:"1px solid rgba(229,9,20,0.25)",backdropFilter:"blur(24px)"}}>
              <div className="flex items-center justify-between px-4 py-3"
                style={{borderBottom:"1px solid rgba(229,9,20,0.12)"}}>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-lg flex items-center justify-center"
                    style={{background:"linear-gradient(135deg,#e50914,#c50812)"}}>
                    <Settings size={11} className="text-white"/>
                  </div>
                  <span className="text-sm font-bold text-white font-['Orbitron'] tracking-wider">SETTINGS</span>
                </div>
                <button onClick={()=>setPanel("none")} className="p-1 text-gray-600 hover:text-white"><X size={14}/></button>
              </div>
              <div className="p-4 space-y-5">
                {/* Language */}
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2"
                    style={{color:"#ff4444"}}>
                    <Globe size={11}/>Audio Language
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      {id:"vidsrc",   flag:"🇺🇸", label:"English (Default)"},
                      {id:"hindi",    flag:"🇮🇳", label:"Hindi"},
                      {id:"tamil",    flag:"🇮🇳", label:"Tamil"},
                      {id:"telugu",   flag:"🇮🇳", label:"Telugu"},
                      {id:"french",   flag:"🇫🇷", label:"French"},
                      {id:"spanish",  flag:"🇪🇸", label:"Spanish"},
                      {id:"german",   flag:"🇩🇪", label:"German"},
                      {id:"arabic",   flag:"🇸🇦", label:"Arabic"},
                      {id:"portuguese",flag:"🇧🇷",label:"Portuguese"},
                      {id:"russian",  flag:"🇷🇺", label:"Russian"},
                      {id:"italian",  flag:"🇮🇹", label:"Italian"},
                      {id:"japanese", flag:"🇯🇵", label:"Japanese"},
                      {id:"turkish",  flag:"🇹🇷", label:"Turkish"},
                      {id:"korean",   flag:"🇰🇷", label:"Korean"},
                      {id:"thai",     flag:"🇹🇭", label:"Thai"},
                      {id:"polish",   flag:"🇵🇱", label:"Polish"},
                    ].map(opt=>(
                      <button key={opt.id} onClick={()=>pick(opt.id)}
                        className="flex items-center gap-2 px-2.5 py-2 text-[11px] font-medium rounded-xl text-left transition-all"
                        style={{
                          background:serverId===opt.id?"rgba(229,9,20,0.18)":"rgba(255,255,255,0.04)",
                          color:serverId===opt.id?"#ff6b6b":"#6b7280",
                          border:serverId===opt.id?"1px solid rgba(229,9,20,0.4)":"1px solid rgba(255,255,255,0.06)",
                          boxShadow:serverId===opt.id?"0 0 10px rgba(229,9,20,0.15)":"none"
                        }}>
                        <span className="text-base">{opt.flag}</span>{opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Open in tab */}
                <div style={{borderTop:"1px solid rgba(229,9,20,0.1)",paddingTop:16}}>
                  <a href={url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-white w-full transition-all"
                    style={{background:"rgba(229,9,20,0.1)",border:"1px solid rgba(229,9,20,0.25)"}}>
                    <ExternalLink size={14} style={{color:"#ff4444"}}/>Open in new tab (fullscreen)
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── PLAYER AREA ── */}
      <div className="relative w-full" style={{paddingTop:"56.25%",background:"#000"}}>
        {/* Loading */}
        {loading&&!error&&(
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-5"
            style={{background:"#080808"}}>
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2" style={{borderColor:"rgba(229,9,20,0.15)"}}/>
              <div className="absolute inset-0 rounded-full border-t-2 animate-spin" style={{borderColor:"#e50914"}}/>
              <div className="absolute inset-2 rounded-full border-t-2 animate-spin"
                style={{borderColor:"#ff6b35",animationDirection:"reverse",animationDuration:"0.7s"}}/>
              <div className="absolute inset-0 flex items-center justify-center">
                <Play size={14} className="text-red-400" fill="currentColor"/>
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Zap size={12} className="text-red-500" fill="currentColor"/>
                <span className="font-['Orbitron'] text-xs tracking-widest" style={{color:"#ff4444"}}>
                  LOADING {current.name.toUpperCase()}
                </span>
              </div>
              <p className="text-gray-600 text-xs">If this takes too long, switch server</p>
            </div>
          </div>
        )}
        {/* Error */}
        {error&&(
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-5 px-8 text-center"
            style={{background:"#080808"}}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{background:"rgba(229,9,20,0.1)",border:"1px solid rgba(229,9,20,0.3)"}}>
              <AlertCircle size={28} style={{color:"#ff4444"}}/>
            </div>
            <div>
              <p className="font-['Orbitron'] text-sm tracking-widest text-white mb-1">SERVER UNAVAILABLE</p>
              <p className="text-gray-400 text-sm">{current.name} couldn't load. Try another server.</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {SERVERS.filter(s=>s.id!==serverId&&s.lang==="EN").slice(0,4).map(s=>(
                <button key={s.id} onClick={()=>pick(s.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm rounded-xl font-semibold text-white transition-all"
                  style={{background:"rgba(229,9,20,0.15)",border:"1px solid rgba(229,9,20,0.3)"}}>
                  {s.flag} {s.name}
                </button>
              ))}
            </div>
          </div>
        )}
        {/* ✅ NO sandbox attribute */}
        <iframe
          key={`${key}-${serverId}-${season}-${episode}`}
          src={url} title={title} allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write; accelerometer; gyroscope"
          onLoad={()=>setLoading(false)}
          onError={()=>{ setLoading(false); setError(true); }}
          className={`absolute inset-0 w-full h-full border-0 transition-opacity duration-300 ${loading||error?"opacity-0":"opacity-100"}`}
          referrerPolicy="no-referrer"
        />
      </div>

      {/* ── BOTTOM QUICK BAR ── */}
      <div className="px-4 py-2.5 rounded-b-2xl flex items-center justify-between gap-2"
        style={{background:"rgba(10,10,10,0.98)",borderTop:"1px solid rgba(229,9,20,0.1)"}}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[9px] font-bold uppercase tracking-widest mr-1" style={{color:"rgba(229,9,20,0.5)"}}>Quick:</span>
          {SERVERS.filter(s=>["nxshaspace","vidsrc","autoembed","vidlink","hindi","tamil","french"].includes(s.id)).map(s=>(
            <button key={s.id} onClick={()=>pick(s.id)}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all"
              style={{
                background:s.id===serverId?"linear-gradient(135deg,#e50914,#c50812)":"rgba(229,9,20,0.06)",
                color:s.id===serverId?"#fff":"#666",
                border:s.id===serverId?"1px solid rgba(229,9,20,0.6)":"1px solid rgba(229,9,20,0.1)",
                boxShadow:s.id===serverId?"0 0 10px rgba(229,9,20,0.4)":"none"
              }}>
              {s.flag} {s.name}
            </button>
          ))}
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 text-[10px] transition-colors flex-shrink-0"
          style={{color:"rgba(229,9,20,0.5)"}}>
          <ExternalLink size={10}/>Tab
        </a>
      </div>
    </div>
  );
}
