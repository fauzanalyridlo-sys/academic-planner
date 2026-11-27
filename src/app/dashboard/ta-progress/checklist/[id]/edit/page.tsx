export const instant = false;

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CalendarDays, Save } from "lucide-react";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateIdleSession } from "@/lib/session";
import { CHECKLIST_CATEGORIES } from "@/lib/checklist-validation";
import { updateChecklist } from "../../../checklist-actions";

type EditChecklistPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditChecklistPage({
  params,
}: EditChecklistPageProps) {
  const isSessionValid = await validateIdleSession();

  if (!isSessionValid) redirect("/login");

  const session = await auth();
  const userId = session?.user?.id;

  if (typeof userId !== "string" || !userId) {
    redirect("/login");
  }

  const { id } = await params;

  const item = await prisma.checklistItem.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!item) notFound();

  const updateChecklistWithId = updateChecklist.bind(null, item.id);

  const dateValue = item.dueDate
    ? new Date(item.dueDate).toISOString().slice(0, 10)
    : "";

  return (
    <main className="min-h-screen bg-[#FFF9EB] px-4 py-10 text-black sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/ta-progress"
          className="mb-8 inline-flex items-center gap-2 font-bold hover:underline"
        >
          <ArrowLeft size={18} />
          Kembali ke TA Progress
        </Link>

        <header className="mb-8">
          <p className="mb-2 text-sm font-black uppercase tracking-[0.2em]">
            Academic Command / TA Progress / Checklist / Edit
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Edit Checklist<span className="text-[#8C6BFF]">.</span>
          </h1>
          <p className="mt-3 text-neutral-700">
            Perbarui detail persiapan akademik dan Tugas Akhirmu.
          </p>
        </header>

        <form
          action={updateChecklistWithId}
          className="space-y-6 border-2 border-black bg-white p-5 shadow-[6px_6px_0px_#000] sm:p-8"
        >
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-black uppercase"
            >
              Judul Checklist <span className="text-red-600">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              maxLength={150}
              defaultValue={item.title}
              className="w-full border-2 border-black bg-[#FFF9EB] px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-[#B9A0FF]"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-black uppercase"
            >
              Deskripsi
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              maxLength={1000}
              defaultValue={item.description ?? ""}
              className="w-full resize-y border-2 border-black bg-[#FFF9EB] px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-[#B9A0FF]"
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-2 block text-sm font-black uppercase"
            >
              Kategori
            </label>
            <select
              id="category"
              name="category"
              required
              defaultValue={item.category}
              className="w-full border-2 border-black bg-[#FFF9EB] px-4 py-3 font-bold outline-none focus:ring-2 focus:ring-[#B9A0FF]"
            >
              {CHECKLIST_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="dueDate"
              className="mb-2 flex items-center gap-2 text-sm font-black uppercase"
            >
              <CalendarDays size={17} />
              Deadline (Opsional)
            </label>
            <input
              id="dueDate"
              name="dueDate"
              type="date"
              defaultValue={dateValue}
              className="w-full border-2 border-black bg-[#FFF9EB] px-4 py-3 font-bold outline-none focus:ring-2 focus:ring-[#B9A0FF]"
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="mb-2 block text-sm font-black uppercase"
            >
              Catatan Tambahan
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={4}
              maxLength={5000}
              defaultValue={item.notes ?? ""}
              className="w-full resize-y border-2 border-black bg-[#FFF9EB] px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-[#B9A0FF]"
            />
          </div>

          <div className="flex flex-col gap-3 border-t-2 border-black pt-6 sm:flex-row">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 border-2 border-black bg-[#B8F56A] px-6 py-3 font-black shadow-[4px_4px_0px_#000] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
              <Save size={19} />
              Simpan Perubahan
            </button>

            <Link
              href="/dashboard/ta-progress"
              className="inline-flex items-center justify-center border-2 border-black bg-white px-6 py-3 font-black hover:bg-neutral-100"
            >
              Batal
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
