import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const systemTypes = [
  { name: "Snippet", icon: "<>", color: "#3b82f6" },
  { name: "Prompt", icon: "🤖", color: "#a855f7" },
  { name: "Note", icon: "📝", color: "#facc15" },
  { name: "Command", icon: "⌨️", color: "#10b981" },
  { name: "File", icon: "📁", color: "#f97316" },
  { name: "Image", icon: "🖼️", color: "#ec4899" },
  { name: "URL", icon: "🔗", color: "#06b6d4" },
];

async function main() {
  for (const t of systemTypes) {
    await prisma.itemType.upsert({
      where: { name_userId: { name: t.name, userId: null as unknown as string } },
      update: {},
      create: { ...t, isSystem: true },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
