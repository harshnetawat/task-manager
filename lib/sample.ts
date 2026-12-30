import { db } from "./db";
export async function sample(ownerId: string) {
  const titles = [
    "Outline the portfolio case study",
    "Review the mobile navigation",
    "Write API permission tests",
    "Sketch checkout flow",
    "Check keyboard shortcuts",
    "Set up a staging database",
  ];
  await db.$transaction([
    db.task.deleteMany({ where: { ownerId } }),
    db.task.createMany({
      data: titles.map((title, i) => ({
        ownerId,
        title,
        due: new Date(Date.now() + i * 86400000).toISOString().slice(0, 10),
        status: [
          "In progress",
          "To do",
          "In progress",
          "To do",
          "To do",
          "Done",
        ][i],
      })),
    }),
  ]);
}
