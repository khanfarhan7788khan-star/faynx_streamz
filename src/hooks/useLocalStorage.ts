"use client";
import { useState, useEffect, useCallback } from "react";
import type { WatchlistItem, MediaType } from "@/types";

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  useEffect(() => {
    try { const s = localStorage.getItem("sv_watchlist"); if (s) setWatchlist(JSON.parse(s)); } catch {}
  }, []);
  const save = (items: WatchlistItem[]) => {
    setWatchlist(items);
    try { localStorage.setItem("sv_watchlist", JSON.stringify(items)); } catch {}
  };
  const add = useCallback((item: Omit<WatchlistItem, "addedAt">) => {
    setWatchlist(prev => {
      if (prev.find(w => w.id === item.id && w.mediaType === item.mediaType)) return prev;
      const updated = [...prev, { ...item, addedAt: Date.now() }];
      try { localStorage.setItem("sv_watchlist", JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);
  const remove = useCallback((id: number, mediaType: MediaType) => {
    setWatchlist(prev => {
      const updated = prev.filter(w => !(w.id === id && w.mediaType === mediaType));
      try { localStorage.setItem("sv_watchlist", JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);
  const isInWatchlist = useCallback((id: number, mediaType: MediaType) =>
    watchlist.some(w => w.id === id && w.mediaType === mediaType), [watchlist]);
  const toggle = useCallback((item: Omit<WatchlistItem, "addedAt">) => {
    if (isInWatchlist(item.id, item.mediaType)) remove(item.id, item.mediaType);
    else add(item);
  }, [isInWatchlist, add, remove]);
  return { watchlist, add, remove, toggle, isInWatchlist };
}

export function useSearchHistory() {
  const [history, setHistory] = useState<string[]>([]);
  useEffect(() => {
    try { const s = localStorage.getItem("sv_search"); if (s) setHistory(JSON.parse(s)); } catch {}
  }, []);
  const add = useCallback((query: string) => {
    const t = query.trim(); if (!t) return;
    setHistory(prev => {
      const updated = [t, ...prev.filter(h => h !== t)].slice(0, 8);
      try { localStorage.setItem("sv_search", JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);
  const clear = useCallback(() => {
    setHistory([]);
    try { localStorage.removeItem("sv_search"); } catch {}
  }, []);
  return { history, add, clear };
}
