"use client"

import { Search } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { RecordDialog } from "@/components/records/record-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatRupiah } from "@/lib/formatters"
import type { Person } from "@/lib/repositories/people"
import type { RecordWithPerson } from "@/lib/repositories/records"

type RecordsTableProps = {
  records: RecordWithPerson[]
  people: Person[]
}

type RecordFilter = "all" | "debt" | "receivable"
type RecordStatusFilter = "all" | "unpaid" | "paid"

function formatDate(value: string | null) {
  if (!value) return "-"

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`))
}

export function RecordsTable({ records, people }: RecordsTableProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<RecordFilter>("all")
  const [statusFilter, setStatusFilter] = useState<RecordStatusFilter>("all")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return records.filter((record) => {
      const matchesFilter = filter === "all" || record.type === filter

      const matchesSearch =
        !keyword ||
        record.title.toLowerCase().includes(keyword) ||
        record.person?.name.toLowerCase().includes(keyword)

      const totalPaid = record.payments.reduce(
        (total, payment) => total + Number(payment.amount),
        0
      )

      const isPaid = totalPaid >= Number(record.total_amount)

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "paid" && isPaid) ||
        (statusFilter === "unpaid" && !isPaid)

      return matchesFilter && matchesSearch && matchesStatus
    })
  }, [records, search, filter, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  function resetPage(action: () => void) {
    action()
    setPage(1)
  }

  const filters: {
    value: RecordFilter
    label: string
  }[] = [
    { value: "all", label: "Semua" },
    { value: "debt", label: "Utang" },
    { value: "receivable", label: "Piutang" },
  ]

  const statusFilters: {
    value: RecordStatusFilter
    label: string
  }[] = [
    { value: "all", label: "Semua Status" },
    { value: "unpaid", label: "Belum Lunas" },
    { value: "paid", label: "Lunas" },
  ]

  return (
    <main className="space-y-6 p-6">
      <div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Daftar Catatan
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola seluruh catatan utang dan piutang.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              placeholder="Cari judul atau nama pihak..."
              value={search}
              onChange={(event) =>
                resetPage(() => setSearch(event.target.value))
              }
              className="pl-9"
            />
          </div>

          <Button onClick={() => setDialogOpen(true)}>Tambah Catatan</Button>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground mr-1 text-sm">Jenis:</span>

            {filters.map((item) => (
              <Button
                key={item.value}
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => resetPage(() => setFilter(item.value))}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground mr-1 text-sm">Status:</span>

            {statusFilters.map((item) => (
              <Button
                key={item.value}
                variant={statusFilter === item.value ? "default" : "outline"}
                onClick={() => resetPage(() => setStatusFilter(item.value))}
              >
                {item.label}
              </Button>
            ))}

            <span className="text-muted-foreground ml-auto text-sm">
              {filteredRecords.length} catatan
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pihak</TableHead>
              <TableHead>Judul</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progres Pembayaran</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Jatuh Tempo</TableHead>
              <TableHead className="text-right">Nominal</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredRecords.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-muted-foreground h-24 text-center"
                >
                  {records.length === 0
                    ? "Belum ada catatan utang atau piutang."
                    : "Catatan yang dicari tidak ditemukan."}
                </TableCell>
              </TableRow>
            ) : (
              paginatedRecords.map((record) => {
                const totalPaid = record.payments.reduce(
                  (total, payment) => total + Number(payment.amount),
                  0
                )

                const isPaid = totalPaid >= Number(record.total_amount)
                const totalAmount = Number(record.total_amount)
                const percentage =
                  totalAmount > 0
                    ? Math.min(100, (totalPaid / totalAmount) * 100)
                    : 0
                return (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {record.person?.name ?? "Pihak tidak ditemukan"}
                    </TableCell>

                    <TableCell>
                      <Link
                        href={`/records/${record.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {record.title}
                      </Link>
                    </TableCell>

                    <TableCell>
                      <Badge
                        className={
                          record.type === "debt" ? "bg-red-500" : "bg-green-500"
                        }
                      >
                        {record.type === "debt" ? "Utang" : "Piutang"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge className={isPaid ? "bg-green-500" : "bg-red-500"}>
                        {isPaid ? "Lunas" : "Belum Lunas"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="w-40 space-y-1.5">
                        <div
                          className="bg-muted h-2 overflow-hidden rounded-full"
                          role="progressbar"
                          aria-label={`Progres pembayaran ${record.title}`}
                          aria-valuenow={percentage}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className={`h-full rounded-full ${isPaid ? "bg-green-500" : "bg-primary"}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <p className="text-muted-foreground text-xs tabular-nums">
                          {formatRupiah(totalPaid)} /{" "}
                          {formatRupiah(totalAmount)}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>{formatDate(record.transaction_date)}</TableCell>

                    <TableCell>{formatDate(record.due_date)}</TableCell>

                    <TableCell className="text-right font-medium tabular-nums">
                      {formatRupiah(Number(record.total_amount))}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Baris per halaman</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className="h-8 w-20 justify-between px-3 font-normal"
              >
                {pageSize}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-20">
              <DropdownMenuRadioGroup
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value))
                  setPage(1)
                }}
              >
                {[10, 20, 50, 100].map((size) => (
                  <DropdownMenuRadioItem key={size} value={String(size)}>
                    {size}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="text-muted-foreground">
            {filteredRecords.length === 0
              ? "0"
              : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredRecords.length)}`}{" "}
            dari {filteredRecords.length}
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Sebelumnya
          </Button>
          <span className="text-muted-foreground text-sm">
            Halaman {currentPage} dari {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            Berikutnya
          </Button>
        </div>
      </div>
      <RecordDialog
        people={people}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </main>
  )
}
