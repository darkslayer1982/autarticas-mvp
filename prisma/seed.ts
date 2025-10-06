import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const camara = await prisma.poll.upsert({
    where: { slug: "camara" },
    update: { title: "Câmara Municipal de Marco de Canaveses" },
    create: { slug: "camara", title: "Câmara Municipal de Marco de Canaveses" },
  });
  const freg = await prisma.poll.upsert({
    where: { slug: "freguesia" },
    update: { title: "Junta de Freguesia de Santo Isidoro e Livração" },
    create: { slug: "freguesia", title: "Junta de Freguesia de Santo Isidoro e Livração" },
  });

  await prisma.candidate.deleteMany({ where: { pollId: { in: [camara.id, freg.id] } } });

  await prisma.candidate.createMany({
    data: [
      { pollId: camara.id, name: "PS", party: "PS", order: 1 },
      { pollId: camara.id, name: "PSD/CDS — Marco em Primeiro", party: "PSD/CDS", order: 2 },
      { pollId: camara.id, name: "CHEGA", party: "CHEGA", order: 3 },
      { pollId: camara.id, name: "CDU", party: "CDU", order: 4 },
      { pollId: freg.id, name: "PS", party: "PS", order: 1 },
      { pollId: freg.id, name: "PSD/CDS", party: "PSD/CDS", order: 2 },
      { pollId: freg.id, name: "CHEGA", party: "CHEGA", order: 3 },
      { pollId: freg.id, name: "CDU", party: "CDU", order: 4 }
    ],
  });
}

main().finally(() => prisma.$disconnect());
