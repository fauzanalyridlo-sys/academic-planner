"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateIdleSession } from "@/lib/session";
import { parseChecklistForm } from "@/lib/checklist-validation";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireUser(): Promise<{ id: string }> {
  const isSessionValid = await validateIdleSession();

  if (!isSessionValid) redirect("/login");

  const session = await auth();
  const userId = session?.user?.id;

  if (typeof userId !== "string" || !userId) {
    redirect("/login");
  }

  return { id: userId };
}

function parseDueDate(value: string | null): Date | null {
  if (!value) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Format tanggal tidak valid.");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("Tanggal tidak valid.");
  }

  return date;
}

function refreshChecklistPages() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/ta-progress");
}

export async function createChecklist(formData: FormData) {
  const user = await requireUser();
  const result = parseChecklistForm(formData);

  if (!result.success) {
    throw new Error("Data checklist tidak valid.");
  }

  await prisma.checklistItem.create({
    data: {
      ...result.data,
      dueDate: parseDueDate(result.data.dueDate),
      userId: user.id,
    },
  });

  refreshChecklistPages();
  redirect("/dashboard/ta-progress");
}

export async function updateChecklist(
  id: string,
  formData: FormData,
) {
  const user = await requireUser();
  const result = parseChecklistForm(formData);

  if (!result.success) {
    throw new Error("Data checklist tidak valid.");
  }

  const existing = await prisma.checklistItem.findFirst({
    where: { id, userId: user.id },
    select: { id: true },
  });

  if (!existing) {
    throw new Error("Checklist tidak ditemukan.");
  }

  await prisma.checklistItem.update({
    where: { id: existing.id },
    data: {
      ...result.data,
      dueDate: parseDueDate(result.data.dueDate),
    },
  });

  refreshChecklistPages();
  redirect("/dashboard/ta-progress");
}

export async function toggleChecklist(
  id: string,
  isCompleted: boolean,
) {
  const user = await requireUser();

  await prisma.checklistItem.updateMany({
    where: { id, userId: user.id },
    data: {
      isCompleted,
      completedAt: isCompleted ? new Date() : null,
    },
  });

  refreshChecklistPages();
}

export async function deleteChecklist(id: string) {
  const user = await requireUser();

  await prisma.checklistItem.deleteMany({
    where: { id, userId: user.id },
  });

  refreshChecklistPages();
}
