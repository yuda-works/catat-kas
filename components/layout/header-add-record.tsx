
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import type { Person } from "@/lib/repositories/people";
import { RecordDialog } from "@/components/records/record-dialog";
import { Button } from "@/components/ui/button";

type HeaderAddRecordProps = {
  people: Person[];
};

export function HeaderAddRecord({ people }: HeaderAddRecordProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        <span className="hidden sm:inline">Tambah Catatan</span>
      </Button>

      <RecordDialog
        people={people}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
