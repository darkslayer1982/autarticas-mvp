"use client";
import { useEffect, useState } from "react";

export default function VoteSuccess({ pollSlug }: { pollSlug: string }) {
  const [results, setResults] = useState<{ data: any[]; total: number; updatedAt: string } | null>(null);

  const load = async () => {
    const r = await fetch(`/api/results?poll=${pollSlug}`, { cache: "no-store" });
    const j = await r.json();
    setResults(j);
  };

  useEffect(() => { load(); }, [pollSlug]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-green-50 border border-green-200 p-4">
        <p className="font-medium">Voto registado ✔</p>
        <p className="text-sm text-neutral-600">Obrigado pela tua participação.</p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Resultados</h2>
        {!results ? (
          <p className="text-sm text-neutral-500">A carregar…</p>
        ) : (
          <div className="space-y-3">
            {results.data.map((c: any) => (
              <div key={c.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>{c.name}{c.party ? ` — ${c.party}` : ""}</span>
                  <span>{c.pct.toFixed(1)}% ({c.n})</span>
                </div>
                <div className="h-2 rounded bg-neutral-200 overflow-hidden">
                  <div className="h-full bg-black" style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
            <p className="text-xs text-neutral-500">Total de votos: {results.total} · Atualizado {new Date(results.updatedAt).toLocaleString("pt-PT")}</p>
          </div>
        )}
      </section>

      <a href="/resultados" className="block w-full text-center rounded-2xl border p-3">Ver resultados completos</a>
    </div>
  );
}
