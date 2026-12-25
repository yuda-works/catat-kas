import { CalendarClock, History } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Link } from "@/i18n/navigation"
import { formatRupiah } from "@/lib/formatters"
import type { RecordWithPerson } from "@/lib/repositories/records"

type DashboardActivityProps = {
  upcomingRecords: RecordWithPerson[]
  recentRecords: RecordWithPerson[]
}

function formatDate(value: string | null, locale: string) {
  if (!value) return "-"

  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`))
}

function getRemaining(record: RecordWithPerson) {
  const totalPaid = record.payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  )

  return Math.max(0, Number(record.total_amount) - totalPaid)
}

function ActivityEmpty({ message }: { message: string }) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-2 text-center">
      <p className="text-muted-foreground text-xs">{message}</p>
    </div>
  )
}

export function DashboardActivity({
  upcomingRecords,
  recentRecords,
}: DashboardActivityProps) {
  const locale = useLocale()

  const t = useTranslations("ui")

  return (
    <section className="grid gap-4 md:grid-cols-2">
      <Card className="min-w-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <CalendarClock className="text-muted-foreground size-4" />
            {t("prioritasJatuhTempoTerdekat")}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {upcomingRecords.length === 0 ? (
            <ActivityEmpty
              message={t("belumAdaCatatanYangPerluDiperhatikan")}
            />
          ) : (
            <div className="space-y-3">
              {upcomingRecords.map((record) => {
                const isOverdue =
                  record.due_date! < new Date().toLocaleDateString("en-CA")

                return (
                  <Link
                    key={record.id}
                    href={{
                      pathname: "/records/[id]",
                      params: { id: record.id },
                    }}
                    className="hover:bg-accent block rounded-md border p-3 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {record.title}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {record.person?.name ?? t("pihakTidakDitemukan")}
                        </p>
                      </div>

                      <Badge variant={isOverdue ? "destructive" : "outline"}>
                        {isOverdue ? "Terlambat" : t("belumLunas")}
                      </Badge>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {t("jatuhTempo")} {formatDate(record.due_date, locale)}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(getRemaining(record), locale)}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <History className="text-muted-foreground size-4" />
            {t("catatanTerbaru")}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {recentRecords.length === 0 ? (
            <ActivityEmpty message={t("belumAdaAktivitasPencatatan")} />
          ) : (
            <div className="space-y-3">
              {recentRecords.map((record) => {
                const remaining = getRemaining(record)
                const isPaid = remaining === 0

                return (
                  <Link
                    key={record.id}
                    href={{
                      pathname: "/records/[id]",
                      params: { id: record.id },
                    }}
                    className="hover:bg-accent block rounded-md border p-3 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {record.title}
                        </p>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {record.person?.name ?? t("pihakTidakDitemukan")}
                        </p>
                      </div>

                      <Badge variant={isPaid ? "default" : "outline"}>
                        {isPaid ? t("lunas") : t("belumLunas")}
                      </Badge>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {record.type === "debt" ? t("utang") : t("piutang")} ·{" "}
                        {formatDate(record.transaction_date, locale)}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(Number(record.total_amount), locale)}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
