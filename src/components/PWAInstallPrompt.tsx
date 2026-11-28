"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function PWAInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    void navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("FAYNX STREAMX app shell registration failed:", error);
    });

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setVisible(true);
    };
    const handleInstalled = () => setVisible(false);

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!visible || !promptEvent) return null;

  const install = async () => {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Install FAYNX STREAMX"
      className="fixed z-[70] right-3 bottom-[74px] md:right-5 md:bottom-5 w-[calc(100%-24px)] max-w-sm rounded-2xl p-3 shadow-2xl"
      style={{
        background: "rgba(10,10,10,.98)",
        border: "1px solid rgba(229,9,20,.28)",
      }}
    >
      <button
        type="button"
        aria-label="Close install prompt"
        onClick={() => setVisible(false)}
        className="absolute right-2 top-2 p-2 text-gray-500 hover:text-white"
      >
        <X size={15} />
      </button>
      <div className="flex items-center gap-3 pr-8">
        <div
          className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg,#e50914,#c50812)" }}
        >
          <Download size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-white">Install FAYNX STREAMX</p>
          <p className="mt-0.5 text-xs text-gray-500">Fast access from your home screen</p>
        </div>
      </div>
      <button type="button" onClick={install} className="btn-primary mt-3 w-full py-2.5">
        <Download size={15} />
        Install App
      </button>
    </div>
  );
}
