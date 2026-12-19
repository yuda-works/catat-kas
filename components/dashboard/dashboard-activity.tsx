
import Link from "next/link";
import { CalendarClock, History } from "lucide-react";

import type { RecordWithPerson } from "@/lib/repositories/records";
import { formatRupiah } from "@/lib/formatters";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type DashboardActivityProps = {
  upcomingRecords: RecordWithPerson[];
  recentRecords: RecordWithPerson[];
};

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00`));
}

function getRemaining(record: RecordWithPerson) {
  const totalPaid = record.payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );

  return Math.max(0, Number(record.total_amount) - totalPaid);
}

function ActivityEmpty({ message }: { message: string }) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-2 text-center">
      <p className="text-xs text-muted-foreground">{message}</p>
    </div>
  );
}

export function DashboardActivity({
  upcomingRecords,
  recentRecords,
}: DashboardActivityProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <CalendarClock className="size-4 text-muted-foreground" />
            Prioritas Jatuh Tempo Terdekat
          </CardTitle>
        </CardHeader>

        <CardContent>
          {upcomingRecords.length === 0 ? (
            <ActivityEmpty message="Belum ada catatan yang perlu diperhatikan." />
          ) : (
            <div className="space-y-3">
              {upcomingRecords.map((record) => {
                const isOverdue =
                  record.due_date! < new Date().toLocaleDateString("en-CA");

                return (
                  <Link
                    key={record.id}
                    href={`/records/${record.id}`}
                    className="block rounded-md border p-3 transition-colors hover:bg-accent"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {record.title}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {record.person?.name ?? "Pihak tidak ditemukan"}
                        </p>
                      </div>

                      <Badge
                        variant={isOverdue ? "destructive" : "outline"}
                      >
                        {isOverdue ? "Terlambat" : "Belum Lunas"}
                      </Badge>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        Jatuh tempo: {formatDate(record.due_date)}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(getRemaining(record))}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <History className="size-4 text-muted-foreground" />
            Catatan Terbaru
          </CardTitle>
        </CardHeader>

        <CardContent>
          {recentRecords.length === 0 ? (
            <ActivityEmpty message="Belum ada aktivitas pencatatan." />
          ) : (
            <div className="space-y-3">
              {recentRecords.map((record) => {
                const remaining = getRemaining(record);
                const isPaid = remaining === 0;

                return (
                  <Link
                    key={record.id}
                    href={`/records/${record.id}`}
                    className="block rounded-md border p-3 transition-colors hover:bg-accent"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {record.title}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {record.person?.name ?? "Pihak tidak ditemukan"}
                        </p>
                      </div>

                      <Badge variant={isPaid ? "default" : "outline"}>
                        {isPaid ? "Lunas" : "Belum Lunas"}
                      </Badge>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {record.type === "debt" ? "Utang" : "Piutang"} ·{" "}
                        {formatDate(record.transaction_date)}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(Number(record.total_amount))}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
