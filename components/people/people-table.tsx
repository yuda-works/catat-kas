
"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";

import { deletePersonAction } from "@/app/people/actions";
import { PeopleDialog } from "@/components/people/people-dialog";
import type { Person } from "@/lib/repositories/people";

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

type PeopleTableProps = {
  people: Person[];
};

export function PeopleTable({ people }: PeopleTableProps) {
  const router = useRouter();

  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredPeople = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return people;

    return people.filter((person) =>
      person.name.toLowerCase().includes(keyword),
    );
  }, [people, search]);

  function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus pihak ini?",
    );

    if (!confirmed) return;

    const formData = new FormData();
    formData.set("id", id);

    startTransition(async () => {
      const result = await deletePersonAction(formData);

      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message ?? "Gagal menghapus pihak.");
      }
    });
  }

  function handleAdd() {
    setSelectedPerson(null);
    setDialogOpen(true);
  }

  function handleEdit(person: Person) {
    setSelectedPerson(person);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama pihak..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <Button onClick={handleAdd}>Tambah Pihak</Button>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {search.trim()
            ? `${filteredPeople.length} dari ${people.length} pihak`
            : `${people.length} pihak terdaftar`}
        </p>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama</TableHead>
              <TableHead>Nomor Telepon</TableHead>
              <TableHead>Catatan</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredPeople.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  {search.trim()
                    ? "Pihak yang dicari tidak ditemukan."
                    : "Belum ada data pihak."}
                </TableCell>
              </TableRow>
            ) : (
              filteredPeople.map((person) => (
                <TableRow key={person.id}>
                  <TableCell className="font-medium">
                    {person.name}
                  </TableCell>
                  <TableCell>{person.phone || "-"}</TableCell>
                  <TableCell className="max-w-xs truncate">
                    {person.notes || "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(person)}
                      >
                        Edit
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleDelete(person.id)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PeopleDialog
        person={selectedPerson}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
