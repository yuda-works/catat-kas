"use client"

import { useLocale, useTranslations } from "next-intl"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatRupiah } from "@/lib/formatters"

type MonthlyOverviewProps = {
  monthlyData: {
    month: string
    hutang: number
    piutang: number
  }[]
}

export function MonthlyOverview({ monthlyData }: MonthlyOverviewProps) {
  const locale = useLocale()

  const t = useTranslations("ui")

  return (
    <Card className="min-w-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-sm">
          {t("rekapBulananBerdasarkanJatuhTempo")}
        </CardTitle>
        <CardDescription>
          {t("sisaNominalUtangDanPiutangBerdasarkanBulanJatuhTempo")}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {monthlyData.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
            <p className="text-muted-foreground text-sm font-medium">
              {t("belumAdaDataBulanan")}
            </p>
            <p className="text-muted-foreground text-xs">
              {t(
                "grafikAkanTersediaSetelahCatatanDenganJatuhTempoDanSaldoBelumLunasDitambahkan"
              )}
            </p>
          </div>
        ) : (
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  fontSize={12}
                  stroke="var(--muted-foreground)"
                />
                <YAxis
                  fontSize={11}
                  tickFormatter={(value) =>
                    new Intl.NumberFormat(locale, {
                      notation: "compact",
                    }).format(value)
                  }
                  stroke="var(--muted-foreground)"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "var(--radius)",
                    color: "var(--popover-foreground)",
                  }}
                  formatter={(value) => formatRupiah(Number(value), locale)}
                />
                <Line
                  type="monotone"
                  dataKey="hutang"
                  name={t("sisaUtang")}
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="piutang"
                  name={t("sisaPiutang")}
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
