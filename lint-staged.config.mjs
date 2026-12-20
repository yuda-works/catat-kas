const codeFiles = "**/*.{js,jsx,ts,tsx,mjs,cjs}"
const formatFiles = "**/*.{json,jsonc,css,md,yaml,yml}"

const lintStagedConfig = {
  [codeFiles]: ["eslint --fix", "prettier --write"],
  [formatFiles]: "prettier --write",
}

export default lintStagedConfig
