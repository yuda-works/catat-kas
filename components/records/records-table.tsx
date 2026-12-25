"use client"

import { Search } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useMemo, useState } from "react"

import { ExportDialog } from "@/components/records/export-dialog"
import { RecordActions } from "@/components/records/record-actions"
import { RecordDialog } from "@/components/records/record-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Link } from "@/i18n/navigation"
import { formatRupiah } from "@/lib/formatters"
import {
  filterRecords,
  type RecordFilter,
  type RecordStatusFilter,
} from "@/lib/record-filters"
import type { Person } from "@/lib/repositories/people"
import type { RecordWithPerson } from "@/lib/repositories/records"

type RecordsTableProps = {
  records: RecordWithPerson[]
  people: Person[]
}

function formatDate(value: string | null, locale: string) {
  if (!value) return "-"

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`))
}

export function RecordsTable({ records, people }: RecordsTableProps) {
  const locale = useLocale()

  const t = useTranslations("ui")

  const [dialogOpen, setDialogOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<RecordFilter>("all")
  const [statusFilter, setStatusFilter] = useState<RecordStatusFilter>("all")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const filteredRecords = useMemo(
    () => filterRecords(records, search, filter, statusFilter),
    [records, search, filter, statusFilter]
  )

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
    { value: "all", label: t("semua") },
    { value: "debt", label: t("utang") },
    { value: "receivable", label: t("piutang") },
  ]

  const statusFilters: {
    value: RecordStatusFilter
    label: string
  }[] = [
    { value: "all", label: t("semuaStatus") },
    { value: "unpaid", label: t("belumLunas") },
    { value: "paid", label: t("lunas") },
  ]

  return (
    <main className="mx-auto w-full max-w-7xl min-w-0 space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {t("catatan")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t("kelolaSeluruhCatatanUtangDanPiutang")}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              placeholder={t("cariJudulAtauNamaPihak")}
              value={search}
              onChange={(event) =>
                resetPage(() => setSearch(event.target.value))
              }
              className="pl-9"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
            <Button variant="outline" onClick={() => setExportOpen(true)}>
              {t("exportSpreadsheet")}
            </Button>
            <Button onClick={() => setDialogOpen(true)}>
              {t("tambahCatatan")}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground mr-1 text-sm">
              {t("jenis2")}
            </span>

            {filters.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => resetPage(() => setFilter(item.value))}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground mr-1 text-sm">
              {t("status")}
            </span>

            {statusFilters.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={statusFilter === item.value ? "default" : "outline"}
                onClick={() => resetPage(() => setStatusFilter(item.value))}
              >
                {item.label}
              </Button>
            ))}

            <span className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
              {t("recordCount", { count: filteredRecords.length })}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 md:hidden">
        {filteredRecords.length === 0 ? (
          <Card size="sm">
            <CardContent className="text-muted-foreground py-2 text-center text-sm">
              {records.length === 0
                ? t("belumAdaCatatanUtangAtauPiutang")
                : t("catatanYangDicariTidakDitemukan")}
            </CardContent>
          </Card>
        ) : (
          paginatedRecords.map((record) => {
            const totalPaid = record.payments.reduce(
              (total, payment) => total + Number(payment.amount),
              0
            )
            const totalAmount = Number(record.total_amount)
            const isPaid = totalPaid >= totalAmount
            const percentage =
              totalAmount > 0
                ? Math.min(100, (totalPaid / totalAmount) * 100)
                : 0

            return (
              <Card key={record.id} size="sm">
                <CardHeader>
                  <CardTitle className="min-w-0">
                    <Link
                      href={{
                        pathname: "/records/[id]",
                        params: { id: record.id },
                      }}
                      className="block truncate font-semibold underline-offset-4 hover:underline"
                    >
                      {record.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="truncate text-xs">
                    {record.person?.name ?? t("pihakTidakDitemukan")}
                  </CardDescription>
                  <CardAction>
                    <RecordActions
                      record={record}
                      people={people}
                      paid={totalPaid}
                    />
                  </CardAction>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        className={
                          record.type === "debt" ? "bg-red-500" : "bg-green-500"
                        }
                      >
                        {record.type === "debt" ? t("utang") : t("piutang")}
                      </Badge>
                      <Badge className={isPaid ? "bg-green-500" : "bg-red-500"}>
                        {isPaid ? t("lunas") : t("belumLunas")}
                      </Badge>
                    </div>
                    <span className="text-base font-semibold tabular-nums">
                      {formatRupiah(totalAmount, locale)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div
                      className="bg-muted h-2 overflow-hidden rounded-full"
                      role="progressbar"
                      aria-label={t("progresUntuk", { title: record.title })}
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
                      {formatRupiah(totalPaid, locale)} /{" "}
                      {formatRupiah(totalAmount, locale)}
                    </p>
                  </div>
                </CardContent>

                <CardFooter className="text-muted-foreground flex-wrap justify-between gap-2 border-t text-xs">
                  <span>
                    {t("tanggal")}:{" "}
                    {formatDate(record.transaction_date, locale)}
                  </span>
                  <span>
                    {t("jatuhTempo2")}: {formatDate(record.due_date, locale)}
                  </span>
                </CardFooter>
              </Card>
            )
          })
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-md border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("pihak")}</TableHead>
              <TableHead>{t("judul")}</TableHead>
              <TableHead>{t("jenis")}</TableHead>
              <TableHead>{t("status2")}</TableHead>
              <TableHead>{t("progresPembayaran")}</TableHead>
              <TableHead>{t("tanggal")}</TableHead>
              <TableHead>{t("jatuhTempo2")}</TableHead>
              <TableHead className="text-right">{t("nominal")}</TableHead>
              <TableHead>{t("actionsLabel")}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredRecords.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-muted-foreground h-24 text-center"
                >
                  {records.length === 0
                    ? t("belumAdaCatatanUtangAtauPiutang")
                    : t("catatanYangDicariTidakDitemukan")}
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
                      {record.person?.name ?? t("pihakTidakDitemukan")}
                    </TableCell>

                    <TableCell>
                      <Link
                        href={{
                          pathname: "/records/[id]",
                          params: { id: record.id },
                        }}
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
                        {record.type === "debt" ? t("utang") : t("piutang")}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge className={isPaid ? "bg-green-500" : "bg-red-500"}>
                        {isPaid ? t("lunas") : t("belumLunas")}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="min-w-28 space-y-1.5 lg:min-w-32 xl:min-w-40">
                        <div
                          className="bg-muted h-2 overflow-hidden rounded-full"
                          role="progressbar"
                          aria-label={t("progresUntuk", {
                            title: record.title,
                          })}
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
                          {formatRupiah(totalPaid, locale)} /{" "}
                          {formatRupiah(totalAmount, locale)}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>
                      {formatDate(record.transaction_date, locale)}
                    </TableCell>

                    <TableCell>{formatDate(record.due_date, locale)}</TableCell>

                    <TableCell className="text-right font-medium tabular-nums">
                      {formatRupiah(Number(record.total_amount), locale)}
                    </TableCell>
                    <TableCell>
                      <RecordActions
                        record={record}
                        people={people}
                        paid={totalPaid}
                      />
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
          <span className="text-muted-foreground">{t("barisPerHalaman")}</span>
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
            {t("dari")} {filteredRecords.length}
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            {t("sebelumnya")}
          </Button>
          <span className="text-muted-foreground text-sm">
            {t("pageOf", { page: currentPage, total: pageCount })}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            {t("berikutnya")}
          </Button>
        </div>
      </div>
      <ExportDialog
        records={records}
        initialSearch={search}
        initialType={filter}
        initialStatus={statusFilter}
        open={exportOpen}
        onOpenChange={setExportOpen}
      />
      <RecordDialog
        people={people}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </main>
  )
}
