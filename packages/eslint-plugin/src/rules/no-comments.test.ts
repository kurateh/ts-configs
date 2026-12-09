import { ruleTester } from "@/rule-tester"

import rule from "./no-comments"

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
  ],
})
