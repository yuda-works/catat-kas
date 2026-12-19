
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { RepaymentProgress } from "@/components/dashboard/repayment-progress";
import { FinancialCharts } from "@/components/dashboard/financial-charts";
import { MonthlyOverview } from "@/components/dashboard/monthly-overview";
import { DashboardActivity } from "@/components/dashboard/dashboard-activity";

export function DashboardContent() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">
          Ringkasan Dashboard
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Pantau arus hutang, tagihan/piutang, dan jatuh tempo Anda.
        </p>
      </div>

      <SummaryCards />

      <RepaymentProgress />

      <FinancialCharts />

      <MonthlyOverview />

      <DashboardActivity />
    </main>
  );
}
