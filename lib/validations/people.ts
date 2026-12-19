
import { z } from "zod";

export const personSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(100, "Nama maksimal 100 karakter."),

  phone: z
    .string()
    .trim()
    .max(30, "Nomor telepon maksimal 30 karakter.")
    .optional()
    .transform((value) => value || null),

  notes: z
    .string()
    .trim()
    .max(1000, "Catatan maksimal 1.000 karakter.")
    .optional()
    .transform((value) => value || null),
});

export type PersonInput = z.input<typeof personSchema>;
export type PersonData = z.output<typeof personSchema>;
