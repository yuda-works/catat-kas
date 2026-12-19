
import { z } from "zod";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }, "Tanggal tidak valid.");

export const recordTypeSchema = z.enum(["debt", "receivable"]);

export const createRecordSchema = z.object({
  person_id: z.string().uuid("Pihak tidak valid."),
  type: recordTypeSchema,
  title: z
    .string()
    .trim()
    .min(1, "Judul catatan wajib diisi.")
    .max(150, "Judul maksimal 150 karakter."),
  total_amount: z
    .number()
    .finite("Nominal tidak valid.")
    .int("Nominal harus berupa bilangan bulat.")
    .positive("Nominal harus lebih besar dari nol.")
    .max(9999999999999, "Nominal terlalu besar."),
  transaction_date: dateSchema,
  due_date: dateSchema.nullable().optional(),
  notes: z
    .string()
    .trim()
    .max(1000, "Catatan maksimal 1.000 karakter.")
    .nullable()
    .optional(),
});

export const updateRecordSchema = z.object({
  person_id: z.string().uuid("Pihak tidak valid.").optional(),
  type: recordTypeSchema.optional(),
  title: z
    .string()
    .trim()
    .min(1, "Judul catatan wajib diisi.")
    .max(150, "Judul maksimal 150 karakter.")
    .optional(),
  transaction_date: dateSchema.optional(),
  due_date: dateSchema.nullable().optional(),
  notes: z
    .string()
    .trim()
    .max(1000, "Catatan maksimal 1.000 karakter.")
    .nullable()
    .optional(),
});

export type CreateRecordInput = z.infer<typeof createRecordSchema>;
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>;
export type RecordType = z.infer<typeof recordTypeSchema>;
