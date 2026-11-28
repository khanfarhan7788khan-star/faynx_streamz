"use client";

import { useEffect, useState } from "react";

export default function RewardCountdown({ expiresAt }: { expiresAt: number }) {
  const [, refresh] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => refresh((value) => value + 1), 30_000); return () => window.clearInterval(timer); }, []);
  const remaining = Math.max(0, expiresAt - Date.now());
  const hours = Math.floor(remaining / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  return <span>{hours}h {minutes}m remaining · expires {new Date(expiresAt).toLocaleString()}</span>;
}
