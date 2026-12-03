import { validateIdleSession } from "@/lib/session";
import { connection } from "next/server";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  CalendarDays,
  CheckSquare,
  FileText,
  GraduationCap,
  NotebookPen,
  Plus,
  Target,
} from "lucide-react";

export const instant = false;

export default async function DashboardPage() {
  await connection();

  const isSessionValid = await validateIdleSession();

if (!isSessionValid) {
  redirect("/login");
}

  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;

if (!userId) {
  redirect("/login");
}

const [
  tasks,
  milestones,
  totalChecklistItems,
  completedChecklistItems,
] = await Promise.all([
  prisma.task.findMany({
    where: { userId },
    orderBy: [
      { dueDate: "asc" },
      { createdAt: "desc" },
    ],
  }),
  prisma.tAMilestone.findMany({
    where: { userId },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "asc" },
    ],
  }),
  prisma.checklistItem.count({
    where: { userId },
  }),
  prisma.checklistItem.count({
    where: { userId, isCompleted: true },
  }),
]);

const checklistProgress =
  totalChecklistItems === 0
    ? 0
    : Math.round((completedChecklistItems / totalChecklistItems) * 100);

const totalMilestones = milestones.length;

const completedMilestones = milestones.filter(
  (milestone) => milestone.status === "COMPLETED"
).length;

const taProgress =
  totalMilestones === 0
    ? 0
    : Math.round((completedMilestones / totalMilestones) * 100);

const nextMilestone = milestones.find(
  (milestone) => milestone.status !== "COMPLETED"
);

const totalTasks = tasks.length;
const completedTasks = tasks.filter(
  (task) => task.status === "DONE"
).length;
const inProgressTasks = tasks.filter(
  (task) => task.status === "IN_PROGRESS"
).length;
const todoTasks = tasks.filter(
  (task) => task.status === "TODO"
).length;

const stats = [
  {
    label: "Total Tasks",
    value: String(totalTasks).padStart(2, "0"),
    detail: "Seluruh tugas yang tercatat",
    color: "bg-[#FFE14D]",
    icon: CheckSquare,
  },
  {
    label: "Completed",
    value: String(completedTasks).padStart(2, "0"),
    detail: "Tugas terselesaikan",
    color: "bg-[#B8F56A]",
    icon: Target,
  },
  {
    label: "In Progress",
    value: String(inProgressTasks).padStart(2, "0"),
    detail: "Tugas sedang dikerjakan",
    color: "bg-[#83D8FF]",
    icon: CalendarDays,
  },
  {
    label: "To Do",
    value: String(todoTasks).padStart(2, "0"),
    detail: "Tugas belum dimulai",
    color: "bg-[#B9A0FF]",
    icon: GraduationCap,
  },
];

