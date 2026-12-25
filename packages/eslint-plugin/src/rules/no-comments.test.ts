import { ruleTester } from "@/rule-tester"

import rule from "./no-comments"

const DIRECTIVE_ALLOW = [
  "(?:\\*\\s*)*@effect-diagnostics(?:-next-line)?(?![\\w-])",
  "prettier-ignore(?:-(?:start|end))?(?![\\w-])",
  "(?:\\*[^\\S\\r\\n]*)*@ts-(?:expect-error|ignore)(?![\\w-])",
  "(?:\\*\\s*)*@vitest-environment(?![\\w-])",
]

const ALLOWED_DIRECTIVES = [
  "/** @effect-diagnostics unstableApiUsage:off */",
  "/**\n * @effect-diagnostics unstableApiUsage:off\n */",
  "/** @effect-diagnostics-next-line unstableApiUsage:off */",
  "/**\n * @effect-diagnostics-next-line unstableApiUsage:off\n */",
  "/** @vitest-environment node */",
  "/**\n * @vitest-environment node\n */",
  "// prettier-ignore",
  "// prettier-ignore-start",
  "// prettier-ignore-end",
  "/* prettier-ignore-start */",
  "/* prettier-ignore-end */",
  "/** @ts-expect-error */",
  "/** @ts-ignore */",
]

const FORBIDDEN_WITH_DIRECTIVE_ALLOW = [
  "/** A JSDoc comment */",
  "/**\n * A JSDoc comment\n */",
  "/* @vite-ignore */",
  "/* v8 ignore next 3 */",
  "/* @__PURE__ */",
  "/**\n * Some prose\n * @effect-diagnostics unstableApiUsage:off\n */",
  "/**\n * Some prose\n * @effect-diagnostics-next-line unstableApiUsage:off\n */",
  "/**\n * Some prose\n * @vitest-environment node\n */",
  "/**\n * @ts-expect-error\n */",
  "// prettier-ignored prose",
  "// vitest-environment prose",
  "/** @effect-diagnosticsfoo */",
  "// @ts-ignored",
]

// @ts-ignore
ruleTester.run("no-comments", rule, {
  valid: [
    {
      code: "/* eslint-disable */",
      linterOptions: { reportUnusedDisableDirectives: "off" },
    },
    {
      code: "/* eslint-enable no-undef */",
      linterOptions: { reportUnusedDisableDirectives: "off" },
    },
    {
      code: "// eslint-disable-next-line no-unused-vars",
      linterOptions: { reportUnusedDisableDirectives: "off" },
    },
    {
      code: "/* global myVar */",
    },
    {
      code: "// oxlint-disable-next-line no-unused-vars",
    },
    {
      code: "/* oxlint-disable */",
    },
    {
      code: "// TODO: fix this",
      options: [{ allow: ["TODO"] }],
    },
    {
      code: "// eslint-disable-next-line no-unused-vars",
      linterOptions: { reportUnusedDisableDirectives: "off" },
      options: [{ allow: ["TODO"] }],
    },
    {
      code: "// oxlint-disable-next-line no-unused-vars",
      options: [{ allow: ["TODO"] }],
    },
    {
      code: "/* global myVar */",
      options: [{ allow: ["TODO"] }],
    },
    {
      code: "// FIXME: broken",
      options: [{ allow: ["TODO", "FIXME"] }],
    },
    ...ALLOWED_DIRECTIVES.map((code) => ({
      code,
      options: [{ allow: DIRECTIVE_ALLOW }],
    })),
  ],
  invalid: [
    {
      code: "// a comment\nconst x = 1;",
      errors: [{ messageId: "noComments" }],
    },
    {
      code: "/* block comment */\nconst x = 1;",
      errors: [{ messageId: "noComments" }],
    },
    {
      code: "// a comment",
      options: [{ allow: ["TODO"] }],
      errors: [{ messageId: "noComments" }],
    },
    {
      code: "/** A JSDoc comment */\nconst x = 1;",
      errors: [{ messageId: "noComments" }],
    },
    ...FORBIDDEN_WITH_DIRECTIVE_ALLOW.map((code) => ({
      code,
      options: [{ allow: DIRECTIVE_ALLOW }],
      errors: [{ messageId: "noComments" }],
    })),
  ],
})
