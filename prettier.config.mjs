/**
 * Formatting options mirror the formatting rules in eslint.config.mjs.
 * ESLint remains authoritative; Prettier applies the same choices when asked
 * to format files directly.
 */
const prettierConfig = {
  semi: false,
  singleQuote: false,
  trailingComma: "es5",
  bracketSpacing: true,
  endOfLine: "lf",
  plugins: ["prettier-plugin-tailwindcss"],
}

export default prettierConfig
