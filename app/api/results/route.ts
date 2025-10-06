export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pollSlug = searchParams.get("poll") || "camara";

  const poll = await prisma.poll.findUnique({
    where: { slug: pollSlug },
    include: { candidates: true },
  });
  if (!poll) return NextResponse.json({ error: "Sondagem inexistente" }, { status: 404 });

  const counts = await prisma.vote.groupBy({
    by: ["candidateId"],
    where: { pollId: poll.id },
    _count: { candidateId: true },
  });

  const total = counts.reduce((acc, c) => acc + c._count.candidateId, 0);

  const data = poll.candidates
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((c) => {
      const entry = counts.find((x) => x.candidateId === c.id);
      const n = entry?._count.candidateId || 0;
      const pct = total ? Math.round((n * 10000) / total) / 100 : 0;
      return { id: c.id, name: c.name, party: c.party, photo: c.photo, n, pct };
    });

  return NextResponse.json({
    poll: { slug: poll.slug, title: poll.title },
    total,
    data,
    updatedAt: new Date().toISOString(),
  });
}
