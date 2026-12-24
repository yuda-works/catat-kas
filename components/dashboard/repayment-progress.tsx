import { useLocale, useTranslations } from "next-intl"

import { Card, CardContent } from "@/components/ui/card"
import { formatRupiah } from "@/lib/formatters"

type RepaymentProgressProps = {
  debt: {
    paid: number
    total: number
  }
  receivable: {
    paid: number
    total: number
  }
}

export function RepaymentProgress({
  debt,
  receivable,
}: RepaymentProgressProps) {
  const locale = useLocale()

  const t = useTranslations("ui")

  const progressItems = [
    {
      title: t("progresPelunasanUtang"),
      paid: debt.paid,
      total: debt.total,
      color: "bg-chart-1",
    },
    {
      title: t("progresPelunasanTagihanPiutang"),
      paid: receivable.paid,
      total: receivable.total,
      color: "bg-chart-2",
    },
  ]

  return (
    <section className="grid gap-4 md:grid-cols-2">
      {progressItems.map((item) => {
        const percentage =
          item.total > 0 ? Math.min(100, (item.paid / item.total) * 100) : 0

        return (
          <Card key={item.title} className="shadow-sm">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {t("progressSummary", {
                      paid: formatRupiah(item.paid, locale),
                      total: formatRupiah(item.total, locale),
                    })}
                  </p>
                </div>

                <span className="bg-muted rounded-md px-2 py-1 text-xs font-semibold">
                  {percentage.toFixed(1)}%
                </span>
              </div>

              <div
                className="bg-muted h-2 overflow-hidden rounded-full"
                role="progressbar"
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}
