// Type constraints only. Test behavior with JSDoc examples in bookkeep.ts.
import type { ResultInstance } from "@askua/core/result";
import { type Entry, Record, summarize } from "./bookkeep.ts";

const date = new Date("2025-01-01");
const a = { title: "A", amount: 1 } as const;
const b = { title: "B", amount: 1 } as const;

Deno.test("Record: debit and credit must not be empty", () => {
  // @ts-expect-error: debit is empty
  Record(date, { debit: [], credit: [b] });
  // @ts-expect-error: credit is empty
  Record(date, { debit: [a], credit: [] });
});

Deno.test("Record: title must be in the given union", () => {
  Record<"A" | "B", number>(date, { debit: [a], credit: [b] });
  // @ts-expect-error: "B" is not in the union
  Record<"A", number>(date, { debit: [a], credit: [b] });
});

Deno.test("summarize: keeps the type of title", () => {
  const records: Record<"A" | "B", number>[] = [];
  const summary = summarize(records);

  summary satisfies ResultInstance<
    { debit: Entry<"A" | "B", number>[]; credit: Entry<"A" | "B", number>[] },
    string[]
  >;
  // @ts-expect-error: "B" is missing
  summary satisfies ResultInstance<
    { debit: Entry<"A", number>[]; credit: Entry<"A", number>[] },
    string[]
  >;
});
