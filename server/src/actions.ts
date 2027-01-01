import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const progressResponse = z.object({
  streak: z.number(),
  state: z.string(),
});

type ProgressOut = z.infer<typeof progressResponse>;

async function loadRow(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.progress).where(eq(schema.progress.id, 1));
  return rows[0] ?? null;
}

function dayDiff(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00`).getTime();
  const db = new Date(`${b}T00:00:00`).getTime();
  return Math.round((db - da) / 86400000);
}

export const Actions = {
  getProgress: defineAction({
    description: "Returns saved learner state (completed lessons, flashcard strength) and updates the daily streak.",
    request: z.object({ today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
    response: progressResponse,
    async handler(ctx, args): Promise<ProgressOut> {
      const db = ctx.db<typeof schema>();
      const row = await loadRow(ctx);
      if (!row) {
        const [inserted] = await db
          .insert(schema.progress)
          .values({ id: 1, streak: 1, lastVisit: args.today, state: "{}" })
          .returning();
        return { streak: inserted?.streak ?? 1, state: inserted?.state ?? "{}" };
      }
      if (row.lastVisit !== args.today) {
        const gap = row.lastVisit ? dayDiff(row.lastVisit, args.today) : 99;
        const streak = gap === 1 ? row.streak + 1 : 1;
        const [updated] = await db
          .update(schema.progress)
          .set({ streak, lastVisit: args.today, updatedAt: new Date() })
          .where(eq(schema.progress.id, 1))
          .returning();
        return { streak: updated?.streak ?? streak, state: updated?.state ?? row.state };
      }
      return { streak: row.streak, state: row.state };
    },
  }),

  saveState: defineAction({
    description: "Saves the learner state JSON (completed lessons, flashcard strength, bilan and projet flags).",
    request: z.object({ state: z.string().max(200000) }),
    response: progressResponse,
    async handler(ctx, args): Promise<ProgressOut> {
      const db = ctx.db<typeof schema>();
      const row = await loadRow(ctx);
      if (!row) {
        const [inserted] = await db
          .insert(schema.progress)
          .values({ id: 1, streak: 1, lastVisit: "", state: args.state })
          .returning();
        ctx.invalidateQueries();
        return { streak: inserted?.streak ?? 1, state: inserted?.state ?? args.state };
      }
      const [updated] = await db
        .update(schema.progress)
        .set({ state: args.state, updatedAt: new Date() })
        .where(eq(schema.progress.id, 1))
        .returning();
      ctx.invalidateQueries();
      return { streak: updated?.streak ?? row.streak, state: updated?.state ?? args.state };
    },
  }),
} satisfies ActionsModule;
