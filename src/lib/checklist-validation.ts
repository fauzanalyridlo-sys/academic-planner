import { z } from "zod";

export const CHECKLIST_CATEGORIES = [
  "Akademik",
  "Administrasi",
  "Dokumen",
  "Persiapan TA",
  "Lainnya",
] as const;

export const checklistSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul checklist wajib diisi.")
    .max(150, "Judul maksimal 150 karakter."),

  description: z
    .string()
    .trim()
    .max(1000, "Deskripsi maksimal 1.000 karakter.")
    .optional()
    .transform((value) => value || null),

  category: z.enum(CHECKLIST_CATEGORIES),

  dueDate: z
    .string()
    .optional()
    .transform((value) => value || null),

  notes: z
    .string()
    .trim()
    .max(5000, "Catatan maksimal 5.000 karakter.")
    .optional()
    .transform((value) => value || null),
});

export function parseChecklistForm(formData: FormData) {
  return checklistSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    category: formData.get("category"),
    dueDate: formData.get("dueDate") ?? "",
    notes: formData.get("notes") ?? "",
  });
}
