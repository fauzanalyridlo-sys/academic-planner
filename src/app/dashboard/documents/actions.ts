
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateIdleSession } from "@/lib/session";
import { createStorageToken } from "@/lib/storage-auth";
import { parseDocumentForm } from "@/lib/document-validation";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_FILE_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx":
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

type UploadedFile = {
  storageKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
};

async function requireUser(): Promise<{ id: string }> {
  const isSessionValid = await validateIdleSession();

  if (!isSessionValid) redirect("/login");

  const session = await auth();
  const userId = session?.user?.id;

  if (typeof userId !== "string" || userId.length === 0) {
    redirect("/login");
  }

  return { id: userId };
}

function getStorageApiUrl(): string {
  const value = process.env.STORAGE_API_URL;

  if (!value) {
    throw new Error("STORAGE_API_URL belum dikonfigurasi.");
  }

  const url = new URL(value);

  if (
    process.env.NODE_ENV === "production" &&
    url.protocol !== "https:"
  ) {
    throw new Error("Storage API wajib menggunakan HTTPS.");
  }

  return url.origin;
}

function validateUploadedFile(file: UploadedFile): boolean {
  if (
    typeof file.storageKey !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      file.storageKey,
    )
  ) {
    return false;
  }

  if (
    typeof file.fileName !== "string" ||
    file.fileName.length === 0 ||
    file.fileName.length > 255
  ) {
    return false;
  }

  if (
    !Number.isInteger(file.fileSize) ||
    file.fileSize < 1 ||
    file.fileSize > MAX_FILE_SIZE
  ) {
    return false;
  }

  const safeName = file.fileName.replace(/\\/g, "/").split("/").pop() ?? "";
  const extension = safeName.slice(safeName.lastIndexOf(".")).toLowerCase();

  return (
    safeName.length > 0 &&
    ALLOWED_FILE_TYPES[extension] === file.mimeType
  );
}

export async function createDocument(
  formData: FormData,
  uploadedFile: UploadedFile,
) {
const user = await requireUser();

console.log("[DOCUMENT] createDocument dipanggil");

const parsed = parseDocumentForm(formData);

console.log("[DOCUMENT] Validasi:", parsed.success);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Data dokumen tidak valid.",
    };
  }

  if (!validateUploadedFile(uploadedFile)) {
    return {
      success: false,
      message: "Informasi file tidak valid.",
    };
  }

  const fileName = uploadedFile.fileName.replace(/\\/g, "/").split("/").pop();

  try {
    await prisma.document.create({
      data: {
        ...parsed.data,
        fileName,
        storageKey: uploadedFile.storageKey,
        fileSize: uploadedFile.fileSize,
        mimeType: uploadedFile.mimeType,
        userId: user.id,
      },
    });

    revalidatePath("/dashboard/documents");

    return {
      success: true,
      message: "Dokumen berhasil disimpan.",
    };
  } catch (error) {
    console.error("Create document error:", error);

    // Bersihkan file VPS jika penyimpanan metadata gagal.
    try {
      const token = createStorageToken(user.id);

      await fetch(
        `${getStorageApiUrl()}/files/${encodeURIComponent(uploadedFile.storageKey)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
      );
    } catch (cleanupError) {
      console.error("Storage cleanup error:", cleanupError);
    }

    return {
      success: false,
      message: "Gagal menyimpan data dokumen.",
    };
  }
}

export async function deleteDocument(
  id: string,
  formData: FormData,
): Promise<void> {
  void formData;
  const user = await requireUser();

  if (typeof id !== "string" || id.length === 0) {
    throw new Error("ID dokumen tidak valid.");
  }

  const document = await prisma.document.findFirst({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!document) {
    throw new Error("Dokumen tidak ditemukan.");
  }

  try {
    if (document.storageKey) {
      const token = createStorageToken(user.id);

      const response = await fetch(
        `${getStorageApiUrl()}/files/${encodeURIComponent(document.storageKey)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
      );

      if (!response.ok && response.status !== 404) {
        throw new Error(`Storage API error: ${response.status}`);
      }
    }

    await prisma.document.deleteMany({
      where: {
        id,
        userId: user.id,
      },
    });

    revalidatePath("/dashboard/documents");
  } catch (error) {
    console.error("Delete document error:", error);
    throw new Error("Gagal menghapus dokumen dari penyimpanan.");
  }
}
