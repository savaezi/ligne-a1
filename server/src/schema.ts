import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// One row (id = 1) holding the learner's progress through the sample chapter.
export const progress = sqliteTable("progress", {
  id: integer("id").primaryKey(),
  step: integer("step").notNull().default(0),
  punched: text("punched").notNull().default("[]"),
  completed: integer("completed").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  lastVisit: text("last_visit").notNull().default(""),
  state: text("state").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
