import { err, ok, type ResultInstance } from "@askua/core/result";
import { assertEquals } from "@std/assert";
import { type Entry, Record, summarize } from "./bookkeep.ts";

Deno.test(Record.name, async (t) => {
  const tests: [
    Date,
    [Entry, ...Entry[]],
    [Entry, ...Entry[]],
    ResultInstance<Record, string>,
  ][] = [
    [
      new Date("2025-01-01"),
      [
        { title: "A", amount: 5_000_000 },
      ],
      [
        { title: "B", amount: 2_000_000 },
        { title: "C", amount: 3_000_000 },
      ],
      ok({
        date: new Date("2025-01-01"),
        left: [
          { title: "A", amount: 5_000_000 },
        ],
        right: [
          { title: "B", amount: 2_000_000 },
          { title: "C", amount: 3_000_000 },
        ],
      }),
    ],
    [
      new Date("2025-01-01"),
      [
        { title: "A", amount: 5_000_000 },
      ],
      [
        { title: "B", amount: 2_000_000 },
      ],
      err(
        "Record is unbalanced: left sum (5000000) does not equal right sum (2000000).",
      ),
    ],
  ];

  for (const [date, left, right, expected] of tests) {
    await t.step(`${Record.name}(date, left, right)`, () => {
      const actual = Record(date, left, right);
      assertEquals(actual, expected);
    });
  }
});

Deno.test(summarize.name, async (t) => {
  const tests: [
    Record[],
    ResultInstance<{ left: Entry[]; right: Entry[] }, string[]>,
  ][] = [
    [
      [],
      ok({
        left: [],
        right: [],
      }),
    ],
    [
      [
        {
          date: new Date("2025-01-01"),
          left: [
            { title: "A", amount: 5_000_000 },
          ],
          right: [
            { title: "B", amount: 2_000_000 },
            { title: "C", amount: 3_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          left: [
            { title: "C", amount: 1_000_000 },
          ],
          right: [
            { title: "B", amount: 1_000_000 },
          ],
        },
      ],
      ok({
        left: [
          { title: "A", amount: 5_000_000 },
        ],
        right: [
          { title: "B", amount: 3_000_000 },
          { title: "C", amount: 2_000_000 },
        ],
      }),
    ],
    [
      [
        {
          date: new Date("2025-01-01"),
          left: [
            { title: "A", amount: 5_000_000 },
          ],
          right: [
            { title: "B", amount: 2_000_000 },
            { title: "C", amount: 3_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          left: [
            { title: "C", amount: 1_000_000 },
          ],
          right: [
            { title: "B", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-03-01"),
          left: [
            { title: "C", amount: 1_000_000 },
          ],
          right: [
            { title: "B", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-04-01"),
          left: [
            { title: "C", amount: 1_000_000 },
          ],
          right: [
            { title: "B", amount: 1_000_000 },
          ],
        },
      ],
      ok({
        left: [
          { title: "A", amount: 5_000_000 },
        ],
        right: [
          { title: "B", amount: 5_000_000 },
        ],
      }),
    ],
    [
      [
        {
          date: new Date("2025-01-01"),
          left: [
            { title: "A", amount: 5_000_000 },
          ],
          right: [
            { title: "B", amount: 2_000_000 },
            { title: "C", amount: 2_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          left: [
            { title: "C", amount: 0 },
          ],
          right: [
            { title: "B", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-03-01"),
          left: [
            { title: "C", amount: 0 },
          ],
          right: [
            { title: "B", amount: 1_000_000 },
          ],
        },
      ],
      err([
        "Record is unbalanced: left sum (5000000) does not equal right sum (4000000).",
        "Record is unbalanced: left sum (0) does not equal right sum (1000000).",
        "Record is unbalanced: left sum (0) does not equal right sum (1000000).",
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
