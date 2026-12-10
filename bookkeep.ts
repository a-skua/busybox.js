/**
 * @module
 *
 * @example
 * ```ts
 * import { summarize, Record } from "@askua/busybox/bookkeep";
 *
 * const summary = summarize([
 *   Record(
 *     new Date("2026-01-01"),
 *     {
 *       debit: [{ title: "A", amount: 1000 }],
 *       credit: [{ title: "B", amount: 1000 }],
 *     },
 *   ).unwrap(),
 *   Record(
 *     new Date("2026-01-02"),
 *     {
 *       debit: [{ title: "C", amount: 200 }],
 *       credit: [{ title: "B", amount: 200 }],
 *     }
 *   ).unwrap(),
 * ]);
 *
 * console.debug(summary);
 * ```
 */
import { err, isErr, ok, type ResultInstance } from "@askua/core/result";
import type { NonEmptyArray } from "@askua/core/utility";

export type Title = string | symbol;

export type Amount = number;

export interface Entry<T extends Title, A extends Amount> {
  readonly title: T;
  readonly amount: A;
}

export interface Record<T extends Title, A extends Amount> {
  readonly date: Date;
  readonly debit: NonEmptyArray<Entry<T, A>>;
  readonly credit: NonEmptyArray<Entry<T, A>>;
}

/**
 * Creates a {@link Record}. The debit sum must equal the credit sum.
 *
 * @example Balanced
 * ```ts
 * import { Record } from "@askua/busybox/bookkeep";
 * import { ok } from "@askua/core/result";
 * import { assertEquals } from "@std/assert";
 *
 * const date = new Date("2025-01-01");
 *
 * assertEquals(
 *   Record<string, number>(date, {
 *     debit: [{ title: "A", amount: 5_000_000 }],
 *     credit: [
 *       { title: "B", amount: 2_000_000 },
 *       { title: "C", amount: 3_000_000 },
 *     ],
 *   }),
 *   ok({
 *     date,
 *     debit: [{ title: "A", amount: 5_000_000 }],
 *     credit: [
 *       { title: "B", amount: 2_000_000 },
 *       { title: "C", amount: 3_000_000 },
 *     ],
 *   }),
 * );
 * ```
 *
 * @example Unbalanced
 * ```ts
 * import { Record } from "@askua/busybox/bookkeep";
 * import { err } from "@askua/core/result";
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(
 *   Record<string, number>(new Date("2025-01-01"), {
 *     debit: [{ title: "A", amount: 5_000_000 }],
 *     credit: [{ title: "B", amount: 2_000_000 }],
 *   }),
 *   err("Record is unbalanced: debit sum (5000000) != credit sum (2000000)"),
 * );
 * ```
 */
export function Record<T extends Title, A extends Amount>(
  date: Date,
  { debit, credit }: {
    debit: NonEmptyArray<Entry<T, A>>;
    credit: NonEmptyArray<Entry<T, A>>;
  },
): ResultInstance<Record<T, A>, string> {
  const record: Record<T, A> = { date, debit, credit };
  return validateRecord(record).map(() => record);
}

function sumEntries<T extends Title, A extends Amount>(
  entries: readonly Entry<T, A>[],
): Amount {
  return entries.reduce((sum, entry) => sum + entry.amount, 0);
}

function validateRecord<T extends Title, A extends Amount>(
  { debit, credit }: Record<T, A>,
): ResultInstance<void, string> {
  const debitSum = sumEntries(debit);
  const creditSum = sumEntries(credit);
  if (debitSum !== creditSum) {
    return err(
      `Record is unbalanced: debit sum (${debitSum}) != credit sum (${creditSum})`,
    );
  }
  return ok(void 0);
}

function summarizeRecords<T extends Title, A extends Amount>(
  records: readonly Record<T, A>[],
): { debit: Map<T, A>; credit: Map<T, A> } {
  const debit = new Map<T, A>();
  const credit = new Map<T, A>();

  for (const record of records) {
    for (const { title, amount } of record.debit) {
      debit.set(
        title,
        ((debit.get(title) ?? 0) + amount) as A,
      );
    }
    for (const { title, amount } of record.credit) {
      credit.set(
        title,
        ((credit.get(title) ?? 0) + amount) as A,
      );
    }
  }

  return { debit, credit };
}

