type Attempt = { id: string; status: string; verification_status: string; created_at: number };

export default function RewardHistory({ attempts }: { attempts: Attempt[] }) {
  return <details className="group"><summary className="cursor-pointer text-xs font-medium text-slate-400 hover:text-white">Reward history ({attempts.length})</summary>
    <ul className="mt-3 space-y-2">{attempts.map((attempt) => <li key={attempt.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-white/[.06] px-3 py-2 text-xs text-slate-400"><span>{new Date(attempt.created_at).toLocaleString()}</span><span className="capitalize text-slate-300">{attempt.status} · verification {attempt.verification_status}</span></li>)}
      {attempts.length === 0 && <li className="text-xs text-slate-500">No sponsored offer visits yet.</li>}</ul>
  </details>;
}
