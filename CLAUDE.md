# README

This repository is created with Deno.

## Testing

Write tests with [@askua/testscript](https://jsr.io/@askua/testscript) first: it
runs the code blocks in JSDoc, so the tests are also the documentation.

1. When adding or changing a public API, start with its JSDoc examples in the
   source file. Cover the error and edge cases there too, not only the basic
   usage.
   - `ts` block: import what you need and check the result with `assertEquals`
     from `@std/assert`. Without an assertion, it only checks that the code
     compiles and does not throw.
   - `test` block: one `(arguments): expected` per line, for an exported
     function. Only the exports of the same module are in scope, so use a `ts`
     block if the expected value needs an import (e.g. `ok` / `err` from
     `@askua/core/result`).
2. Add a `*_test.ts` only for what testscript cannot test or what does not
   belong in the docs, such as type constraints (`@ts-expect-error`) and
   functions that are not exported. Do not repeat the JSDoc examples there.

Run both before opening a pull request:

```sh
deno task tests:report # JSDoc examples with testscript, writes test.html
deno task tests        # *_test.ts and JSDoc examples (deno test --doc)
```

- Open `test.html` (gitignored) and check the examples you changed.
- testscript 0.1.0 does not run examples on interface members, and
  `deno test --doc` does not run `test` blocks, so neither task replaces the
  other.
- Put `@module` in the JSDoc at the top of a file. testscript silently skips its
  examples otherwise.
- Add new public modules to the file list of `tests:report` in `deno.json`.
- Do not run `tests:report` in parallel with other tasks: it writes temporary
  `.testscript-*` files next to the sources.

The `Test` workflow runs the same tasks on pull requests and uploads `test.html`
as an artifact, linked from a comment on the pull request (not for forks) and
from the summary of the workflow run.
