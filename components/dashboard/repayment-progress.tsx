
import { Card, CardContent } from "@/components/ui/card";

const progressItems = [
  {
    title: "Progres Pelunasan Hutang",
    description: "Rp0 dari Rp0 lunas",
    percentage: 0,
    color: "bg-rose-500",
  },
  {
    title: "Progres Pelunasan Tagihan / Piutang",
    description: "Rp0 dari Rp0 lunas",
    percentage: 0,
    color: "bg-blue-500",
  },
];

export function RepaymentProgress() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      {progressItems.map((item) => (
        <Card key={item.title} className="shadow-sm">
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>

              <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold">
                {item.percentage}%
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={item.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full ${item.color}`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
