"use client";
import { useEffect, useMemo, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import CandidateCard from "@/components/CandidateCard";
import VoteSuccess from "@/components/VoteSuccess";

const POLLS = [
  { slug: "camara", title: "Câmara Municipal de Marco de Canaveses" },
  { slug: "freguesia", title: "Junta de Freguesia de Santo Isidoro e Livração" },
];

export default function Home() {
  const { data: session } = useSession();
  const [selectedPoll, setSelectedPoll] = useState(POLLS[0].slug);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deviceId = useMemo(() => {
    if (typeof window === 'undefined') return undefined as string | undefined;
    let id = localStorage.getItem('deviceId');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('deviceId', id); }
    return id as string;
  }, []);

  useEffect(() => {
    setSelectedCandidate(null);
    setCandidates([]);
    fetch(`/api/results?poll=${selectedPoll}`, { cache: "no-store" })
      .then(r => r.json())
      .then(j => setCandidates(j?.data || []))
      .catch(() => setCandidates([]));
  }, [selectedPoll]);

  const doVote = async () => {
    if (!selectedCandidate) return;
    setError(null);
    const res = await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pollSlug: selectedPoll, candidateId: selectedCandidate, deviceId }),
    });
    const j = await res.json();
    if (!res.ok) { setError(j.error || "Erro"); return; }
    setDone(true);
  };

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Sondagem (MVP)</h1>
        <p className="text-sm text-neutral-600">Autárquicas 2025 · 1 voto por utilizador</p>
      </header>

      {!session?.user ? (
        <div className="space-y-2">
          <button onClick={() => signIn("google")} className="w-full rounded-2xl border p-3">Entrar com Google</button>
          <button onClick={() => signIn("facebook")} className="w-full rounded-2xl border p-3">Entrar com Facebook</button>
          <p className="text-xs text-neutral-500">Ao entrar, aceitas a Metodologia & Privacidade.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl bg-neutral-100 p-2">
            <select value={selectedPoll} onChange={(e) => setSelectedPoll(e.target.value)} className="bg-transparent p-2">
              {POLLS.map(p => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
            <button onClick={() => signOut()} className="text-sm underline">Sair</button>
          </div>

          {!done ? (
            <section className="space-y-3">
              {candidates.length === 0 ? (
                <p className="text-sm text-neutral-500">A carregar candidatos…</p>
              ) : (
                candidates.map((c) => (
                  <CandidateCard key={c.id} id={c.id} name={c.name} party={c.party} onSelect={setSelectedCandidate} selected={selectedCandidate === c.id} />
                ))
              )}

              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button disabled={!selectedCandidate} onClick={doVote} className="w-full rounded-2xl bg-black text-white p-3 disabled:opacity-40">Confirmar voto</button>
            </section>
          ) : (
            <VoteSuccess pollSlug={selectedPoll} />
          )}
        </div>
      )}

      <footer className="pt-6 text-xs text-neutral-500">
        Amostra auto-selecionada. Resultados não representativos da população. Consulte a Metodologia.
      </footer>
    </div>
  );
}
