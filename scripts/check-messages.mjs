import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

import { createTranslator } from "next-intl"

const locales = ["id", "en"]
let reference

for (const locale of locales) {
  const messages = JSON.parse(
    await readFile(
      new URL(`../messages/${locale}.json`, import.meta.url),
      "utf8"
    )
  )
  const keys = Object.entries(messages)
    .flatMap(([section, entries]) =>
      Object.keys(entries).map((key) => `${section}.${key}`)
    )
    .sort()

  if (reference)
    assert.deepEqual(keys, reference, `Catalog keys differ for ${locale}`)
  else reference = keys

  const translate = createTranslator({
    locale,
    messages,
    onError(error) {
      throw error
    },
  })

  for (const key of keys) {
    translate(key, {
      amount: "Rp 1.000",
      paid: "Rp 500",
      total: 10,
      count: 2,
      found: 2,
      page: 1,
      range: "1–10",
      title: "Example",
      records: 2,
      payments: 3,
    })
  }
}

console.log("Locale catalogs match and all messages format successfully.")
