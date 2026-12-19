
import {
  CalendarClock,
  History,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function EmptyActivity({
  icon: Icon,
  message,
}: {
  icon: typeof CalendarClock;
  message: string;
}) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-2 text-center">
      <Icon className="size-7 text-muted-foreground/50" />
      <p className="text-xs text-muted-foreground">{message}</p>
    </div>
  );
}

export function DashboardActivity() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm">
            Prioritas Jatuh Tempo Terdekat
          </CardTitle>
        </CardHeader>

        <CardContent>
          <EmptyActivity
            icon={CalendarClock}
            message="Belum ada catatan yang perlu diperhatikan."
          />
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm">
            Catatan Terbaru
          </CardTitle>
        </CardHeader>

        <CardContent>
          <EmptyActivity
            icon={History}
            message="Belum ada aktivitas pencatatan."
          />
        </CardContent>
      </Card>
    </section>
  );
}
