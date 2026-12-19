
import { Card, CardContent } from "@/components/ui/card";
import { formatRupiah } from "@/lib/formatters";

type RepaymentProgressProps = {
  debt: {
    paid: number;
    total: number;
  };
  receivable: {
    paid: number;
    total: number;
  };
};

export function RepaymentProgress({
  debt,
  receivable,
}: RepaymentProgressProps) {
  const progressItems = [
    {
      title: "Progres Pelunasan Utang",
      paid: debt.paid,
      total: debt.total,
      color: "bg-rose-500",
    },
    {
      title: "Progres Pelunasan Tagihan / Piutang",
      paid: receivable.paid,
      total: receivable.total,
      color: "bg-blue-500",
    },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2">
      {progressItems.map((item) => {
        const percentage =
          item.total > 0
            ? Math.min(100, (item.paid / item.total) * 100)
            : 0;

        return (
          <Card key={item.title} className="shadow-sm">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatRupiah(item.paid)} dari{" "}
                    {formatRupiah(item.total)} lunas
                  </p>
                </div>

                <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold">
                  {percentage.toFixed(1)}%
                </span>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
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
        );
      })}
    </section>
  );
}
