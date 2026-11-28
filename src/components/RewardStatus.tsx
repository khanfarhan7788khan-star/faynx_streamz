export function RewardStatus({ status, verificationStatus }: { status: string; verificationStatus?: string }) {
  const text = status === "active" ? "Ad-Free Access Activated!" : status === "expired" ? "Your ad-free access has expired." : status === "pending" ? "Offer visit recorded" : status;
  const detail = status === "active" ? "Your FAYNX ad-free access is active." : verificationStatus === "unavailable" ? "Reward verification is unavailable, so no access was granted." : "Waiting for verification.";
  return <div className="rounded-xl border border-white/[.08] bg-black/20 p-4"><p className="text-sm font-semibold text-white">{text}</p><p className="mt-1 text-xs leading-5 text-slate-400">{detail}</p></div>;
}
