import { err, ok, type ResultInstance } from "@askua/core/result";
import { assertEquals } from "@std/assert";
import { Book, type Entry, Record } from "./bookkeep.ts";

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
        { title: "土地", amount: 5_000_000 },
      ],
      [
        { title: "現金", amount: 2_000_000 },
        { title: "未払金", amount: 3_000_000 },
      ],
      ok({
        date: new Date("2025-01-01"),
        left: [
          { title: "土地", amount: 5_000_000 },
        ],
        right: [
          { title: "現金", amount: 2_000_000 },
          { title: "未払金", amount: 3_000_000 },
        ],
      }),
    ],
    [
      new Date("2025-01-01"),
      [
        { title: "土地", amount: 5_000_000 },
      ],
      [
        { title: "現金", amount: 2_000_000 },
      ],
      err(
        "Record is unbalanced: left sum (5000000) does not equal right sum (2000000).",
      ),
    ],
  ];

  for (const [date, left, right, expected] of tests) {
    await t.step("value to Record", () => {
      const actual = Record(date, left, right);
      assertEquals(actual, expected);
    });
  }
});

Deno.test(Book.name, async (t) => {
  const tests: [
    Book,
    ResultInstance<{ left: Entry[]; right: Entry[] }, string[]>,
  ][] = [
    [
      new Book([]),
      ok({
        left: [],
        right: [],
      }),
    ],
    [
      new Book([
        {
          date: new Date("2025-01-01"),
          left: [
            { title: "土地", amount: 5_000_000 },
          ],
          right: [
            { title: "現金", amount: 2_000_000 },
            { title: "未払金", amount: 3_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          left: [
            { title: "未払金", amount: 1_000_000 },
          ],
          right: [
            { title: "現金", amount: 1_000_000 },
          ],
        },
      ]),
      ok({
        left: [
          { title: "土地", amount: 5_000_000 },
        ],
        right: [
          { title: "現金", amount: 3_000_000 },
          { title: "未払金", amount: 2_000_000 },
        ],
      }),
    ],
    [
      new Book([
        {
          date: new Date("2025-01-01"),
          left: [
            { title: "土地", amount: 5_000_000 },
          ],
          right: [
            { title: "現金", amount: 2_000_000 },
            { title: "未払金", amount: 3_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          left: [
            { title: "未払金", amount: 1_000_000 },
          ],
          right: [
            { title: "現金", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-03-01"),
          left: [
            { title: "未払金", amount: 1_000_000 },
          ],
          right: [
            { title: "現金", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-04-01"),
          left: [
            { title: "未払金", amount: 1_000_000 },
          ],
          right: [
            { title: "現金", amount: 1_000_000 },
          ],
        },
      ]),
      ok({
        left: [
          { title: "土地", amount: 5_000_000 },
        ],
        right: [
          { title: "現金", amount: 5_000_000 },
        ],
      }),
    ],
    [
      new Book([
        {
          date: new Date("2025-01-01"),
          left: [
            { title: "土地", amount: 5_000_000 },
          ],
          right: [
            { title: "現金", amount: 2_000_000 },
            { title: "未払金", amount: 2_000_000 },
          ],
        },
        {
          date: new Date("2025-02-01"),
          left: [
            { title: "未払金", amount: 0 },
          ],
          right: [
            { title: "現金", amount: 1_000_000 },
          ],
        },
        {
          date: new Date("2025-03-01"),
          left: [
            { title: "未払金", amount: 0 },
          ],
          right: [
            { title: "現金", amount: 1_000_000 },
          ],
        },
      ]),
      err([
        "Record is unbalanced: left sum (5000000) does not equal right sum (4000000).",
        "Record is unbalanced: left sum (0) does not equal right sum (1000000).",
        "Record is unbalanced: left sum (0) does not equal right sum (1000000).",
      ]),
    ],
  ];

  for (const [book, expected] of tests) {
    await t.step(`Book with ${book} records`, () => {
      const actual = book.summary();
      assertEquals(actual, expected);
    });
  }
});
