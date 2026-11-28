"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

const RETRY_KEY = "faynx-admin-claim-refresh-at";
const RETRY_COOLDOWN_MS = 60_000;

export default function AdminClaimRefresh() {
  const { user, loading } = useAuth();
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Refreshing your Firebase sign-in token...");

  const refresh = useCallback(async (automatic = false) => {
    if (!user || busyRef.current) return;
    if (automatic) {
      const lastAttempt = Number(sessionStorage.getItem(RETRY_KEY) || 0);
      if (Date.now() - lastAttempt < RETRY_COOLDOWN_MS) {
        setMessage("Your sign-in token was refreshed recently. You can try again shortly.");
        return;
      }
    }

    busyRef.current = true;
    setBusy(true);
    setMessage("Refreshing your Firebase sign-in token...");
    sessionStorage.setItem(RETRY_KEY, String(Date.now()));
    try {
      const token = await user.getIdToken(true);
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) {
        const category = response.status === 401 ? "authentication rejected" : response.status === 403 ? "access denied" : "session endpoint error";
        setMessage(`Session refresh failed: HTTP ${response.status} (${category}).`);
        return;
      }
      const result = await response.json() as { verified?: boolean; adminClaimPresent?: boolean; sessionCookieIssued?: boolean };
      if (!result.verified || !result.sessionCookieIssued) {
        setMessage(`Session refresh returned HTTP ${response.status}, but verification or cookie issuance was not confirmed.`);
        return;
      }
      if (!result.adminClaimPresent) {
        setMessage(`Session endpoint returned HTTP ${response.status}; token was verified, but its admin claim is missing. The page remains protected.`);
        return;
      }
      setMessage(`Session endpoint returned HTTP ${response.status}; verified admin claim present. Loading a fresh server request...`);
      window.location.reload();
    } catch {
      setMessage("Session refresh failed before a verified response was received.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && user) void refresh(true);
  }, [loading, refresh, user]);

  return <div className="mt-5">
    <p role="status" className="text-sm text-slate-400">{loading ? "Checking your sign-in..." : message}</p>
    {!loading && user && <button type="button" disabled={busy} onClick={() => void refresh()} className="mt-3 rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 disabled:opacity-50">Refresh secure session</button>}
  </div>;
}
