
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PeopleTable } from "@/components/people/people-table";
import { getPeople } from "@/lib/repositories/people";
import { isAuthenticated } from "@/lib/auth";

import { Button } from "@/components/ui/button";

async function PeopleContent() {
  await connection();

  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  const people = await getPeople();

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
            Daftar Pihak
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola data orang atau pihak yang terlibat dalam catatan keuangan.
          </p>
        </div>
      </div>

      <PeopleTable people={people} />
    </main>
  );
}

export default function PeoplePage() {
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
      <PeopleContent />
    </Suspense>
  );
}
