
import Link from "next/link";
import {
  LayoutDashboard,
  List,
  LogOut,
  Plus,
  WalletCards,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white text-neutral-900">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <WalletCards className="size-5" />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-bold">CatatKas</p>
            <p className="text-[10px] text-neutral-500">
              Pencatatan Hutang & Tagihan
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-lg p-1">
          <Button
            asChild
            size="sm"
            className="bg-blue-600 text-white shadow-sm hover:bg-blue-700"
          >
            <Link href="/">
              <LayoutDashboard className="size-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled
            className="text-neutral-500"
          >
            <List className="size-4" />
            <span className="hidden sm:inline">Daftar Catatan</span>
          </Button>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" disabled className="opacity-60">
            <Plus className="size-4" />
            <span className="hidden sm:inline">Tambah Catatan</span>
          </Button>

          <form action="/logout" method="POST">
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              title="Keluar"
              // className="text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
