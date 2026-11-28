"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function getInstallInstructions() {
  const userAgent = navigator.userAgent;
  const isAppleMobile =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isAppleMobile) {
    return "In Safari, tap Share, then Add to Home Screen.";
  }
  if (/Android/.test(userAgent)) {
    return "In Chrome, open the three-dot menu, then choose Install app or Add to Home screen.";
  }
  return "In Chrome or Edge, open the browser menu and choose Install FAYNX STREAMX.";
}

export default function PWAInstallButton() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [instructions, setInstructions] = useState<string | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("FAYNX STREAMX app shell registration failed:", error);
      });
    }

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setInstructions(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const download = async () => {
    if (!promptEvent) {
      setInstructions(getInstallInstructions());
      return;
    }

    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    setPromptEvent(null);
    if (choice.outcome === "accepted") setInstalled(true);
  };

  return (
    <>
      {!installed && (
        <button
          type="button"
          onClick={download}
          aria-label="Download FAYNX STREAMX"
          title="Download FAYNX STREAMX"
          className="min-w-11 min-h-11 flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-full text-sm font-bold text-white transition-all hover:-translate-y-0.5"
          style={{
            background: "linear-gradient(135deg,#e50914,#c50812)",
            boxShadow: "0 4px 18px rgba(229,9,20,0.28)",
          }}
        >
          <Download size={14} />
          <span className="hidden sm:inline">Download</span>
        </button>
      )}

      {instructions && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4"
          onClick={() => setInstructions(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-app-title"
            className="relative w-full max-w-sm rounded-2xl border border-red-500/25 bg-[#0a0a0a] p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInstructions(null)}
              aria-label="Close install instructions"
              className="absolute right-3 top-3 rounded-full p-2 text-gray-500 hover:text-white"
            >
              <X size={16} />
            </button>
            <div className="mb-4 flex items-center gap-3 pr-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600">
                <Download size={20} />
              </div>
              <h2 id="install-app-title" className="text-base font-bold text-white">
                Install FAYNX STREAMX
              </h2>
            </div>
            <p className="text-sm leading-6 text-gray-300">{instructions}</p>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              If your browser does not show an install option, update it and open this site over HTTPS.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
