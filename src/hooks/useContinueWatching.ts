"use client";
import { useState, useEffect, useCallback } from "react";
import type { MediaType } from "@/types";

export interface ContinueWatchingItem {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  // For TV only
  season?: number;
  episode?: number;
  episodeName?: string;
  // Progress
  watchedAt: number; // timestamp
  progress?: number; // 0-100 percent
}

const KEY = "fx_cw";
const MAX = 20;

export function useContinueWatching() {
  const [items, setItems] = useState<ContinueWatchingItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);

  const save = useCallback((list: ContinueWatchingItem[]) => {
    setItems(list);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  }, []);

  const add = useCallback((item: Omit<ContinueWatchingItem, "watchedAt">) => {
    setItems(prev => {
      const filtered = prev.filter(i => !(i.id === item.id && i.mediaType === item.mediaType));
      const updated = [{ ...item, watchedAt: Date.now() }, ...filtered].slice(0, MAX);
      try { localStorage.setItem(KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);

  const remove = useCallback((id: number, mediaType: MediaType) => {
    setItems(prev => {
      const updated = prev.filter(i => !(i.id === id && i.mediaType === mediaType));
      try { localStorage.setItem(KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    try { localStorage.removeItem(KEY); } catch {}
  }, []);

  return { items, add, remove, clearAll };
}
