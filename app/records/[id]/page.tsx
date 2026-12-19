
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { isAuthenticated } from "@/lib/auth";
import { getRecordDetail } from "@/lib/repositories/records";
import {
  getPaymentsByRecord,
  getPaymentSummary,
} from "@/lib/repositories/payments";
import { RecordDetailContent } from "@/components/records/record-detail-content";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function RecordDetailPageContent({ params }: PageProps) {
  await connection();

  const { id } = await params;

  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  const record = await getRecordDetail(id);

  if (!record) {
    notFound();
  }

  const [payments, totalPaid] = await Promise.all([
    getPaymentsByRecord(id),
    getPaymentSummary(id),
  ]);

  return (
    <RecordDetailContent
      record={record}
      payments={payments}
      totalPaid={totalPaid}
    />
  );
}

export default function RecordDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="container mx-auto space-y-4 p-6">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="h-32 animate-pulse rounded-lg bg-muted" />
          <div className="h-48 animate-pulse rounded-lg bg-muted" />
        </main>
      }
    >
      <RecordDetailPageContent params={params} />
    </Suspense>
  );
}
