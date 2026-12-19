
import Link from "next/link";

import { getRecords } from "@/lib/repositories/records";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { RepaymentProgress } from "@/components/dashboard/repayment-progress";
import { FinancialCharts } from "@/components/dashboard/financial-charts";
import { MonthlyOverview } from "@/components/dashboard/monthly-overview";
import { DashboardActivity } from "@/components/dashboard/dashboard-activity";
import { Button } from "@/components/ui/button";

type DashboardPeriod = "all" | "7d" | "month" | "year";

type DashboardContentProps = {
  period: DashboardPeriod;
};

export async function DashboardContent({
  period,
}: DashboardContentProps) {
  const allRecords = await getRecords();

  const today = new Date();
  const startDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  if (period === "7d") {
    startDate.setDate(startDate.getDate() - 6);
  } else if (period === "month") {
    startDate.setDate(1);
  } else if (period === "year") {
    startDate.setMonth(0, 1);
  }

  const toDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const startDateString = toDateString(startDate);
  const todayString = toDateString(today);

  const records =
    period === "all"
      ? allRecords
      : allRecords.filter(
          (record) =>
            record.transaction_date >= startDateString &&
            record.transaction_date <= todayString,
        );

  const summaries = records.reduce(
    (result, record) => {
      const totalAmount = Number(record.total_amount);
      const totalPaid = record.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0,
      );
      const remaining = Math.max(0, totalAmount - totalPaid);

      result.totalPaid += totalPaid;

      if (record.type === "debt") {
        result.totalDebt += totalAmount;
        result.paidDebt += totalPaid;
        result.remainingDebt += remaining;
      } else {
        result.totalReceivable += totalAmount;
        result.paidReceivable += totalPaid;
        result.remainingReceivable += remaining;
      }

      if (remaining > 0 && record.due_date) {
        const today = new Date();
        const todayDate = new Date(
          Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
          ),
        );
        const dueDate = new Date(`${record.due_date}T00:00:00Z`);
        const daysUntilDue =
          (dueDate.getTime() - todayDate.getTime()) /
          (1000 * 60 * 60 * 24);

        if (daysUntilDue <= 7) {
          result.dueCount += 1;
        }
      }

      return result;
    },
    {
      totalDebt: 0,
      paidDebt: 0,
      remainingDebt: 0,
      totalReceivable: 0,
      paidReceivable: 0,
      remainingReceivable: 0,
      totalPaid: 0,
      dueCount: 0,
    },
  );

  const comparisonData = [
    {
      name: "Sisa Saldo",
      hutang: summaries.remainingDebt,
      piutang: summaries.remainingReceivable,
    },
  ];

  const paidCount = records.filter((record) => {
    const totalPaid = record.payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );

    return totalPaid >= Number(record.total_amount);
  }).length;

  const unpaidCount = records.length - paidCount;

  const statusData = [
    { name: "Lunas", value: paidCount },
    { name: "Belum Lunas", value: unpaidCount },
  ].filter((item) => item.value > 0);

  const monthlyMap = new Map<
    string,
    { month: string; hutang: number; piutang: number }
  >();

  for (const record of records) {
    if (!record.due_date) continue;

    const totalPaid = record.payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );

    const remaining = Math.max(
      0,
      Number(record.total_amount) - totalPaid,
    );

    if (remaining === 0) continue;

    const [year, month] = record.due_date.split("-");
    const key = `${year}-${month}`;

    const monthLabel = new Intl.DateTimeFormat("id-ID", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(Number(year), Number(month) - 1, 1)));

    const current = monthlyMap.get(key) ?? {
      month: monthLabel,
      hutang: 0,
      piutang: 0,
    };

    if (record.type === "debt") {
      current.hutang += remaining;
    } else {
      current.piutang += remaining;
    }

    monthlyMap.set(key, current);
  }

  const monthlyData = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value);

  const upcomingRecords = records
    .filter((record) => {
      if (!record.due_date) return false;

      const totalPaid = record.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0,
      );

      const remaining = Number(record.total_amount) - totalPaid;

      return remaining > 0 && record.due_date <=
        new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 7,
        )
          .toLocaleDateString("en-CA");
    })
    .sort((a, b) =>
      (a.due_date ?? "").localeCompare(b.due_date ?? ""),
    )
    .slice(0, 5);

  const recentRecords = [...records]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime(),
    )
    .slice(0, 5);


  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">
          Dasbor Ringkasan
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pantau arus utang, tagihan/piutang, dan jatuh tempo Anda.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">Periode Laporan</p>

        <div className="flex flex-wrap gap-2">
          {[
            { value: "all", label: "Semua Waktu" },
            { value: "7d", label: "7 Hari" },
            { value: "month", label: "Bulan Ini" },
            { value: "year", label: "Tahun Ini" },
          ].map((item) => (
            <Button
              key={item.value}
              asChild
              size="sm"
              variant={period === item.value ? "default" : "outline"}
            >
              <Link
                href={item.value === "all" ? "/" : `/?period=${item.value}`}
              >
                {item.label}
              </Link>
            </Button>
          ))}
        </div>
      </div>

      <SummaryCards
        remainingDebt={summaries.remainingDebt}
        totalDebt={summaries.totalDebt}
        remainingReceivable={summaries.remainingReceivable}
        totalReceivable={summaries.totalReceivable}
        netPosition={
          summaries.remainingReceivable - summaries.remainingDebt
        }
        dueCount={summaries.dueCount}
        totalPaid={summaries.totalPaid}
        paymentCount={records.reduce(
          (total, record) => total + record.payments.length,
          0,
        )}
      />

      <RepaymentProgress
        debt={{
          paid: summaries.paidDebt,
          total: summaries.totalDebt,
        }}
        receivable={{
          paid: summaries.paidReceivable,
          total: summaries.totalReceivable,
        }}
      />

      <FinancialCharts
        comparisonData={comparisonData}
        statusData={statusData}
      />

      <MonthlyOverview monthlyData={monthlyData} />

      <DashboardActivity
        upcomingRecords={upcomingRecords}
        recentRecords={recentRecords}
      />
    </main>
  );
}
