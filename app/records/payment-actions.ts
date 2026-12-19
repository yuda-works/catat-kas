
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isAuthenticated } from "@/lib/auth";
import { createPayment } from "@/lib/repositories/payments";
import { createPaymentSchema } from "@/lib/validations/payments";

export type PaymentActionState = {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function createPaymentAction(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  const parsed = createPaymentSchema.safeParse({
    record_id: String(formData.get("record_id") ?? ""),
    amount: Number(formData.get("amount")),
    payment_date: String(formData.get("payment_date") ?? ""),
    notes: String(formData.get("notes") ?? "") || null,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Periksa kembali data pembayaran.",
      errors: parsed.error.flatten().fieldErrors as Record<
        string,
        string[]
      >,
    };
  }

  try {
    await createPayment(parsed.data);

    revalidatePath("/");
    revalidatePath("/records");
    revalidatePath(`/records/${parsed.data.record_id}`);

    return {
      success: true,
      message: "Pembayaran berhasil dicatat.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal menyimpan pembayaran.",
    };
  }
}
