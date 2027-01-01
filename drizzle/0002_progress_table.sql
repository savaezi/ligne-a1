DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE progress (
  id INTEGER PRIMARY KEY,
  step INTEGER NOT NULL DEFAULT 0,
  punched TEXT NOT NULL DEFAULT '[]',
  completed INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  last_visit TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
