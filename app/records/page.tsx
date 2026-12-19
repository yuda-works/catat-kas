
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { RecordsTable } from "@/components/records/records-table";
import { getPeople } from "@/lib/repositories/people";
import { getRecords } from "@/lib/repositories/records";
import { isAuthenticated } from "@/lib/auth";

async function RecordsContent() {
  await connection();

  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  const [records, people] = await Promise.all([
  getRecords(),
  getPeople(),
]);

return <RecordsTable records={records} people={people} />;
}

export default function RecordsPage() {
  return (
    <Suspense
      fallback={
        <main className="space-y-6 p-6">
          <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
          <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
          <div className="h-48 animate-pulse rounded-md bg-muted" />
        </main>
      }
    >
      <RecordsContent />
    </Suspense>
  );
}
