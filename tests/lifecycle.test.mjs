import assert from "node:assert/strict"
import test from "node:test"

import { filterRecords } from "../lib/record-filters.ts"
import { createWorkbook } from "../lib/spreadsheet.ts"

test("filters include partial payments in unpaid records", () => {
  const records = [
    {
      title: "Loan",
      type: "debt",
      person: { name: "Ayu" },
      total_amount: 100,
      payments: [{ amount: 40 }],
    },
    {
      title: "Invoice",
      type: "receivable",
      person: { name: "Budi" },
      total_amount: 200,
      payments: [{ amount: 200 }],
    },
  ]
  assert.deepEqual(filterRecords(records, "ayu", "debt", "unpaid"), [
    records[0],
  ])
  assert.deepEqual(filterRecords(records, "", "all", "paid"), [records[1]])
  assert.deepEqual(filterRecords(records, "loan", "receivable", "all"), [])
})

test("workbook contains Unicode text, numeric cells and escaped XML", () => {
  const bytes = new Uint8Array(
    createWorkbook([
      {
        name: "Catatan",
        rows: [
          ["Nama", "Nominal"],
          ["Ayu & Budi", 2300000],
        ],
      },
    ])
  )
  const view = new DataView(bytes.buffer)
  const decoder = new TextDecoder()
  const files = new Map()
  let pos = 0
  while (view.getUint32(pos, true) === 0x04034b50) {
    const size = view.getUint32(pos + 18, true)
    const nameSize = view.getUint16(pos + 26, true)
    const extraSize = view.getUint16(pos + 28, true)
    const start = pos + 30 + nameSize + extraSize
    files.set(
      decoder.decode(bytes.slice(pos + 30, pos + 30 + nameSize)),
      decoder.decode(bytes.slice(start, start + size))
    )
    pos = start + size
  }
  assert.ok(files.has("[Content_Types].xml"))
  assert.match(files.get("xl/worksheets/sheet1.xml"), /Ayu &amp; Budi/)
  assert.match(files.get("xl/worksheets/sheet1.xml"), /<v>2300000<\/v>/)
  assert.equal(view.getUint32(pos, true), 0x02014b50)
})
