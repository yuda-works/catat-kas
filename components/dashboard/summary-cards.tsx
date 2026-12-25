import { ArrowDown, ArrowUp, CircleCheck, Clock3, Scale } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { Card, CardContent } from "@/components/ui/card"
import { formatRupiah } from "@/lib/formatters"

type SummaryCardsProps = {
  remainingDebt: number
  totalDebt: number
  remainingReceivable: number
  totalReceivable: number
  netPosition: number
  dueCount: number
  totalPaid: number
  paymentCount: number
}

export function SummaryCards({
  remainingDebt,
  totalDebt,
  remainingReceivable,
  totalReceivable,
  netPosition,
  dueCount,
  totalPaid,
  paymentCount,
}: SummaryCardsProps) {
  const locale = useLocale()

  const t = useTranslations("ui")

  const summaries = [
    {
      title: t("sisaUtang"),
      value: remainingDebt,
      description: t("dariTotalUtang", {
        amount: formatRupiah(totalDebt, locale),
      }),
      icon: ArrowDown,
      color: "border-l-chart-1",
      iconColor: "bg-chart-1/10 text-chart-1",
    },
    {
      title: t("sisaTagihanPiutang"),
      value: remainingReceivable,
      description: t("dariTotalPiutang", {
        amount: formatRupiah(totalReceivable, locale),
      }),
      icon: ArrowUp,
      color: "border-l-chart-2",
      iconColor: "bg-chart-2/10 text-chart-2",
    },
    {
      title: t("netPosisiAktif"),
      value: netPosition,
      description: t("sisaPiutangDikurangiSisaUtang"),
      icon: Scale,
      color: "border-l-chart-3",
      iconColor: "bg-chart-3/10 text-chart-3",
    },
    {
      title: t("segeraLewatTempo"),
      value: dueCount,
      description: t("jatuhTempoDalam7HariAtauSudahLewat"),
      icon: Clock3,
      color: "border-l-chart-4",
      iconColor: "bg-chart-4/10 text-chart-4",
      isCount: true,
    },
    {
      title: t("totalSudahDibayar"),
      value: totalPaid,
      description: t("pembayaranTercatat", { count: paymentCount }),
      icon: CircleCheck,
      color: "border-l-chart-5",
      iconColor: "bg-chart-5/10 text-chart-5",
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {summaries.map((item) => {
        const Icon = item.icon

        return (
          <Card
            key={item.title}
            className={`border-l-4 shadow-sm ${item.color}`}
          >
            <CardContent className="flex items-start justify-between gap-2 p-4">
              <div className="min-w-0">
                <p className="text-muted-foreground text-xs font-medium">
                  {item.title}
                </p>

                <p className="mt-2 text-lg font-bold tracking-tight tabular-nums sm:text-xl">
                  {"isCount" in item && item.isCount
                    ? item.value
                    : formatRupiah(item.value, locale)}
                </p>

                <p className="text-muted-foreground mt-1 text-[11px]">
                  {item.description}
                </p>
              </div>

              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${item.iconColor}`}
              >
                <Icon className="size-4" />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}
