import { createRule } from "@/utils"

const DEFAULT_ALLOW = ["eslint", "oxlint", "global"]

type Options = [
  {
    allow?: string[]
  },
]

type MessageIds = "noComments"

export default createRule<Options, MessageIds>({
  meta: {
    type: "problem",
    docs: {
      description:
        "Comments are not allowed in this project as they can cause unnecessary noise or leak into production code. Check configuration to see the exceptions from this rule.",
    },
    messages: {
      noComments: "Comments are forbidden",
    },
    schema: [
      {
        type: "object",
        properties: {
          allow: {
            type: "array",
            items: { type: "string" },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],
  },
  defaultOptions: [{}],
  create: (context, [options]) => {
    const allow = [...DEFAULT_ALLOW, ...(options.allow ?? [])]
    const re = new RegExp(`^\\s?(${allow.join("|")})`)

    return {
      Program: () => {
        const comments = context.sourceCode.getAllComments()
        for (const comment of comments) {
          if (!re.test(comment.value)) {
            context.report({
              loc: comment.loc,
              messageId: "noComments",
            })
          }
        }
      },
    }
  },
})
