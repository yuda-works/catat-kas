"use client"

import { ArrowLeft } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useState } from "react"

import { DeleteDialog } from "@/components/records/delete-dialog"
import { PaymentDialog } from "@/components/records/payment-dialog"
import { RecordActions } from "@/components/records/record-actions"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Link } from "@/i18n/navigation"
import { useRouter } from "@/i18n/navigation"
import { formatRupiah } from "@/lib/formatters"
import type { Payment } from "@/lib/repositories/payments"
import type { Person } from "@/lib/repositories/people"
import type { RecordDetail } from "@/lib/repositories/records"

type Props = {
  record: RecordDetail
  payments: Payment[]
  totalPaid: number
  people: Person[]
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`))
}

export function RecordDetailContent({
  record,
  payments,
  totalPaid,
  people,
}: Props) {
  const locale = useLocale()

  const t = useTranslations("ui")

  const router = useRouter()
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [deletePaymentId, setDeletePaymentId] = useState<string | null>(null)
  const totalAmount = Number(record.total_amount)
  const remaining = Math.max(0, totalAmount - totalPaid)
  const progress =
    totalAmount > 0 ? Math.min(100, (totalPaid / totalAmount) * 100) : 0

  const status =
    remaining === 0
      ? t("lunas")
      : totalPaid > 0
        ? t("sebagian")
        : t("belumDibayar")

  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/records">
            <ArrowLeft className="size-4" />
            {t("kembaliKeDaftarCatatan")}
          </Link>
        </Button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              {record.title}
            </h1>
            <p className="text-muted-foreground text-sm">
              {record.person?.name ?? t("pihakTidakDitemukan")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={remaining === 0 ? "default" : "outline"}>
              {status}
            </Badge>

            <RecordActions
              record={record}
              people={people}
              paid={totalPaid}
              detail
              onDeleted={() => router.push("/records")}
            />
            {remaining > 0 && (
              <Button size="sm" onClick={() => setPaymentDialogOpen(true)}>
                {t("tambahPembayaran")}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {t("total")} {record.type === "debt" ? t("utang") : t("piutang")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {formatRupiah(totalAmount, locale)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {t("totalDibayar")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {formatRupiah(totalPaid, locale)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {t("sisaTagihan2")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {formatRupiah(remaining, locale)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-muted-foreground text-sm font-medium">
              {t("progresPembayaran")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xl font-semibold">{progress.toFixed(1)}%</p>
            <div className="bg-muted h-2 overflow-hidden rounded-full">
              <div
                className="bg-primary h-full rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("informasiCatatan")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground text-sm">{t("jenis")}</p>
            <p className="font-medium">
              {record.type === "debt" ? t("utang") : t("piutang")}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">
              {t("tanggalTransaksi")}
            </p>
            <p className="font-medium">
              {formatDate(record.transaction_date, locale)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">{t("jatuhTempo2")}</p>
            <p className="font-medium">
              {record.due_date ? formatDate(record.due_date, locale) : "-"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">
              {t("catatanTambahan")}
            </p>
            <p className="font-medium">{record.notes || "-"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("riwayatPembayaran")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 md:hidden">
            {payments.length === 0 ? (
              <p className="text-muted-foreground rounded-md border p-6 text-center text-sm">
                {t("belumAdaPembayaran")}
              </p>
            ) : (
              payments.map((payment) => (
                <div
                  key={payment.id}
                  className="space-y-2 rounded-md border p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground text-xs">
                      {formatDate(payment.payment_date, locale)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatRupiah(Number(payment.amount), locale)}
                    </span>
                  </div>
                  {payment.notes && (
                    <p className="text-muted-foreground text-xs">
                      {payment.notes}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setDeletePaymentId(payment.id)}
                    >
                      {t("deletePayment")}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden rounded-md border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("tanggal")}</TableHead>
                  <TableHead>{t("catatan")}</TableHead>
                  <TableHead className="text-right">{t("nominal")}</TableHead>
                  <TableHead>{t("actionsLabel")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-muted-foreground h-24 text-center"
                    >
                      {t("belumAdaPembayaran")}
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        {formatDate(payment.payment_date, locale)}
                      </TableCell>
                      <TableCell>{payment.notes || "-"}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatRupiah(Number(payment.amount), locale)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeletePaymentId(payment.id)}
                        >
                          {t("deletePayment")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {deletePaymentId && (
        <DeleteDialog
          id={deletePaymentId}
          kind="payment"
          open
          onOpenChange={(open) => {
            if (!open) setDeletePaymentId(null)
          }}
        />
      )}
      <PaymentDialog
        recordId={record.id}
        remainingBalance={remaining}
        open={paymentDialogOpen}
        onOpenChange={(open) => {
          setPaymentDialogOpen(open)

          if (!open) {
            router.refresh()
          }
        }}
      />
    </main>
  )
}
