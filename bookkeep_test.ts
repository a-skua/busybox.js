import { err, ok, type ResultInstance } from "@askua/core/result";
import { assertEquals } from "@std/assert";
import {
  type Amount,
  type Entry,
  Record,
  summarize,
  type Title,
} from "./bookkeep.ts";

Deno.test(Record.name, async (t) => {
  const tests: [
    Date,
    {
      debit: [Entry<Title, Amount>, ...Entry<Title, Amount>[]];
      credit: [Entry<Title, Amount>, ...Entry<Title, Amount>[]];
    },
    ResultInstance<Record<Title, Amount>, string>,
  ][] = [
    [
      new Date("2025-01-01"),
      {
        debit: [
          { title: "A", amount: 5_000_000 },
        ],
        credit: [
          { title: "B", amount: 2_000_000 },
          { title: "C", amount: 3_000_000 },
        ],
      },
      ok({
        date: new Date("2025-01-01"),
        debit: [
          { title: "A", amount: 5_000_000 },
        ],
        credit: [
          { title: "B", amount: 2_000_000 },
          { title: "C", amount: 3_000_000 },
        ],
      }),
    ],
    [
      new Date("2025-01-01"),
      {
        debit: [
          { title: "A", amount: 5_000_000 },
        ],
        credit: [
          { title: "B", amount: 2_000_000 },
        ],
      },
      err(
        "Record is unbalanced: debit sum (5000000) != credit sum (2000000)",
      ),
    ],
  ];

  for (const [date, record, expected] of tests) {
    await t.step(`${Record.name}(date, left, right)`, () => {
      const actual = Record(date, record);
      assertEquals(actual, expected);
    });
  }
});

Deno.test(summarize.name, async (t) => {
  const tests: [
    Record<Title, Amount>[],
    ResultInstance<
      { debit: Entry<Title, Amount>[]; credit: Entry<Title, Amount>[] },
      string[]
    >,
  ][] = [
    [
      [],
      ok({
        debit: [],
        credit: [],
      }),
    ],
    [
      [
        {
          date: new Date("2025-01-01"),
          debit: [
            { title: "A", amount: 5_000_000 },
          ],
          credit: [
            { title: "B", amount: 2_000_000 },
            { title: "C", amount: 3_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          debit: [
            { title: "C", amount: 1_000_000 },
          ],
          credit: [
            { title: "B", amount: 1_000_000 },
          ],
        },
      ],
      ok({
        debit: [
          { title: "A", amount: 5_000_000 },
        ],
        credit: [
          { title: "B", amount: 3_000_000 },
          { title: "C", amount: 2_000_000 },
        ],
      }),
    ],
    [
      [
        {
          date: new Date("2025-01-01"),
          debit: [
            { title: "A", amount: 5_000_000 },
          ],
          credit: [
            { title: "B", amount: 2_000_000 },
            { title: "C", amount: 3_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          debit: [
            { title: "C", amount: 1_000_000 },
          ],
          credit: [
            { title: "B", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-03-01"),
          debit: [
            { title: "C", amount: 1_000_000 },
          ],
          credit: [
            { title: "B", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-04-01"),
          debit: [
            { title: "C", amount: 1_000_000 },
          ],
          credit: [
            { title: "B", amount: 1_000_000 },
          ],
        },
      ],
      ok({
        debit: [
          { title: "A", amount: 5_000_000 },
        ],
        credit: [
          { title: "B", amount: 5_000_000 },
        ],
      }),
    ],
    [
      [
        {
          date: new Date("2025-01-01"),
          debit: [
            { title: "A", amount: 5_000_000 },
          ],
          credit: [
            { title: "B", amount: 2_000_000 },
            { title: "C", amount: 2_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          debit: [
            { title: "C", amount: 0 },
          ],
          credit: [
            { title: "B", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-03-01"),
          debit: [
            { title: "C", amount: 0 },
          ],
          credit: [
            { title: "B", amount: 1_000_000 },
          ],
        },
      ],
      err([
        "Record is unbalanced: debit sum (5000000) != credit sum (4000000)",
        "Record is unbalanced: debit sum (0) != credit sum (1000000)",
        "Record is unbalanced: debit sum (0) != credit sum (1000000)",
      ]),
    ],
  ];

  for (const [records, expected] of tests) {
    await t.step(`${summarize.name}([len=${records.length}])`, () => {
      const actual = summarize(records);
      assertEquals(actual, expected);
    });
  }
});
