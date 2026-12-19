
"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import {
  createRecordAction,
  type RecordActionState,
} from "@/app/records/actions";
import type { Person } from "@/lib/repositories/people";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RecordFormProps = {
  people: Person[];
  onSuccess: () => void;
};

const initialState: RecordActionState = {};

export function RecordForm({ people, onSuccess }: RecordFormProps) {
  const [state, formAction, isPending] = useActionState(
    createRecordAction,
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
      <div className="space-y-2">
        <Label htmlFor="person_id">Pihak</Label>
        <Select name="person_id" required>
          <SelectTrigger id="person_id">
            <SelectValue placeholder="Pilih pihak" />
          </SelectTrigger>
          <SelectContent>
            {people.map((person) => (
              <SelectItem key={person.id} value={person.id}>
                {person.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.errors?.person_id && (
          <p className="text-sm text-destructive">
            {state.errors.person_id[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Jenis catatan</Label>
        <Select name="type" defaultValue="debt">
          <SelectTrigger id="type">
            <SelectValue placeholder="Pilih jenis catatan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="debt">Utang</SelectItem>
            <SelectItem value="receivable">Piutang</SelectItem>
          </SelectContent>
        </Select>
        {state.errors?.type && (
          <p className="text-sm text-destructive">
            {state.errors.type[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Judul catatan</Label>
        <Input
          id="title"
          name="title"
          placeholder="Contoh: Pinjaman modal"
          required
        />
        {state.errors?.title && (
          <p className="text-sm text-destructive">
            {state.errors.title[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="total_amount">Nominal (Rp)</Label>
        <Input
          id="total_amount"
          name="total_amount"
          type="number"
          min="1"
          step="1"
          placeholder="5000000"
          required
        />
        {state.errors?.total_amount && (
          <p className="text-sm text-destructive">
            {state.errors.total_amount[0]}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="transaction_date">Tanggal transaksi</Label>
          <Input
            id="transaction_date"
            name="transaction_date"
            type="date"
            defaultValue={new Date().toLocaleDateString("en-CA")}
            required
          />
          {state.errors?.transaction_date && (
            <p className="text-sm text-destructive">
              {state.errors.transaction_date[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="due_date">Jatuh tempo (opsional)</Label>
          <Input id="due_date" name="due_date" type="date" />
          {state.errors?.due_date && (
            <p className="text-sm text-destructive">
              {state.errors.due_date[0]}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Catatan tambahan</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Tambahkan keterangan jika diperlukan..."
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
          {isPending ? "Menyimpan..." : "Simpan Catatan"}
        </Button>
      </div>
    </form>
  );
}
