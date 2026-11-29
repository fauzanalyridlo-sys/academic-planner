
export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateIdleSession } from "@/lib/session";
import DocumentForm from "../document-form";

export default async function NewDocumentPage() {
  const isSessionValid = await validateIdleSession();

  if (!isSessionValid) redirect("/login");

  const session = await auth();
  const userId = session?.user?.id;

  if (typeof userId !== "string" || !userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) redirect("/login");

  return (
    <main className="min-h-screen bg-[#FFF9EB] px-4 py-8 text-black sm:px-8 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/documents"
          className="mb-8 inline-flex items-center gap-2 font-bold hover:underline"
        >
          <ArrowLeft size={18} />
          Kembali ke Documents
        </Link>

        <header className="mb-8">
          <p className="mb-2 text-sm font-black uppercase tracking-[0.2em]">
            Academic Command / Documents / New
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
            New Document<span className="text-[#83D8FF]">.</span>
          </h1>
          <p className="mt-3 text-sm text-neutral-700 sm:text-base">
            Simpan dokumen akademik, magang, dan persiapan tugas akhirmu.
          </p>
        </header>

        <DocumentForm />

        <p className="mt-6 text-center text-xs font-bold text-neutral-500">
          ACADEMIC PLANNER · KEEP YOUR DOCUMENTS ORGANIZED.
        </p>
      </div>
    </main>
  );
}
