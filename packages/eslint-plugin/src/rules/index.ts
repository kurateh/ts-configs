import { type Rule } from "eslint"

import importPath from "./import-path"
import noComments from "./no-comments"

export default {
  "import-path": importPath,
  "no-comments": noComments,
} as unknown as Record<string, Rule.RuleModule>
