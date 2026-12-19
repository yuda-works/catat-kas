
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  List,
  LogOut,
  Plus,
  Users,
  WalletCards,
} from "lucide-react";

import type { Person } from "@/lib/repositories/people";
import { HeaderAddRecord } from "@/components/layout/header-add-record";
import { Button } from "@/components/ui/button";

export function AppHeader({ people }: { people: Person[] }) {
  const pathname = usePathname();

  const isDashboard = pathname === "/";
  const isPeople = pathname.startsWith("/people");

  return (
    <header className="sticky top-0 z-50 border-b bg-background text-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <WalletCards className="size-5" />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-bold">CatatKas</p>
            <p className="text-[10px] text-muted-foreground">
              Pencatatan Utang & Piutang
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-lg p-1">
          <Button
            asChild
            size="sm"
            variant={isDashboard ? "default" : "ghost"}
          >
            <Link
              href="/"
              aria-current={isDashboard ? "page" : undefined}
            >
              <LayoutDashboard className="size-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant={pathname.startsWith("/records") ? "default" : "ghost"}
          >
            <Link
              href="/records"
              aria-current={pathname.startsWith("/records") ? "page" : undefined}
            >
              <List className="size-4" />
              <span className="hidden sm:inline">Daftar Catatan</span>
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant={isPeople ? "default" : "ghost"}
          >
            <Link
              href="/people"
              aria-current={isPeople ? "page" : undefined}
            >
              <Users className="size-4" />
              <span className="hidden sm:inline">Pihak</span>
            </Link>
          </Button>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <HeaderAddRecord people={people} />

          <form action="/logout" method="POST">
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              title="Keluar"
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
