"use client";
import { createContext,useContext,useState,useEffect,useCallback,type ReactNode } from "react";
import { doc } from "firebase/firestore";
import { auth,db,onAuthStateChanged,onSnapshot,addToWatchlist,removeFromWatchlist,getWatchlist,type User } from "@/lib/firebase";
import type { WatchlistItem,MediaType } from "@/types";

interface Ctx { user:User|null;loading:boolean;watchlist:WatchlistItem[];toggleWatchlist:(item:Omit<WatchlistItem,"addedAt">)=>Promise<void>;isInWatchlist:(id:number,mt:MediaType)=>boolean; }
const Ctx=createContext<Ctx>({user:null,loading:true,watchlist:[],toggleWatchlist:async()=>{},isInWatchlist:()=>false});

export function AuthProvider({children}:{children:ReactNode}) {
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(true);
  const [watchlist,setWL]=useState<WatchlistItem[]>([]);

  useEffect(()=>{
    let unsubFS:()=>void;
    const unsubAuth=onAuthStateChanged(auth,async u=>{
      setUser(u); setLoading(false);
      if(unsubFS) unsubFS();
      if(u){ try{setWL(await getWatchlist(u.uid));}catch{} try{unsubFS=onSnapshot(doc(db,"users",u.uid),snap=>{if(snap.exists())setWL(snap.data().watchlist||[]);},()=>{});}catch{} }
      else setWL([]);
    });
    return()=>{unsubAuth();if(unsubFS)unsubFS();};
  },[]);

  const toggleWatchlist=useCallback(async(item:Omit<WatchlistItem,"addedAt">)=>{
    if(!user)return;
    const has=watchlist.some(w=>w.id===item.id&&w.mediaType===item.mediaType);
    try{if(has)await removeFromWatchlist(user.uid,item.id,item.mediaType);else await addToWatchlist(user.uid,item);}catch{}
  },[user,watchlist]);

  const isInWatchlist=useCallback((id:number,mt:MediaType)=>watchlist.some(w=>w.id===id&&w.mediaType===mt),[watchlist]);
  return <Ctx.Provider value={{user,loading,watchlist,toggleWatchlist,isInWatchlist}}>{children}</Ctx.Provider>;
}
export const useAuth=()=>useContext(Ctx);
