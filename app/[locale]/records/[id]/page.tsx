import { notFound } from "next/navigation"
import { connection } from "next/server"
import { getLocale } from "next-intl/server"
import { Suspense } from "react"

import { RecordDetailContent } from "@/components/records/record-detail-content"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import {
  getPaymentsByRecord,
  getPaymentSummary,
} from "@/lib/repositories/payments"
import { getPeople } from "@/lib/repositories/people"
import { getRecordDetail } from "@/lib/repositories/records"

type PageProps = {
  params: Promise<{ id: string }>
}

async function RecordDetailPageContent({ params }: PageProps) {
  await connection()

  const { id } = await params

  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }

  const record = await getRecordDetail(id)

  if (!record) {
    notFound()
  }

  const [payments, totalPaid, people] = await Promise.all([
    getPaymentsByRecord(id),
    getPaymentSummary(id),
    getPeople(),
  ])

  return (
    <RecordDetailContent
      record={record}
      payments={payments}
      totalPaid={totalPaid}
      people={people}
    />
  )
}

export default function RecordDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
          <div className="bg-muted h-8 w-48 animate-pulse rounded" />
          <div className="bg-muted h-32 animate-pulse rounded-lg" />
          <div className="bg-muted h-48 animate-pulse rounded-lg" />
        </main>
      }
    >
      <RecordDetailPageContent params={params} />
    </Suspense>
  )
}
