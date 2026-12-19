
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import type { RecordDetail } from "@/lib/repositories/records";
import type { Payment } from "@/lib/repositories/payments";
import { formatRupiah } from "@/lib/formatters";

import { PaymentDialog } from "@/components/records/payment-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = {
  record: RecordDetail;
  payments: Payment[];
  totalPaid: number;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function RecordDetailContent({
  record,
  payments,
  totalPaid,
}: Props) {
  const router = useRouter();
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const totalAmount = Number(record.total_amount);
  const remaining = Math.max(0, totalAmount - totalPaid);
  const progress = totalAmount > 0
    ? Math.min(100, (totalPaid / totalAmount) * 100)
    : 0;

  const status =
    remaining === 0
      ? "Lunas"
      : totalPaid > 0
        ? "Sebagian"
        : "Belum Dibayar";

  return (
    <main className="space-y-6 p-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/records">
            <ArrowLeft className="size-4" />
            Kembali ke Daftar Catatan
          </Link>
        </Button>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {record.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {record.person?.name ?? "Pihak tidak ditemukan"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={remaining === 0 ? "default" : "outline"}>
              {status}
            </Badge>

            {remaining > 0 && (
              <Button onClick={() => setPaymentDialogOpen(true)}>
                Tambah Pembayaran
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total {record.type === "debt" ? "Utang" : "Piutang"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {formatRupiah(totalAmount)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Dibayar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {formatRupiah(totalPaid)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sisa Tagihan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {formatRupiah(remaining)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Progres Pembayaran
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xl font-semibold">
              {progress.toFixed(1)}%
            </p>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informasi Catatan</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Jenis</p>
            <p className="font-medium">
              {record.type === "debt" ? "Utang" : "Piutang"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Tanggal Transaksi</p>
            <p className="font-medium">
              {formatDate(record.transaction_date)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Jatuh Tempo</p>
            <p className="font-medium">
              {record.due_date ? formatDate(record.due_date) : "-"}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Catatan Tambahan</p>
            <p className="font-medium">{record.notes || "-"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead className="text-right">Nominal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Belum ada pembayaran.
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        {formatDate(payment.payment_date)}
                      </TableCell>
                      <TableCell>{payment.notes || "-"}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatRupiah(Number(payment.amount))}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <PaymentDialog
        recordId={record.id}
        remainingBalance={remaining}
        open={paymentDialogOpen}
        onOpenChange={(open) => {
          setPaymentDialogOpen(open);

          if (!open) {
            router.refresh();
          }
        }}
      />
    </main>
  );
}