/**
 * Sums up the records by title and offsets debit against credit. Titles whose
 * balance is zero are omitted.
 *
 * @example No records
 * ```ts
 * import { summarize } from "@askua/busybox/bookkeep";
 * import { ok } from "@askua/core/result";
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(summarize([]), ok({ debit: [], credit: [] }));
 * ```
 *
 * @example Offset debit against credit
 * ```ts
 * import { summarize } from "@askua/busybox/bookkeep";
 * import { ok } from "@askua/core/result";
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(
 *   summarize<string, number>([
 *     {
 *       date: new Date("2025-01-01"),
 *       debit: [{ title: "A", amount: 5_000_000 }],
 *       credit: [
 *         { title: "B", amount: 2_000_000 },
 *         { title: "C", amount: 3_000_000 },
 *       ],
 *     },
 *     {
 *       date: new Date("2025-02-01"),
 *       debit: [{ title: "C", amount: 1_000_000 }],
 *       credit: [{ title: "B", amount: 1_000_000 }],
 *     },
 *   ]),
 *   ok({
 *     debit: [{ title: "A", amount: 5_000_000 }],
 *     credit: [
 *       { title: "B", amount: 3_000_000 },
 *       { title: "C", amount: 2_000_000 },
 *     ],
 *   }),
 * );
 * ```
 *
 * @example Omit titles whose balance is zero
 * ```ts
 * import { summarize } from "@askua/busybox/bookkeep";
 * import { ok } from "@askua/core/result";
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(
 *   summarize<string, number>([
 *     {
 *       date: new Date("2025-01-01"),
 *       debit: [{ title: "A", amount: 5_000_000 }],
 *       credit: [
 *         { title: "B", amount: 2_000_000 },
 *         { title: "C", amount: 3_000_000 },
 *       ],
 *     },
 *     {
 *       date: new Date("2025-02-01"),
 *       debit: [{ title: "C", amount: 1_000_000 }],
 *       credit: [{ title: "B", amount: 1_000_000 }],
 *     },
 *     {
 *       date: new Date("2025-03-01"),
 *       debit: [{ title: "C", amount: 1_000_000 }],
 *       credit: [{ title: "B", amount: 1_000_000 }],
 *     },
 *     {
 *       date: new Date("2025-04-01"),
 *       debit: [{ title: "C", amount: 1_000_000 }],
 *       credit: [{ title: "B", amount: 1_000_000 }],
 *     },
 *   ]),
 *   ok({
 *     debit: [{ title: "A", amount: 5_000_000 }],
 *     credit: [{ title: "B", amount: 5_000_000 }],
 *   }),
 * );
 * ```
 *
 * @example Report every unbalanced record
 * ```ts
 * import { summarize } from "@askua/busybox/bookkeep";
 * import { err } from "@askua/core/result";
 * import { assertEquals } from "@std/assert";
 *
 * assertEquals(
 *   summarize<string, number>([
 *     {
 *       date: new Date("2025-01-01"),
 *       debit: [{ title: "A", amount: 5_000_000 }],
 *       credit: [
 *         { title: "B", amount: 2_000_000 },
 *         { title: "C", amount: 2_000_000 },
 *       ],
 *     },
 *     {
 *       date: new Date("2025-02-01"),
 *       debit: [{ title: "C", amount: 0 }],
 *       credit: [{ title: "B", amount: 1_000_000 }],
 *     },
 *     {
 *       date: new Date("2025-03-01"),
 *       debit: [{ title: "C", amount: 0 }],
 *       credit: [{ title: "B", amount: 1_000_000 }],
 *     },
 *   ]),
 *   err([
 *     "Record is unbalanced: debit sum (5000000) != credit sum (4000000)",
 *     "Record is unbalanced: debit sum (0) != credit sum (1000000)",
 *     "Record is unbalanced: debit sum (0) != credit sum (1000000)",
 *   ]),
 * );
 * ```
 */
export function summarize<T extends Title, A extends Amount>(
  records: readonly Record<T, A>[],
): ResultInstance<{ debit: Entry<T, A>[]; credit: Entry<T, A>[] }, string[]> {
  const errors = records
    .map(validateRecord)
    .filter((r) => isErr(r))
    .map((e) => e.error);
  if (errors.length > 0) {
    return err(errors);
  }

  const { debit, credit } = summarizeRecords<T, A>(records);

  return ok({
    debit: Array.from(debit, ([title, amount]) => ({ title, amount }))
      .map(({ title, amount }) => ({
        title,
        amount: (amount - (credit.get(title) ?? 0)) as A,
      }))
      .filter(({ amount }) => amount > 0),
    credit: Array.from(credit, ([title, amount]) => ({ title, amount }))
      .map(({ title, amount }) => ({
        title,
        amount: (amount - (debit.get(title) ?? 0)) as A,
      }))
      .filter(({ amount }) => amount > 0),
  });
}
