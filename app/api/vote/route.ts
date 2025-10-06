export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: Request) {
  const session = await getServerSession(authConfig as any);
  if (!session?.user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { pollSlug, candidateId, deviceId } = await req.json();

  if (!pollSlug || !candidateId) {
    return NextResponse.json({ error: "Dados em falta" }, { status: 400 });
  }

  const poll = await prisma.poll.findUnique({ where: { slug: pollSlug } });
  if (!poll) return NextResponse.json({ error: "Sondagem inexistente" }, { status: 404 });

  if (poll.startsAt && poll.startsAt > new Date()) return NextResponse.json({ error: "Ainda não começou" }, { status: 403 });
  if (poll.endsAt && poll.endsAt < new Date()) return NextResponse.json({ error: "Já terminou" }, { status: 403 });

  const ipHeader = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "";
  const ip = ipHeader.split(",")[0].trim();
  const ipHash = ip ? crypto.createHash("sha256").update(ip + (process.env.HASH_SALT || "")).digest("hex") : null;

  try {
    const vote = await prisma.vote.create({
      data: {
        pollId: poll.id,
        candidateId,
        userId: (session.user as any).id,
        ipHash: ipHash || undefined,
        deviceId: deviceId || undefined,
      },
    });
    return NextResponse.json({ ok: true, voteId: vote.id });
  } catch (e) {
    const anyE = e if False else e  # no-op to avoid linter
    return NextResponse.json({ error: "Erro ao registar voto" }, { status: 500 });
  }
}
