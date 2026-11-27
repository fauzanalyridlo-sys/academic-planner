
export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Clock3,
  Download,
  FileText,
  Plus,
} from "lucide-react";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateIdleSession } from "@/lib/session";
import ConfirmDeleteDialog from "@/components/confirm-delete-dialog";
import { deleteDocument } from "./actions";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function formatFileSize(size: number | null) {
  if (!size) return "Ukuran tidak diketahui";

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export default async function DocumentsPage() {
  const isSessionValid = await validateIdleSession();

  if (!isSessionValid) redirect("/login");

  const session = await auth();
  const userId = session?.user?.id;

  if (typeof userId !== "string" || !userId) {
    redirect("/login");
  }

  const documents = await prisma.document.findMany({
    where: { userId },
    orderBy: [{ updatedAt: "desc" }],
  });

  const totalDocuments = documents.length;
  const completedDocuments = documents.filter(
    (document) => document.isCompleted,
  ).length;
  const pendingDocuments = totalDocuments - completedDocuments;

  return (
    <main className="min-h-screen bg-[#FFF9EB] px-4 py-8 text-black sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 font-bold hover:underline"
        >
          <ArrowLeft size={18} />
          Kembali ke Dashboard
        </Link>

        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-black uppercase tracking-[0.2em]">
              Academic Command / Documents
            </p>
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
              My Documents<span className="text-[#83D8FF]">.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm text-neutral-700 sm:text-base">
              Kelola dokumen akademik, administrasi, magang, dan persiapan
              tugas akhirmu dalam satu tempat.
            </p>
          </div>

          <Link
            href="/dashboard/documents/new"
            className="inline-flex items-center justify-center gap-2 border-2 border-black bg-[#FFE14D] px-5 py-3 font-black shadow-[4px_4px_0px_#000] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
          >
            <Plus size={20} />
            Tambah Dokumen
          </Link>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <StatCard
            label="TOTAL DOKUMEN"
            value={totalDocuments}
            color="bg-white"
          />
          <StatCard
            label="SELESAI"
            value={completedDocuments}
            color="bg-[#83D8FF]"
          />
          <StatCard
            label="BELUM SELESAI"
            value={pendingDocuments}
            color="bg-[#FFE14D]"
          />
        </section>

        {documents.length === 0 ? (
          <section className="border-2 border-black bg-white px-6 py-16 text-center shadow-[6px_6px_0px_#000]">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center border-2 border-black bg-[#83D8FF]">
              <FileText size={32} />
            </div>

            <h2 className="text-2xl font-black">Belum ada dokumen!</h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
              Mulai rapikan dokumen akademik dan file pentingmu dengan
              mengunggah dokumen pertama.
            </p>

            <Link
              href="/dashboard/documents/new"
              className="mt-6 inline-flex items-center gap-2 border-2 border-black bg-[#FFE14D] px-5 py-3 font-black shadow-[4px_4px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
            >
              <Plus size={18} />
              Unggah Dokumen Pertama
            </Link>
          </section>
        ) : (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((document) => (
              <article
                key={document.id}
                className="flex min-h-64 flex-col border-2 border-black bg-white shadow-[6px_6px_0px_#000]"
              >
                <div className="flex items-start justify-between gap-3 border-b-2 border-black px-5 py-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-black bg-[#83D8FF]">
                      <FileText size={20} />
                    </div>

                    <h2 className="break-words text-lg font-black">
                      {document.title}
                    </h2>
                  </div>

                  <span
                    className={`shrink-0 border-2 border-black px-2 py-1 text-xs font-black ${
                      document.isCompleted
                        ? "bg-[#B8F2C2]"
                        : "bg-[#FFE14D]"
                    }`}
                  >
                    {document.isCompleted ? "SELESAI" : "PENDING"}
                  </span>
                </div>

                <div className="flex-1 space-y-3 px-5 py-4">
                  <span className="inline-block border-2 border-black bg-[#E9E1FF] px-2 py-1 text-xs font-black">
                    {document.category}
                  </span>

                  <p className="break-all text-sm font-bold text-neutral-700">
                    {document.fileName || "File belum tersedia"}
                  </p>

                  <p className="text-xs text-neutral-500">
                    {formatFileSize(document.fileSize)}
                  </p>

                  {document.description && (
                    <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm text-neutral-600">
                      {document.description}
                    </p>
                  )}
                </div>

                <div className="border-t-2 border-black px-5 py-3">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500">
                    <Clock3 size={13} />
                    Diperbarui {formatDate(document.updatedAt)}
                  </span>

                  <div className="mt-4 flex items-center gap-2">
                    {document.storageKey && (
                      <Link
                        href={`/api/documents/${document.id}/download`}
                        aria-label={`Unduh ${document.title}`}
                        title="Unduh dokumen"
                        className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#83D8FF] hover:bg-[#B9A0FF]"
                      >
                        <Download size={17} />
                      </Link>
                    )}

                    <form>
                      <ConfirmDeleteDialog
                        formAction={deleteDocument.bind(null, document.id)}
                        buttonLabel="Hapus Dokumen"
                        title="Hapus dokumen ini?"
                        description={`Dokumen "${document.title}" beserta file penyimpanannya akan dihapus permanen.`}
                      />
                    </form>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        <p className="mt-8 text-center text-xs font-bold text-neutral-500">
          ACADEMIC PLANNER · KEEP YOUR DOCUMENTS ORGANIZED.
        </p>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div
      className={`border-2 border-black p-5 shadow-[4px_4px_0px_#000] ${color}`}
    >
      <p className="text-xs font-black tracking-wider">{label}</p>
      <p className="mt-3 text-4xl font-black">{value}</p>
    </div>
  );
}