const upcomingTasks = tasks
  .filter((task) => task.status !== "DONE")
  .slice(0, 3);

  return (
    <main className="min-h-screen p-5 sm:p-8 lg:p-10">

          <header className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-widest text-gray-500">
                Personal academic workspace
              </p>

              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                Dashboard<span className="text-[#7651E8]">.</span>
              </h2>

              <p className="mt-2 text-sm text-gray-600 sm:text-base">
                Atur progres kuliahmu, satu langkah dalam satu waktu.
              </p>
            </div>

            <Link
              href="/dashboard/tasks/new"
              className="inline-flex items-center justify-center gap-2 self-start border-[3px] border-black bg-[#FFE14D] px-5 py-3 font-black shadow-[4px_4px_0px_#000] transition-transform hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_#000] sm:self-auto"
            >
              <Plus size={20} strokeWidth={3} />
              New task
            </Link>
          </header>

          <section className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.label}
                  className="border-[3px] border-black bg-white p-5 shadow-[5px_5px_0px_#000]"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm font-bold">{stat.label}</span>

                    <div className={`border-2 border-black p-2 ${stat.color}`}>
                      <Icon size={20} strokeWidth={2.5} />
                    </div>
                  </div>

                  <p className="text-4xl font-black tracking-tight">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-xs font-medium text-gray-500">
                    {stat.detail}
                  </p>
                </article>
              );
            })}
          </section>

          <section className="mb-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <article className="border-[3px] border-black bg-white p-6 shadow-[5px_5px_0px_#000] sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">
                    Stay on track
                  </p>

                  <h3 className="mt-2 text-2xl font-black">
                    Priority tasks
                  </h3>
                </div>

                <CheckSquare size={27} strokeWidth={2.5} />
              </div>

              <div className="space-y-4">
                {upcomingTasks.length > 0 ? (
  <div className="space-y-4">
    {upcomingTasks.map((task, index) => {
      const priorityColor =
        task.priority === "HIGH"
          ? "bg-[#FF9B9B]"
          : task.priority === "MEDIUM"
            ? "bg-[#FFE14D]"
            : "bg-[#B8F56A]";

      const statusLabel =
        task.status === "DONE"
          ? "Selesai"
          : task.status === "IN_PROGRESS"
            ? "Sedang dikerjakan"
            : "Belum dikerjakan";

      const deadline = task.dueDate
        ? new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          }).format(task.dueDate)
        : "Belum ada deadline";

      return (
        <Link
          key={task.id}
          href={`/dashboard/tasks/${task.id}/edit`}
          className="flex items-start gap-4 border-2 border-black p-4 transition-transform hover:-translate-y-0.5"
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 border-black font-black ${priorityColor}`}
          >
            {String(index + 1).padStart(2, "0")}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="font-black">{task.title}</h4>

            <p className="mt-1 text-xs font-bold uppercase tracking-wide text-gray-500">
              {statusLabel} · Prioritas {task.priority}
            </p>

            <p className="mt-3 text-xs font-medium text-gray-600">
              Deadline: {deadline}
            </p>
          </div>
        </Link>
      );
    })}
  </div>
) : (
  <div className="border-2 border-dashed border-black p-6 text-center">
    <p className="font-black">Belum ada tugas aktif.</p>
    <p className="mt-2 text-sm text-gray-600">
      Tambahkan tugas baru agar progres akademikmu bisa dipantau.
    </p>
    <Link
      href="/dashboard/tasks/new"
      className="mt-4 inline-block border-2 border-black bg-[#FFE14D] px-4 py-2 font-black shadow-[3px_3px_0px_#000]"
    >
      + Tambah tugas
    </Link>
  </div>
)}
              </div>

              <p className="mt-5 text-xs text-gray-500">
                Contoh tampilan — data tugas belum terhubung ke database.
              </p>
            </article>

            <article className="border-[3px] border-black bg-[#B9A0FF] p-6 shadow-[5px_5px_0px_#000] sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest">
                    Final year project
                  </p>

                  <h3 className="mt-2 text-2xl font-black">TA Progress</h3>
                </div>

                <GraduationCap size={30} strokeWidth={2.5} />
              </div>

              <div className="mb-5 border-[3px] border-black bg-white p-5">
                <div className="mb-3 flex items-end justify-between">
                  <span className="text-sm font-bold">Overall progress</span>
                  <span className="text-3xl font-black">{taProgress}%</span>
                </div>

                <div
  className="h-5 border-2 border-black bg-white"
  role="progressbar"
  aria-label="Progres tugas akhir"
  aria-valuenow={taProgress}
  aria-valuemin={0}
  aria-valuemax={100}
>
  <div
    className="h-full border-r-2 border-black bg-[#B8F56A] transition-all"
    style={{ width: `${taProgress}%` }}
  />
</div>
              </div>

              <p className="mb-5 text-sm font-medium leading-relaxed">
                Persiapkan topik, persyaratan akademik, dokumen, dan jadwal
                bimbinganmu dari satu tempat.
              </p>

              <div className="border-2 border-black bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Next milestone
                </p>

                <p className="mt-2 font-black">
  {nextMilestone
    ? nextMilestone.title
    : totalMilestones === 0
      ? "Belum ada milestone"
      : "Semua milestone selesai!"}
</p>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm font-bold">
  <span>Total milestone</span>
  <span>
    {completedMilestones}/{totalMilestones} selesai
  </span>
</div>

<Link
  href="/dashboard/ta-progress"
  className="mt-5 flex items-center justify-center border-2 border-black bg-[#FFE14D] px-4 py-3 font-black shadow-[4px_4px_0px_#000] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_#000]"
>
  Kelola TA Progress →
</Link>
            </article>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <article className="border-[3px] border-black bg-[#83D8FF] p-6 shadow-[5px_5px_0px_#000]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest">
                    Keep everything organized
                  </p>

                  <h3 className="mt-3 text-2xl font-black">
                    Your academic notes.
                  </h3>

                  <p className="mt-3 max-w-sm text-sm leading-relaxed">
                    Simpan ide, materi, hasil diskusi, dan catatan bimbingan
                    supaya mudah ditemukan kembali.
                  </p>
                </div>

                <NotebookPen size={30} strokeWidth={2.5} />
              </div>
            </article>

            <Link
              href="/dashboard/ta-progress"
              className="block border-[3px] border-black bg-[#B8F56A] p-6 text-black shadow-[5px_5px_0px_#000] transition hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0px_#000]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest">
                    Ready for the next step
                  </p>

                  <h3 className="mt-3 text-2xl font-black">
                    Academic checklist.
                  </h3>

                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-3 text-sm font-bold">
                      <span>{completedChecklistItems}/{totalChecklistItems} tugas selesai</span>
                      <span>{checklistProgress}%</span>
                    </div>

                    <div
                      className="mt-2 h-3 overflow-hidden border-2 border-black bg-white"
                      role="progressbar"
                      aria-label="Academic checklist progress"
                      aria-valuenow={checklistProgress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full bg-[#7651E8] transition-all"
                        style={{ width: `${checklistProgress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs font-medium">
                      {totalChecklistItems === 0
                        ? "Belum ada checklist. Mulai susun persiapanmu!"
                        : checklistProgress === 100
                          ? "Semua checklist berhasil diselesaikan!"
                          : "Terus lanjutkan progres persiapanmu."}
                    </p>
                  </div>

                  <p className="mt-5 text-sm font-black">
                    Buka checklist →
                  </p>
                </div>

                <FileText size={30} strokeWidth={2.5} />
              </div>
            </Link>
            </section>

          <footer className="mt-10 border-t-2 border-black pt-5 text-xs font-bold text-gray-500">
            RD © 2026 · PLAN SMARTER, FINISH STRONGER.
          </footer>
    </main>
  );
}
