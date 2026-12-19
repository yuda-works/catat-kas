
"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { formatRupiah } from "@/lib/formatters";

type MonthlyOverviewProps = {
  monthlyData: {
    month: string;
    hutang: number;
    piutang: number;
  }[];
};

export function MonthlyOverview({
  monthlyData,
}: MonthlyOverviewProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-sm">
          Rekap Bulanan Berdasarkan Jatuh Tempo
        </CardTitle>
        <CardDescription>
          Sisa nominal utang dan piutang berdasarkan bulan jatuh tempo
        </CardDescription>
      </CardHeader>

      <CardContent>
        {monthlyData.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Belum ada data bulanan
            </p>
            <p className="text-xs text-muted-foreground">
              Grafik akan tersedia setelah catatan dengan jatuh tempo
              dan saldo belum lunas ditambahkan.
            </p>
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis
                  fontSize={11}
                  tickFormatter={(value) =>
                    `${value / 1000000} jt`
                  }
                />
                <Tooltip
                  formatter={(value) => formatRupiah(Number(value))}
                />
                <Line
                  type="monotone"
                  dataKey="hutang"
                  name="Sisa Utang"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="piutang"
                  name="Sisa Piutang"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
