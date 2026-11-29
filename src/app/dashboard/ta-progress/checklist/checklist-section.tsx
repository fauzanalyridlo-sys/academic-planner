"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  ListChecks,
  Loader2,
  Plus,
  Pencil,
} from "lucide-react";

import { createChecklist, toggleChecklist } from "../checklist-actions";
import { CHECKLIST_CATEGORIES } from "@/lib/checklist-validation";
import DeleteChecklistButton from "./delete-checklist-button";

type ChecklistItem = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  isCompleted: boolean;
  completedAt: Date | null;
  dueDate: Date | null;
  notes: string | null;
};

type ChecklistSectionProps = {
  items: ChecklistItem[];
};

function formatDate(date: Date | null) {
  if (!date) return "Tanpa deadline";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(date));
}

export default function ChecklistSection({
  items,
}: ChecklistSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [isPending, startTransition] = useTransition();

  const completed = items.filter((item) => item.isCompleted).length;
  const total = items.length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "Semua") return items;

    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  function handleToggle(id: string, isCompleted: boolean) {
    startTransition(async () => {
      await toggleChecklist(id, isCompleted);
    });
  }

  return (
    <section className="border-2 border-black bg-white shadow-[6px_6px_0px_#000]">
      <div className="border-b-2 border-black bg-[#B9A0FF] px-5 py-5 sm:px-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ListChecks size={28} />
            <div>
              <h2 className="text-xl font-black">Academic Checklist</h2>
              <p className="mt-1 text-sm font-medium">
                Daftar persiapan akademik dan Tugas Akhir.
              </p>
            </div>
          </div>

          <span className="w-fit border-2 border-black bg-white px-3 py-1 text-sm font-black">
            {completed}/{total} selesai
          </span>
        </div>
      </div>

      <form
        action={createChecklist}
        className="grid gap-4 border-b-2 border-black p-5 sm:grid-cols-2 sm:p-7"
      >
        <label className="grid gap-2 text-sm font-black sm:col-span-2">
          Judul checklist
          <input
            name="title"
            required
            maxLength={150}
            placeholder="Contoh: Menyelesaikan revisi proposal TA"
            className="border-2 border-black bg-[#FFF9EB] px-4 py-3 font-medium outline-none focus:bg-white"
          />
        </label>

        <label className="grid gap-2 text-sm font-black sm:col-span-2">
          Deskripsi
          <textarea
            name="description"
            rows={2}
            maxLength={1000}
            placeholder="Detail tugas atau target yang ingin dicapai..."
            className="resize-y border-2 border-black bg-[#FFF9EB] px-4 py-3 font-medium outline-none focus:bg-white"
          />
        </label>

        <label className="grid gap-2 text-sm font-black">
          Kategori
          <select
            name="category"
            defaultValue="Akademik"
            required
            className="border-2 border-black bg-white px-4 py-3"
          >
            {CHECKLIST_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-2 text-sm font-black">
          Deadline
          <input
            name="dueDate"
            type="date"
            className="border-2 border-black bg-white px-4 py-3"
          />
        </label>

        <label className="grid gap-2 text-sm font-black sm:col-span-2">
          Catatan tambahan
          <textarea
            name="notes"
            rows={2}
            maxLength={5000}
            placeholder="Referensi, informasi, atau catatan pribadi..."
            className="resize-y border-2 border-black bg-[#FFF9EB] px-4 py-3 font-medium outline-none focus:bg-white"
          />
        </label>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 border-2 border-black bg-[#FFE14D] px-5 py-3 font-black shadow-[4px_4px_0px_#000] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
          >
            <Plus size={18} />
            Tambah Checklist
          </button>
        </div>
      </form>

      <div className="border-b-2 border-black bg-[#FFF9EB] p-5 sm:px-7">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-sm font-black uppercase tracking-wide">
            Progres Checklist
          </p>
          <span className="text-xl font-black">{progress}%</span>
        </div>

        <div
          className="h-4 border-2 border-black bg-white"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progres checklist"
        >
          <div
            className="h-full border-r-2 border-black bg-[#B8F56A] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b-2 border-black p-5 sm:px-7">
        {["Semua", ...CHECKLIST_CATEGORIES].map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`border-2 border-black px-3 py-2 text-xs font-black transition-colors ${
              selectedCategory === category
                ? "bg-[#FFE14D]"
                : "bg-white hover:bg-neutral-100"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center border-2 border-black bg-[#FFE14D]">
            <ListChecks size={28} />
          </div>
          <h3 className="text-xl font-black">
            {items.length === 0
              ? "Checklist masih kosong"
              : "Tidak ada checklist di kategori ini"}
          </h3>
          <p className="mt-2 text-sm text-neutral-600">
            {items.length === 0
              ? "Tambahkan daftar persiapanmu agar progres akademik lebih terarah."
              : "Coba pilih kategori lainnya."}
          </p>
        </div>
      ) : (
        <div className="divide-y-2 divide-black">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex items-start gap-4 p-5 sm:px-7"
            >
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleToggle(item.id, !item.isCompleted)}
                aria-label={
                  item.isCompleted
                    ? `Tandai ${item.title} belum selesai`
                    : `Tandai ${item.title} selesai`
                }
                className="mt-1 shrink-0 disabled:cursor-wait disabled:opacity-50"
              >
                {item.isCompleted ? (
                  <CheckCircle2
                    size={25}
                    className="text-green-600"
                    strokeWidth={2.5}
                  />
                ) : (
                  <Circle size={25} strokeWidth={2.5} />
                )}
              </button>

              <div className="min-w-0 flex-1">
                <h3
                  className={`break-words font-black ${
                    item.isCompleted
                      ? "text-neutral-400 line-through"
                      : "text-black"
                  }`}
                >
                  {item.title}
                </h3>

                {item.description && (
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-neutral-600">
                    {item.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="border-2 border-black bg-[#83D8FF] px-2 py-1 text-xs font-black">
                    {item.category}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-600">
                    <CalendarDays size={14} />
                    {formatDate(item.dueDate)}
                  </span>

                  {item.isCompleted && (
                    <span className="text-xs font-black text-green-700">
                      Selesai
                    </span>
                  )}
                </div>

                {item.notes && (
                  <p className="mt-3 border-l-4 border-[#B9A0FF] pl-3 text-xs text-neutral-600">
                    {item.notes}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/dashboard/ta-progress/checklist/${item.id}/edit`}
                  aria-label={`Edit ${item.title}`}
                  className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#FFE14D] hover:bg-yellow-300"
                >
                  <Pencil size={18} />
                </Link>

                <DeleteChecklistButton
                  id={item.id}
                  title={item.title}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {isPending && (
        <div className="flex items-center gap-2 border-t-2 border-black bg-[#FFF9EB] px-5 py-3 text-xs font-bold">
          <Loader2 size={15} className="animate-spin" />
          Memperbarui checklist...
        </div>
      )}
    </section>
  );
}
