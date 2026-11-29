
"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FileUp, Save, Upload, X } from "lucide-react";

import { createDocument } from "./actions";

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

export default function DocumentForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleFileChange(file: File | null) {
    setError("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const extension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!ALLOWED_FILE_TYPES[extension]) {
      setError("Format file harus PDF, DOC, DOCX, XLS, atau XLSX.");
      setSelectedFile(null);
      return;
    }

    if (file.type !== ALLOWED_FILE_TYPES[extension]) {
      setError("Tipe file tidak sesuai dengan format file.");
      setSelectedFile(null);
      return;
    }

    if (file.size < 1 || file.size > MAX_FILE_SIZE) {
      setError("Ukuran file harus lebih dari 0 dan maksimal 10 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  }

  async function handleSubmit(formElement: HTMLFormElement) {
    setError("");

    console.log(
      "[CLIENT] selectedFile:",
      selectedFile?.name ?? "NULL",
    );

    if (!selectedFile) {
      setError("Pilih file dokumen terlebih dahulu.");
      return;
    }

    const storageUrl = process.env.NEXT_PUBLIC_STORAGE_API_URL;

    if (!storageUrl) {
      setError("Alamat penyimpanan belum dikonfigurasi.");
      return;
    }

    try {
      // 1. Meminta token upload dari aplikasi.
      console.log("[CLIENT] Meminta token upload");

      const tokenResponse = await fetch("/api/documents/upload-token", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });

      const tokenResult = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenResult.success || !tokenResult.token) {
        throw new Error(
          tokenResult.message || "Gagal mendapatkan token upload.",
        );
      }

      // 2. Upload file langsung ke VPS.
      console.log("[CLIENT] Memulai upload ke VPS");

      const uploadData = new FormData();
      uploadData.append("file", selectedFile);

      const normalizedStorageUrl = storageUrl.replace(/\/+$/, "");

      const uploadResponse = await fetch(`${normalizedStorageUrl}/files`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenResult.token}`,
        },
        body: uploadData,
      });

      const uploadResult = await uploadResponse.json();

      // Respons Storage API menyimpan detail file di dalam properti "file".
      const uploadedFile = uploadResult.file;

      if (
        !uploadResponse.ok ||
        !uploadResult.success ||
        !uploadedFile?.fileKey
      ) {
        throw new Error(
          uploadResult.message || "Upload file ke penyimpanan gagal.",
        );
      }

      console.log(
        "[CLIENT] Upload selesai:",
        uploadedFile.originalName,
      );

      // 3. Simpan metadata file ke Neon.
      console.log("[CLIENT] Memanggil createDocument");

      const result = await createDocument(formElementData(formElement), {
        storageKey: uploadedFile.fileKey,
        fileName: uploadedFile.originalName,
        fileSize: uploadedFile.size,
        mimeType: uploadedFile.mimeType,
      });

      console.log("[CLIENT] Hasil createDocument:", result);

      if (!result.success) {
        throw new Error(result.message);
      }

      router.push("/dashboard/documents");
      router.refresh();
    } catch (err) {
      console.error("[CLIENT] Submit error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan dokumen.",
      );
    }
  }

  function formElementData(formElement: HTMLFormElement): FormData {
    return new FormData(formElement);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    console.log("[CLIENT] onSubmit terpanggil");

    const formElement = event.currentTarget;

    startTransition(() => {
      void handleSubmit(formElement);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 border-2 border-black bg-white p-5 shadow-[6px_6px_0px_#000] sm:p-8"
    >
      <div className="flex items-center gap-3 border-b-2 border-black pb-5">
        <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-[#83D8FF]">
          <FileUp size={24} />
        </div>
        <div>
          <h2 className="text-xl font-black">Detail Dokumen</h2>
          <p className="text-xs font-medium text-neutral-600">
            Lengkapi informasi dan unggah file.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="title" className="mb-2 block text-sm font-black">
          Judul Dokumen
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          maxLength={150}
          placeholder="Contoh: Proposal Tugas Akhir"
          className="w-full border-2 border-black bg-[#FFF9EB] px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-[#8C6BFF]"
        />
      </div>

      <div>
        <label htmlFor="category" className="mb-2 block text-sm font-black">
          Kategori
        </label>
        <select
          id="category"
          name="category"
          required
          defaultValue="Akademik"
          className="w-full border-2 border-black bg-[#FFF9EB] px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-[#8C6BFF]"
        >
          <option value="Akademik">Akademik</option>
          <option value="Tugas Kuliah">Tugas Kuliah</option>
          <option value="Magang">Magang</option>
          <option value="Tugas Akhir">Tugas Akhir</option>
          <option value="Sertifikat">Sertifikat</option>
          <option value="Administrasi">Administrasi</option>
          <option value="Lainnya">Lainnya</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-black"
        >
          Deskripsi (Opsional)
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={5000}
          placeholder="Tambahkan keterangan dokumen..."
          className="w-full resize-y border-2 border-black bg-[#FFF9EB] px-4 py-3 outline-none focus:bg-white focus:ring-2 focus:ring-[#8C6BFF]"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-black">
          File Dokumen
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx"
          className="hidden"
          onChange={(event) =>
            handleFileChange(event.target.files?.[0] ?? null)
          }
        />

        {selectedFile ? (
          <div className="flex items-center justify-between gap-3 border-2 border-black bg-[#E7F8E9] p-4">
            <div className="min-w-0">
              <p className="truncate font-black">{selectedFile.name}</p>
              <p className="text-xs text-neutral-600">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>

            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              className="shrink-0 border-2 border-black bg-white p-2 hover:bg-red-100"
              aria-label="Hapus file pilihan"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-black bg-[#FFF9EB] p-8 text-center hover:bg-[#FFE14D]/30"
          >
            <Upload size={28} />
            <span className="font-black">Pilih File Dokumen</span>
            <span className="text-xs text-neutral-600">
              PDF, DOC, DOCX, XLS, XLSX · Maksimal 10 MB
            </span>
          </button>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-3 border-2 border-black bg-[#FFF9EB] p-4">
        <input
          type="checkbox"
          name="isCompleted"
          className="h-5 w-5 accent-black"
        />
        <span>
          <span className="block font-black">Tandai selesai</span>
          <span className="text-xs text-neutral-600">
            Dokumen ini sudah lengkap atau selesai diproses.
          </span>
        </span>
      </label>

      {error && (
        <div
          role="alert"
          className="border-2 border-black bg-red-100 p-4 text-sm font-bold text-red-800"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/documents"
          className="border-2 border-black bg-white px-5 py-3 text-center font-black hover:bg-neutral-100"
        >
          Batal
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 border-2 border-black bg-[#FFE14D] px-5 py-3 font-black shadow-[4px_4px_0px_#000] transition-transform hover:translate-x-1 hover:translate-y-1 hover:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={18} />
          {isPending ? "Mengunggah..." : "Simpan Dokumen"}
        </button>
      </div>
    </form>
  );
}
