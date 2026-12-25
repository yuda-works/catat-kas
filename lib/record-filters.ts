import type { RecordWithPerson } from "@/lib/repositories/records"

export type RecordFilter = "all" | "debt" | "receivable"
export type RecordStatusFilter = "all" | "unpaid" | "paid"

export function filterRecords(
  records: RecordWithPerson[],
  search: string,
  type: RecordFilter,
  status: RecordStatusFilter
) {
  const keyword = search.trim().toLowerCase()
  return records.filter((record) => {
    const paid = record.payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    )
    const isPaid = paid >= Number(record.total_amount)
    return (
      (type === "all" || record.type === type) &&
      (!keyword ||
        record.title.toLowerCase().includes(keyword) ||
        record.person?.name.toLowerCase().includes(keyword)) &&
      (status === "all" || (status === "paid" ? isPaid : !isPaid))
    )
  })
}
