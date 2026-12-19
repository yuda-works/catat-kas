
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

export const createPaymentSchema = z.object({
  record_id: z.string().uuid("Catatan tidak valid."),
  amount: z
    .number()
    .finite("Nominal tidak valid.")
    .int("Nominal harus berupa bilangan bulat.")
    .positive("Pembayaran harus lebih besar dari nol.")
    .max(9999999999999, "Nominal terlalu besar."),
  payment_date: dateSchema,
  notes: z
    .string()
    .trim()
    .max(1000, "Catatan maksimal 1.000 karakter.")
    .nullable()
    .optional(),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
