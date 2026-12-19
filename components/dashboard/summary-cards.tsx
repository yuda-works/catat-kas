
import {
  ArrowDown,
  ArrowUp,
  Scale,
  Clock3,
  CircleCheck,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { formatRupiah } from "@/lib/formatters";

const summaries = [
  {
    title: "Sisa Hutang",
    value: 0,
    description: "Dari total hutang Rp0",
    icon: ArrowDown,
    color: "border-l-rose-500",
    iconColor: "bg-rose-50 text-rose-600",
  },
  {
    title: "Sisa Tagihan / Piutang",
    value: 0,
    description: "Dari total piutang Rp0",
    icon: ArrowUp,
    color: "border-l-blue-500",
    iconColor: "bg-blue-50 text-blue-600",
  },
  {
    title: "Net Posisi Aktif",
    value: 0,
    description: "Piutang - Hutang",
    icon: Scale,
    color: "border-l-indigo-500",
    iconColor: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Segera / Lewat Tempo",
    value: 0,
    description: "Perlu perhatian",
    icon: Clock3,
    color: "border-l-amber-500",
    iconColor: "bg-amber-50 text-amber-600",
    isCount: true,
  },
  {
    title: "Total Sudah Dibayar",
    value: 0,
    description: "0 pelunasan tercatat",
    icon: CircleCheck,
    color: "border-l-emerald-500",
    iconColor: "bg-emerald-50 text-emerald-600",
  },
];

export function SummaryCards() {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {summaries.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.title}
            className={`border-l-4 shadow-sm ${item.color}`}
          >
            <CardContent className="flex items-start justify-between gap-2 p-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {item.title}
                </p>

                <p className="mt-2 text-xl font-bold tracking-tight">
                  {item.isCount
                    ? item.value
                    : formatRupiah(item.value)}
                </p>

                <p className="mt-1 text-[11px] text-muted-foreground">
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
        );
      })}
    </section>
  );
}
