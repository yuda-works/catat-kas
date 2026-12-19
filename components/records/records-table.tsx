
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

import type { Person } from "@/lib/repositories/people";
import type { RecordWithPerson } from "@/lib/repositories/records";
import { formatRupiah } from "@/lib/formatters";

import { RecordDialog } from "@/components/records/record-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RecordsTableProps = {
  records: RecordWithPerson[];
  people: Person[];
};

type RecordFilter = "all" | "debt" | "receivable";
type RecordStatusFilter = "all" | "unpaid" | "paid";

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export function RecordsTable({ records, people }: RecordsTableProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RecordFilter>("all");
  const [statusFilter, setStatusFilter] = useState<RecordStatusFilter>("all");

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesFilter =
        filter === "all" || record.type === filter;

      const matchesSearch =
        !keyword ||
        record.title.toLowerCase().includes(keyword) ||
        record.person?.name.toLowerCase().includes(keyword);

      const totalPaid = record.payments.reduce(
        (total, payment) => total + Number(payment.amount),
        0,
      );

      const isPaid = totalPaid >= Number(record.total_amount);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "paid" && isPaid) ||
        (statusFilter === "unpaid" && !isPaid);

      return matchesFilter && matchesSearch && matchesStatus;
    });
  }, [records, search, filter, statusFilter]);

  const filters: {
    value: RecordFilter;
    label: string;
  }[] = [
    { value: "all", label: "Semua" },
    { value: "debt", label: "Utang" },
    { value: "receivable", label: "Piutang" },
  ];

  const statusFilters: {
    value: RecordStatusFilter;
    label: string;
  }[] = [
    { value: "all", label: "Semua Status" },
    { value: "unpaid", label: "Belum Lunas" },
    { value: "paid", label: "Lunas" },
  ];

  return (
    <main className="space-y-6 p-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft className="size-4" />
            Kembali ke Dashboard
          </Link>
        </Button>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Daftar Catatan
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola seluruh catatan utang dan piutang.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari judul atau nama pihak..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>

          <Button onClick={() => setDialogOpen(true)}>
            Tambah Catatan
          </Button>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-muted-foreground">
              Jenis:
            </span>

            {filters.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={filter === item.value ? "default" : "outline"}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-muted-foreground">
              Status:
            </span>

            {statusFilters.map((item) => (
              <Button
                key={item.value}
                size="sm"
                variant={
                  statusFilter === item.value ? "default" : "outline"
                }
                onClick={() => setStatusFilter(item.value)}
              >
                {item.label}
              </Button>
            ))}

            <span className="ml-auto text-sm text-muted-foreground">
              {filteredRecords.length} catatan
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pihak</TableHead>
              <TableHead>Judul</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Jatuh Tempo</TableHead>
              <TableHead className="text-right">Nominal</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredRecords.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-24 text-center text-muted-foreground"
                >
                  {records.length === 0
                    ? "Belum ada catatan utang atau piutang."
                    : "Catatan yang dicari tidak ditemukan."}
                </TableCell>
              </TableRow>
            ) : (
              filteredRecords.map((record) => {
                const totalPaid = record.payments.reduce(
                  (total, payment) => total + Number(payment.amount),
                  0,
                );

                const isPaid = totalPaid >= Number(record.total_amount);
                return (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">
                    {record.person?.name ?? "Pihak tidak ditemukan"}
                  </TableCell>

                  <TableCell>
                    <Link
                      href={`/records/${record.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {record.title}
                    </Link>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline">
                      {record.type === "debt" ? "Utang" : "Piutang"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge variant={isPaid ? "default" : "outline"}>
                      {isPaid ? "Lunas" : "Belum Lunas"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {formatDate(record.transaction_date)}
                  </TableCell>

                  <TableCell>{formatDate(record.due_date)}</TableCell>

                  <TableCell className="text-right font-medium tabular-nums">
                    {formatRupiah(Number(record.total_amount))}
                  </TableCell>
                </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
      <RecordDialog
        people={people}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </main>
  );
}
