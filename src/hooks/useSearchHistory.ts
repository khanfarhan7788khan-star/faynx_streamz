"use client";
import { useState,useEffect,useCallback } from "react";
export function useSearchHistory() {
  const [history,setHistory]=useState<string[]>([]);
  useEffect(()=>{try{const s=localStorage.getItem("fx_sh");if(s)setHistory(JSON.parse(s));}catch{};},[]);
  const add=useCallback((q:string)=>{const t=q.trim();if(!t)return;setHistory(prev=>{const u=[t,...prev.filter(h=>h!==t)].slice(0,10);try{localStorage.setItem("fx_sh",JSON.stringify(u));}catch{}return u;});},[]);
  const clear=useCallback(()=>{setHistory([]);try{localStorage.removeItem("fx_sh");}catch{};},[]);
  return{history,add,clear};
}
