import { defineConfig } from "oxlint"

import { ts } from "../index.ts"

export default defineConfig({
  extends: [ts],
  options: { typeAware: false, typeCheck: false },
  rules: { "@kurateh/no-comments": 2 },
})
