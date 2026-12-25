// Minimal OOXML workbook writer using uncompressed ZIP entries.
type Cell = string | number
type Sheet = { name: string; rows: Cell[][] }

function escapeXml(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function columnName(index: number): string {
  let result = ""
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    result = String.fromCharCode(65 + ((n - 1) % 26)) + result
  return result
}

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let n = index
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}
function zip(files: { name: string; content: string }[]) {
  const encoder = new TextEncoder()
  const entries = files.map((file) => ({
    name: encoder.encode(file.name),
    data: encoder.encode(file.content),
  }))
  const localSize = entries.reduce(
    (n, e) => n + 30 + e.name.length + e.data.length,
    0
  )
  const centralSize = entries.reduce((n, e) => n + 46 + e.name.length, 0)
  const buffer = new ArrayBuffer(localSize + centralSize + 22)
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  let offset = 0
  let central = localSize
  const u16 = (at: number, n: number) => view.setUint16(at, n, true)
  const u32 = (at: number, n: number) => view.setUint32(at, n, true)
  for (const entry of entries) {
    const checksum = crc32(entry.data)
    u32(offset, 0x04034b50)
    u16(offset + 4, 20)
    u16(offset + 6, 0x800)
    u32(offset + 14, checksum)
    u32(offset + 18, entry.data.length)
    u32(offset + 22, entry.data.length)
    u16(offset + 26, entry.name.length)
    bytes.set(entry.name, offset + 30)
    bytes.set(entry.data, offset + 30 + entry.name.length)
    u32(central, 0x02014b50)
    u16(central + 4, 20)
    u16(central + 6, 20)
    u16(central + 8, 0x800)
    u32(central + 16, checksum)
    u32(central + 20, entry.data.length)
    u32(central + 24, entry.data.length)
    u16(central + 28, entry.name.length)
    u32(central + 42, offset)
    bytes.set(entry.name, central + 46)
    offset += 30 + entry.name.length + entry.data.length
    central += 46 + entry.name.length
  }
  u32(central, 0x06054b50)
  u16(central + 8, entries.length)
  u16(central + 10, entries.length)
  u32(central + 12, centralSize)
  u32(central + 16, localSize)
  return buffer
}

export function createWorkbook(sheets: Sheet[]) {
  const header = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  const ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  const rel =
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  const packageRel =
    "http://schemas.openxmlformats.org/package/2006/relationships"
  const files = [
    {
      name: "[Content_Types].xml",
      content:
        header +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        sheets
          .map(
            (_, i) =>
              '<Override PartName="/xl/worksheets/sheet' +
              (i + 1) +
              '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
          )
          .join("") +
        "</Types>",
    },
    {
      name: "_rels/.rels",
      content:
        header +
        '<Relationships xmlns="' +
        packageRel +
        '"><Relationship Id="rId1" Type="' +
        rel +
        '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    },
    {
      name: "xl/workbook.xml",
      content:
        header +
        '<workbook xmlns="' +
        ns +
        '" xmlns:r="' +
        rel +
        '"><sheets>' +
        sheets
          .map(
            (sheet, i) =>
              '<sheet name="' +
              escapeXml(sheet.name.slice(0, 31)) +
              '" sheetId="' +
              (i + 1) +
              '" r:id="rId' +
              (i + 1) +
              '"/>'
          )
          .join("") +
        "</sheets></workbook>",
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      content:
        header +
        '<Relationships xmlns="' +
        packageRel +
        '">' +
        sheets
          .map(
            (_, i) =>
              '<Relationship Id="rId' +
              (i + 1) +
              '" Type="' +
              rel +
              '/worksheet" Target="worksheets/sheet' +
              (i + 1) +
              '.xml"/>'
          )
          .join("") +
        "</Relationships>",
    },
    ...sheets.map((sheet, i) => ({
      name: "xl/worksheets/sheet" + (i + 1) + ".xml",
      content:
        header +
        '<worksheet xmlns="' +
        ns +
        '"><sheetData>' +
        sheet.rows
          .map(
            (row, r) =>
              '<row r="' +
              (r + 1) +
              '">' +
              row
                .map((cell, c) => {
                  const ref = columnName(c) + (r + 1)
                  return typeof cell === "number" && Number.isFinite(cell)
                    ? '<c r="' + ref + '"><v>' + cell + "</v></c>"
                    : '<c r="' +
                        ref +
                        '" t="inlineStr"><is><t xml:space="preserve">' +
                        escapeXml(String(cell)) +
                        "</t></is></c>"
                })
                .join("") +
              "</row>"
          )
          .join("") +
        "</sheetData></worksheet>",
    })),
  ]
  return zip(files)
}
