"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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

type FinancialChartsProps = {
  comparisonData: {
    name: string
    hutang: number
    piutang: number
  }[]
  statusData: {
    name: string
    value: number
  }[]
}

const COLORS = ["var(--chart-5)", "var(--chart-4)"]

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-2 text-center">
      <div className="bg-muted flex size-10 items-center justify-center rounded-full">
        <span className="text-muted-foreground text-lg">∅</span>
      </div>

      <p className="text-muted-foreground text-sm font-medium">
        Belum ada data
      </p>

      <p className="text-muted-foreground max-w-56 text-xs">{message}</p>
    </div>
  )
}

export function FinancialCharts({
  comparisonData,
  statusData,
}: FinancialChartsProps) {
  const hasComparisonData = comparisonData.some(
    (item) => item.hutang > 0 || item.piutang > 0
  )

  return (
    <section className="grid gap-4 lg:grid-cols-[1.8fr_1fr]">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm">
            Perbandingan Sisa Utang vs Piutang
          </CardTitle>
          <CardDescription>
            Perbandingan nominal yang masih belum lunas
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!hasComparisonData ? (
            <EmptyChart message="Grafik akan muncul setelah kamu memiliki catatan dengan saldo yang belum lunas." />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    fontSize={12}
                    stroke="var(--muted-foreground)"
                  />
                  <YAxis
                    fontSize={11}
                    tickFormatter={(value) => `${value / 1000000} jt`}
                    stroke="var(--muted-foreground)"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      borderRadius: "var(--radius)",
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(value) => formatRupiah(Number(value))}
                  />
                  <Bar
                    dataKey="hutang"
                    name="Sisa Utang"
                    fill="var(--chart-1)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="piutang"
                    name="Sisa Piutang"
                    fill="var(--chart-2)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm">Distribusi Status Catatan</CardTitle>
          <CardDescription>
            Jumlah catatan berdasarkan status pembayaran
          </CardDescription>
        </CardHeader>

        <CardContent>
          {statusData.length === 0 ? (
            <EmptyChart message="Distribusi status akan tersedia setelah transaksi dicatat." />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
