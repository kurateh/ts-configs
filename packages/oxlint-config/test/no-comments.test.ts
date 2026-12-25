import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

const OXLINT_BIN = fileURLToPath(
  new URL("../node_modules/.bin/oxlint", import.meta.url),
)
const CONFIG_PATH = fileURLToPath(
  new URL("./no-comments.config.ts", import.meta.url),
)

const DISABLE = "// oxlint-disable-next-line @kurateh/no-comments -- reason"
const CODE = "export const value = 1"
const OXLINT_TIMEOUT_MS = 25_000

interface TestCase {
  name: string
  lines: string[]
  reportedLines: number[]
}

const CASES: TestCase[] = [
  {
    name: "reports a line comment",
    lines: ["// comment", CODE],
    reportedLines: [1],
  },
  {
    name: "reports a multi-line block comment",
    lines: ["/*", "  comment", "*/", CODE],
    reportedLines: [1],
  },
  {
    name: "reports a multi-line JSDoc comment",
    lines: ["/**", " * comment", " */", CODE],
    reportedLines: [1],
  },
  {
    name: "suppresses a line comment",
    lines: [DISABLE, "// comment", CODE],
    reportedLines: [],
  },
  {
    name: "suppresses a multi-line block comment",
    lines: [DISABLE, "/*", "  comment", "*/", CODE],
    reportedLines: [],
  },
  {
    name: "suppresses a multi-line JSDoc comment",
    lines: [DISABLE, "/**", " * comment", " */", CODE],
    reportedLines: [],
  },
  {
    name: "suppresses only the first of consecutive line comments",
    lines: [DISABLE, "// first", "// second", CODE],
    reportedLines: [3],
  },
  {
    name: "does not suppress when the directive targets another rule",
    lines: [
      "// oxlint-disable-next-line no-console -- reason",
      "// comment",
      CODE,
    ],
    reportedLines: [2],
  },
]

interface OxlintOutput {
  diagnostics: {
    code: string
    filename: string
    labels: { span: { line: number } }[]
  }[]
  number_of_files: number
}

const fileNameOf = (index: number) => `case-${index}.ts`

const runOxlint = (cwd: string): OxlintOutput => {
  const { NODE_PATH: _nodePath, ...env } = process.env
  const { error, stderr, stdout } = spawnSync(
    OXLINT_BIN,
    ["-c", CONFIG_PATH, "--format", "json", "."],
    { cwd, encoding: "utf-8", env, timeout: OXLINT_TIMEOUT_MS },
  )
  if (error) throw error
  try {
    return JSON.parse(stdout) as OxlintOutput
  } catch (cause) {
    throw new Error(`oxlint did not print JSON:\n${stdout}\n${stderr}`, {
      cause,
    })
  }
}

describe("@kurateh/no-comments in oxlint", () => {
  let directory: string
  let output: OxlintOutput

  beforeAll(() => {
    directory = mkdtempSync(path.join(tmpdir(), "oxlint-no-comments-"))
    CASES.forEach(({ lines }, index) => {
      writeFileSync(
        path.join(directory, fileNameOf(index)),
        `${lines.join("\n")}\n`,
      )
    })
    output = runOxlint(directory)
  }, 30_000)

  afterAll(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  it("lints every case", () => {
    expect(output.number_of_files).toBe(CASES.length)
  })

  it.each(CASES.map((testCase, index) => ({ ...testCase, index })))(
    "$name",
    ({ index, reportedLines }) => {
      const diagnostics = output.diagnostics.filter(
        ({ filename }) => filename === fileNameOf(index),
      )

      expect(
        diagnostics.map(({ code, labels }) => [code, labels[0]?.span.line]),
      ).toEqual(reportedLines.map((line) => ["@kurateh(no-comments)", line]))
    },
  )
})
