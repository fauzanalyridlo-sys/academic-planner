
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { validateIdleSession } from "@/lib/session";
import { createStorageToken } from "@/lib/storage-auth";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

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

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const isSessionValid = await validateIdleSession();

    if (!isSessionValid) {
      return NextResponse.json(
        { success: false, message: "Sesi tidak valid." },
        { status: 401 },
      );
    }

    const session = await auth();
    const userId = session?.user?.id;

    if (typeof userId !== "string" || !userId) {
      return NextResponse.json(
        { success: false, message: "Autentikasi diperlukan." },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!id || id.length > 255) {
      return NextResponse.json(
        { success: false, message: "ID dokumen tidak valid." },
        { status: 400 },
      );
    }

    const document = await prisma.document.findFirst({
      where: {
        id,
        userId,
      },
      select: {
        fileName: true,
        storageKey: true,
        mimeType: true,
      },
    });

    if (!document?.storageKey || !document.fileName) {
      return NextResponse.json(
        { success: false, message: "File dokumen tidak ditemukan." },
        { status: 404 },
      );
    }

    const token = createStorageToken(userId);

    const storageResponse = await fetch(
      `${getStorageApiUrl()}/files/${encodeURIComponent(document.storageKey)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );

    if (storageResponse.status === 404) {
      return NextResponse.json(
        { success: false, message: "File tidak ditemukan di penyimpanan." },
        { status: 404 },
      );
    }

    if (!storageResponse.ok || !storageResponse.body) {
      console.error("Storage download failed:", storageResponse.status);

      return NextResponse.json(
        { success: false, message: "Gagal mengambil file dokumen." },
        { status: 502 },
      );
    }

    const safeFileName = document.fileName
      .replace(/\\/g, "/")
      .split("/")
      .pop()!
      .replace(/[\r\n"]/g, "_");

    const fallbackFileName = safeFileName.replace(/[^\x20-\x7E]/g, "_");
    const mimeType =
      document.mimeType && ALLOWED_MIME_TYPES.has(document.mimeType)
        ? document.mimeType
        : "application/octet-stream";

    return new Response(storageResponse.body, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${fallbackFileName}"; filename*=UTF-8''${encodeURIComponent(safeFileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Document download error:", error);

    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat mengunduh dokumen." },
      { status: 500 },
    );
  }
}
