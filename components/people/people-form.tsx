
"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import {
  createPersonAction,
  updatePersonAction,
  type PersonActionState,
} from "@/app/people/actions";
import type { Person } from "@/lib/repositories/people";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: PersonActionState = {};

export function PeopleForm({
  person,
  onSuccess,
}: {
  person: Person | null;
  onSuccess: () => void;
}) {
  const action = person ? updatePersonAction : createPersonAction;

  const [state, formAction, isPending] = useActionState(
    action,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.message);
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {person && <input type="hidden" name="id" value={person.id} />}

      <div className="space-y-2">
        <Label htmlFor="name">Nama pihak</Label>
        <Input
          id="name"
          name="name"
          placeholder="Masukkan nama pihak"
          defaultValue={person?.name ?? ""}
          required
        />
        {state.errors?.name && (
          <p className="text-sm text-destructive">
            {state.errors.name[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Nomor telepon</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="Masukkan nomor telepon"
          defaultValue={person?.phone ?? ""}
        />
        {state.errors?.phone && (
          <p className="text-sm text-destructive">
            {state.errors.phone[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Catatan</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Catatan tambahan (opsional)"
          defaultValue={person?.notes ?? ""}
          rows={3}
        />
        {state.errors?.notes && (
          <p className="text-sm text-destructive">
            {state.errors.notes[0]}
          </p>
        )}
      </div>

      {state.message && !state.success && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onSuccess}
          disabled={isPending}
        >
          Batal
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending
            ? "Menyimpan..."
            : person
              ? "Simpan Perubahan"
              : "Tambah Pihak"}
        </Button>
      </div>
    </form>
  );
}
