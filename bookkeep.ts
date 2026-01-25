/**
 * @example
 * ```ts
 * import { Book, Record, Entry } from "@askua/busybox/bookkeep";
 *
 * const book = new Book([
 *   Record(
 *     new Date("2026-01-01"),
 *     [{ title: "A", amount: 1000 }],
 *     [{ title: "B", amount: 1000 }],
 *   ).unwrap(),
 *   Record(
 *     new Date("2026-01-02"),
 *     [{ title: "C", amount: 200 }],
 *     [{ title: "B", amount: 200 }],
 *   ).unwrap(),
 * ]);
 *
 * const summary = book.summary().unwrap();
 * console.debug(summary);
 * ```
 */
import { err, isErr, ok, type ResultInstance } from "@askua/core/result";
import type { NonEmptyArray } from "@askua/core/utility";

export type Title = string | symbol;

export type Amount = number;

export interface Entry {
  readonly title: Title;
  readonly amount: Amount;
}

export interface Record {
  readonly date: Date;
  readonly left: NonEmptyArray<Entry>;
  readonly right: NonEmptyArray<Entry>;
}

export function Record(
  date: Date,
  left: NonEmptyArray<Entry>,
  right: NonEmptyArray<Entry>,
): ResultInstance<Record, string> {
  const record: Record = { date, left, right };
  return validateRecord(record).map(() => record);
}

function sumEntries(entries: readonly Entry[]): Amount {
  return entries.reduce((sum, entry) => sum + entry.amount, 0);
}

function validateRecord(record: Record): ResultInstance<void, string> {
  const leftSum = sumEntries(record.left);
  const rightSum = sumEntries(record.right);
  if (leftSum !== rightSum) {
    return err(
      `Record is unbalanced: left sum (${leftSum}) does not equal right sum (${rightSum}).`,
    );
  }
  return ok(void 0);
}

function summarizeRecords(
  records: readonly Record[],
): [Map<Title, Amount>, Map<Title, Amount>] {
  const leftMap = new Map<Title, Amount>();
  const rightMap = new Map<Title, Amount>();

  for (const record of records) {
    for (const entry of record.left) {
      leftMap.set(
        entry.title,
        (leftMap.get(entry.title) ?? 0) + entry.amount,
      );
    }
    for (const entry of record.right) {
      rightMap.set(
        entry.title,
        (rightMap.get(entry.title) ?? 0) + entry.amount,
      );
    }
  }

  return [leftMap, rightMap];
}

export class Book {
  constructor(
    public readonly records: readonly Record[] = [],
  ) {}

  summary(): ResultInstance<{ left: Entry[]; right: Entry[] }, string[]> {
    const errors = this.records
      .map(validateRecord)
      .filter((r) => isErr(r))
      .map((e) => e.error);
    if (errors.length > 0) {
      return err(errors);
    }

    const [left, right] = summarizeRecords(this.records);

    return ok({
      left: Array.from(left, ([title, amount]) => ({ title, amount }))
        .map(({ title, amount }) => ({
          title,
          amount: amount - (right.get(title) ?? 0),
        }))
        .filter(({ amount }) => amount > 0),
      right: Array.from(right, ([title, amount]) => ({ title, amount }))
        .map(({ title, amount }) => ({
          title,
          amount: amount - (left.get(title) ?? 0),
        }))
        .filter(({ amount }) => amount > 0),
    });
  }
}
