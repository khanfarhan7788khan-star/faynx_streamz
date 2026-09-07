"use client";
import { useState, useCallback } from "react";
import { Server, RefreshCw, CheckCircle, XCircle, Clock, ExternalLink, Zap, Globe, AlertTriangle } from "lucide-react";

const SERVERS = [
  { id:"nxshaspace", name:"NXSha Pro",    url:"https://web.nxsha.app",             embed:(id:number)=>`https://web.nxsha.app/embed/movie/${id}?color=%23750000`, flag:"🇺🇸", priority:1, recommended:true },
  { id:"vidsrc",     name:"VidSrc",       url:"https://vidsrc.to",                 embed:(id:number)=>`https://vidsrc.to/embed/movie/${id}`,                   flag:"🇺🇸", priority:2, recommended:true },
  { id:"autoembed",  name:"AutoEmbed",    url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}`,                  flag:"🇺🇸", priority:3, recommended:true },
  { id:"vidsrc2",    name:"VidSrc 2",     url:"https://vidsrc.me",                 embed:(id:number)=>`https://vidsrc.me/embed/movie?tmdb=${id}`,               flag:"🇺🇸", priority:4, recommended:false },
  { id:"vidsrcxyz",  name:"VidSrc XYZ",   url:"https://vidsrc.xyz",                embed:(id:number)=>`https://vidsrc.xyz/embed/movie/${id}`,                   flag:"🇺🇸", priority:5, recommended:false },
  { id:"vidlink",    name:"VidLink",      url:"https://vidlink.pro",               embed:(id:number)=>`https://vidlink.pro/movie/${id}`,                        flag:"🇺🇸", priority:6, recommended:false },
  { id:"embedsu",    name:"EmbedSu",      url:"https://embed.su",                  embed:(id:number)=>`https://embed.su/embed/movie/${id}`,                     flag:"🇺🇸", priority:7, recommended:false },
  { id:"2embed",     name:"2Embed",       url:"https://www.2embed.cc",             embed:(id:number)=>`https://www.2embed.cc/embed/${id}`,                      flag:"🇦🇺", priority:8, recommended:false },
  { id:"smashystream",name:"Smashy",      url:"https://player.smashy.stream",      embed:(id:number)=>`https://player.smashy.stream/movie/${id}`,               flag:"🇺🇸", priority:9, recommended:false },
  { id:"moviesapi",  name:"MoviesAPI",    url:"https://moviesapi.club",            embed:(id:number)=>`https://moviesapi.club/movie/${id}`,                     flag:"🇺🇸", priority:10, recommended:false },
  { id:"multiembed", name:"MultiEmbed",   url:"https://multiembed.mov",            embed:(id:number)=>`https://multiembed.mov/?video_id=550&tmdb=1`,            flag:"🇺🇸", priority:11, recommended:false },
  { id:"nxsha",      name:"NXSha Alt",    url:"https://web.nxsha.app",             embed:(id:number)=>`https://web.nxsha.app/watch/movie/${id}`,                flag:"🇺🇸", priority:12, recommended:false },
  // Language servers
  { id:"hindi",      name:"Hindi Dub",    url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=hi`,        flag:"🇮🇳", priority:13, recommended:false },
  { id:"tamil",      name:"Tamil Dub",    url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=ta`,        flag:"🇮🇳", priority:14, recommended:false },
  { id:"telugu",     name:"Telugu Dub",   url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=te`,        flag:"🇮🇳", priority:15, recommended:false },
  { id:"french",     name:"French Dub",   url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=fr`,        flag:"🇫🇷", priority:16, recommended:false },
  { id:"spanish",    name:"Spanish Dub",  url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=es`,        flag:"🇪🇸", priority:17, recommended:false },
  { id:"german",     name:"German Dub",   url:"https://autoembed.co",              embed:(id:number)=>`https://autoembed.co/movie/tmdb/${id}?dubLang=de`,        flag:"🇩🇪", priority:18, recommended:false },
];

type Status = "idle"|"checking"|"online"|"offline"|"timeout";
interface ServerStatus { id:string; status:Status; latency:number|null; checkedAt:Date|null; }

export default function ServersPage() {
  const [statuses, setStatuses] = useState<Record<string,ServerStatus>>(
    Object.fromEntries(SERVERS.map(s=>[s.id,{id:s.id,status:"idle",latency:null,checkedAt:null}]))
  );
  const [checking, setChecking] = useState(false);
  const [previewId, setPreviewId] = useState<string|null>(null);
  const TEST_TMDB = 550; // Fight Club

  const checkServer = useCallback(async (server: typeof SERVERS[0]) => {
    setStatuses(prev=>({...prev,[server.id]:{...prev[server.id],status:"checking"}}));
    const start = Date.now();
    try {
      const ctrl = new AbortController();
      const timeout = setTimeout(()=>ctrl.abort(), 8000);
      await fetch(server.url, { method:"HEAD", signal:ctrl.signal, mode:"no-cors" });
      clearTimeout(timeout);
      const latency = Date.now()-start;
      setStatuses(prev=>({...prev,[server.id]:{id:server.id,status:"online",latency,checkedAt:new Date()}}));
    } catch(e:any) {
      const isTimeout = e.name==="AbortError" || Date.now()-start >= 7900;
      setStatuses(prev=>({...prev,[server.id]:{id:server.id,status:isTimeout?"timeout":"offline",latency:null,checkedAt:new Date()}}));
    }
  }, []);

  const checkAll = async () => {
    setChecking(true);
    await Promise.all(SERVERS.map(s=>checkServer(s)));
    setChecking(false);
  };

  const getStatusColor = (s:Status) => ({idle:"#6b7280",checking:"#f59e0b",online:"#22c55e",offline:"#e50914",timeout:"#f97316"}[s]);
  const getStatusIcon  = (s:Status) => ({
    idle:     <Clock size={14} className="text-gray-600"/>,
    checking: <RefreshCw size={14} className="text-yellow-400 animate-spin"/>,
    online:   <CheckCircle size={14} className="text-green-400"/>,
    offline:  <XCircle size={14} className="text-red-400"/>,
    timeout:  <AlertTriangle size={14} className="text-orange-400"/>,
  }[s]);

  const online  = Object.values(statuses).filter(s=>s.status==="online").length;
  const offline = Object.values(statuses).filter(s=>s.status==="offline"||s.status==="timeout").length;
  const checked = Object.values(statuses).filter(s=>s.status!=="idle"&&s.status!=="checking").length;
  const avgLatency = Object.values(statuses).filter(s=>s.latency).reduce((a,s)=>a+(s.latency||0),0) /
    Math.max(Object.values(statuses).filter(s=>s.latency).length, 1);

  return (
    <div className="p-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="font-['Orbitron'] font-bold text-2xl text-white tracking-wider">SERVERS</h1>
          <p className="text-gray-500 text-sm mt-0.5">{SERVERS.length} configured servers</p>
        </div>
        <button onClick={checkAll} disabled={checking}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
          style={{ background:"linear-gradient(135deg,#e50914,#c50812)", boxShadow:"0 0 20px rgba(229,9,20,0.35)", opacity:checking?0.7:1 }}>
          <RefreshCw size={14} className={checking?"animate-spin":""}/>
          {checking?"Checking All…":"Check All Servers"}
        </button>
      </div>

      {/* Status bar */}
      {checked > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label:"Online",      val:online,   color:"#22c55e" },
            { label:"Offline",     val:offline,  color:"#e50914" },
            { label:"Checked",     val:checked,  color:"#06b6d4" },
            { label:"Avg Latency", val:`${Math.round(avgLatency)}ms`, color:"#f59e0b" },
          ].map(s=>(
            <div key={s.label} className="rounded-2xl p-4 text-center"
              style={{ background:"rgba(14,14,14,0.9)", border:`1px solid ${s.color}20` }}>
              <div className="font-['Orbitron'] text-xl font-bold mb-1" style={{ color:s.color }}>{s.val}</div>
              <div className="text-xs text-gray-600 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Server grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {SERVERS.map(server=>{
          const st = statuses[server.id];
          const color = getStatusColor(st.status);
          return (
            <div key={server.id} className="rounded-2xl p-5 transition-all"
              style={{ background:"rgba(14,14,14,0.9)", border:`1px solid ${st.status==="online"?"rgba(34,197,94,0.2)":st.status==="offline"||st.status==="timeout"?"rgba(229,9,20,0.2)":"rgba(229,9,20,0.08)"}` }}>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{server.flag}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{server.name}</span>
                      {server.recommended && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background:"rgba(229,9,20,0.15)", color:"#ff4444", border:"1px solid rgba(229,9,20,0.25)" }}>
                          ⭐ TOP
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-600">Priority #{server.priority}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {getStatusIcon(st.status)}
                  <span className="text-xs font-bold capitalize" style={{ color }}>
                    {st.status==="idle"?"—":st.status}
                  </span>
                </div>
              </div>

              {/* URL */}
              <a href={server.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[11px] text-gray-600 hover:text-gray-300 transition-colors mb-4 truncate">
                <Globe size={10}/>{server.url}<ExternalLink size={9} className="flex-shrink-0"/>
              </a>

              {/* Latency bar */}
              {st.latency && (
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-gray-600">Latency</span>
                    <span style={{ color: st.latency<500?"#22c55e":st.latency<1500?"#f59e0b":"#e50914" }}>
                      {st.latency}ms {st.latency<500?"⚡":st.latency<1500?"⚠":"🐢"}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full w-full" style={{ background:"rgba(255,255,255,0.06)" }}>
                    <div className="h-1.5 rounded-full transition-all"
                      style={{ width:`${Math.min((st.latency/3000)*100,100)}%`, background:st.latency<500?"#22c55e":st.latency<1500?"#f59e0b":"#e50914" }}/>
                  </div>
                </div>
              )}

              {st.checkedAt && (
                <p className="text-[10px] text-gray-700 mb-3">Checked at {st.checkedAt.toLocaleTimeString()}</p>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button onClick={()=>checkServer(server)} disabled={st.status==="checking"}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{ background:"rgba(229,9,20,0.08)", color:"#ff4444", border:"1px solid rgba(229,9,20,0.15)" }}>
                  {st.status==="checking"?"Checking…":"Check"}
                </button>
                <button onClick={()=>setPreviewId(previewId===server.id?null:server.id)}
                  className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{ background:previewId===server.id?"rgba(229,9,20,0.2)":"rgba(255,255,255,0.04)", color:previewId===server.id?"#ff6b6b":"#9ca3af", border:`1px solid ${previewId===server.id?"rgba(229,9,20,0.3)":"rgba(255,255,255,0.07)"}` }}>
                  {previewId===server.id?"Hide":"Preview"}
                </button>
              </div>

              {/* Embed preview */}
              {previewId===server.id && (
                <div className="mt-3 rounded-xl overflow-hidden" style={{ aspectRatio:"16/9", background:"#000" }}>
                  <iframe
                    src={server.embed(TEST_TMDB)}
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write"
                    allowFullScreen
                    referrerPolicy="no-referrer"/>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Server health summary table */}
      {checked > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ background:"rgba(14,14,14,0.9)", border:"1px solid rgba(229,9,20,0.1)" }}>
          <div className="px-5 py-3.5 font-bold text-white flex items-center gap-2"
            style={{ borderBottom:"1px solid rgba(229,9,20,0.08)" }}>
            <Zap size={14} style={{ color:"#e50914" }}/>Health Summary
          </div>
          <div className="divide-y" style={{ borderColor:"rgba(229,9,20,0.06)" }}>
            {SERVERS.map(s=>{
              const st = statuses[s.id];
              if(st.status==="idle") return null;
              const color = getStatusColor(st.status);
              return (
                <div key={s.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span>{s.flag}</span>
                    <span className="text-sm text-white font-medium">{s.name}</span>
                    {s.recommended && <span className="text-[9px] text-red-400">⭐ TOP</span>}
                  </div>
                  <div className="flex items-center gap-4">
                    {st.latency && <span className="text-xs" style={{ color: st.latency<500?"#22c55e":st.latency<1500?"#f59e0b":"#e50914" }}>{st.latency}ms</span>}
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(st.status)}
                      <span className="text-xs font-bold capitalize" style={{ color }}>{st.status}</span>
                    </div>
                  </div>
                </div>
              );
            }).filter(Boolean)}
          </div>
        </div>
      )}
    </div>
  );
}
