
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

import type { User } from "@/lib/firebase";
import { usePathname } from "next/navigation";
import { shouldSuppressAds } from "@/lib/ad-access";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  entitlementLoading: boolean;
  adsFree: boolean;
  refreshEntitlement: () => Promise<{ active: boolean; expiresAt: number | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  entitlementLoading: true,
  adsFree: false,
  refreshEntitlement: async () => ({ active: false, expiresAt: null }),
});

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [entitlementLoading, setEntitlementLoading] = useState(true);
  const [adsFree, setAdsFree] = useState(false);

  const refreshEntitlement = useCallback(async () => {
    if (!user) {
      setAdsFree(false);
      setEntitlementLoading(false);
      return { active: false, expiresAt: null };
    }
    setEntitlementLoading(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/redeem", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (!response.ok) throw new Error("Entitlement status is unavailable.");
      const entitlement = await response.json() as { active: boolean; expiresAt: number | null };
      setAdsFree(entitlement.active);
      setEntitlementLoading(false);
      return entitlement;
    } catch (error) {
      // Keep ads suppressed until the server can confirm the entitlement state.
      throw error;
    }
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let entitlementTimer: ReturnType<typeof setTimeout> | undefined;

    async function initializeAuth() {
      try {
        // Load Firebase only in the browser after hydration.
        const firebase = await import("@/lib/firebase");

        if (cancelled) return;

        const stopListening = await firebase.subscribeToAuthState((currentUser) => {
            if (cancelled) return;
            setUser(currentUser);
            setLoading(false);
            setAdsFree(false);
            setEntitlementLoading(!!currentUser);
            if (entitlementTimer) clearTimeout(entitlementTimer);
            if (!currentUser) { setEntitlementLoading(false); return; }
            void currentUser.getIdToken().then(async (token) => {
              await fetch("/api/session", { method: "POST", headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
              const response = await fetch("/api/redeem", { headers: { Authorization: `Bearer ${token}`, "Cache-Control": "no-store" }, cache: "no-store" });
              if (!response.ok) throw new Error("Entitlement check unavailable");
              return response.json() as Promise<{ active: boolean; expiresAt: number | null }>;
            }).then((entitlement) => {
              if (cancelled) return;
              setAdsFree(entitlement.active);
              setEntitlementLoading(false);
              if (entitlement.active && entitlement.expiresAt) {
                const checkExpiry = () => {
                  const remaining = entitlement.expiresAt! - Date.now();
                  if (remaining <= 0) setAdsFree(false);
                  else entitlementTimer = setTimeout(checkExpiry, Math.min(remaining, 2_147_000_000));
                };
                checkExpiry();
              }
            }).catch(() => { if (!cancelled) { setAdsFree(false); setEntitlementLoading(true); } });
          });
        if (cancelled) {
          stopListening();
          return;
        }
        unsubscribe = stopListening;
      } catch (error) {
        console.error("Firebase authentication initialization failed:", error);

        if (!cancelled) {
          setUser(null);
          setLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      cancelled = true;
      unsubscribe?.();
      if (entitlementTimer) clearTimeout(entitlementTimer);
    };
  }, []);

  useEffect(() => {
    if (adsFree) {
      if (document.querySelector("script[data-faynx-ad]")) window.location.reload();
      return;
    }
    if (loading || shouldSuppressAds(adsFree, entitlementLoading) || pathname?.startsWith("/admin") || pathname?.startsWith("/redeem")) return;
    const scripts = [
      "https://cq.baistervowers.com/sfx9AzNyIqI6e/158291",
      "https://n6wxm.com/vignette.min.js",
    ];
    for (const src of scripts) {
      if (document.querySelector(`script[data-faynx-ad="${src}"]`)) continue;
      const script = document.createElement("script");
      script.dataset.faynxAd = src;
      script.dataset.cfasync = "false";
      script.async = true;
      script.src = src;
      if (src.includes("n6wxm.com")) script.dataset.zone = "12046912";
      document.body.appendChild(script);
    }
  }, [loading, entitlementLoading, adsFree, pathname]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    void navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        const worker = registration.active ?? registration.waiting ?? registration.installing;
        if (!worker) continue;

        const scriptUrl = new URL(worker.scriptURL);
        if (scriptUrl.origin === window.location.origin && scriptUrl.pathname === "/sw.js") {
          void registration.update().catch((error) => {
            console.error("Legacy ad service worker update failed:", error);
          });
        }
      }
    }).catch((error) => {
      console.error("Legacy ad service worker lookup failed:", error);
    });
  }, []);

  useEffect(() => {
    if (!user || pathname?.startsWith("/admin") || pathname?.startsWith("/redeem")) return;
    let cancelled = false;
    const check = async () => {
      try {
        const token = await user.getIdToken();
        const response = await fetch("/api/redeem", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        if (!response.ok) return;
        const entitlement = await response.json() as { active: boolean };
        if (!cancelled) {
          setAdsFree(entitlement.active);
          setEntitlementLoading(false);
        }
      } catch { /* Preserve the last verified state; the expiry timer still turns access off. */ }
    };
    const interval = setInterval(() => void check(), 5 * 60_000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [user, pathname]);

  return (
    <AuthContext.Provider value={{ user, loading, entitlementLoading, adsFree, refreshEntitlement }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
