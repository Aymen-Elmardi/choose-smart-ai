'use client'

import { supabase } from "@/integrations/supabase/client";

export const DOCUMENT_BUCKET = "merchant-documents";

export interface DocFile {
  id: string;
  name: string;
  size: number | null;
}

export interface DocItem {
  key: string;
  label: string;
  help?: string;
  required: boolean;
  files: DocFile[];
}

export interface DocView {
  merchantName: string;
  contactName: string | null;
  note: string | null;
  status: "open" | "submitted" | "expired" | "cancelled";
  expiresAt: string;
  maxFileBytes: number;
  items: DocItem[];
}

const GENERIC = "Something went wrong. Please try again.";

/** Calls the document-requests edge function and returns its payload, or throws its message. */
export async function callDocuments<T = Record<string, unknown>>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("document-requests", { body });
  if (error) {
    let message = GENERIC;
    try {
      const ctx = (error as { context?: Response }).context;
      const parsed = ctx ? await ctx.json() : null;
      if (parsed?.error) message = parsed.error;
    } catch {
      /* keep the generic message */
    }
    throw new Error(message);
  }
  if (!data?.success) throw new Error(data?.error || GENERIC);
  return data as T;
}

const TYPES_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  heic: "image/heic",
  heif: "image/heif",
  webp: "image/webp",
  csv: "text/csv",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

/** Browsers leave file.type empty for some formats (HEIC on Windows, for one). */
export const contentTypeOf = (file: File): string =>
  file.type || TYPES_BY_EXTENSION[file.name.split(".").pop()?.toLowerCase() ?? ""] || "application/octet-stream";

export const ACCEPT = Object.keys(TYPES_BY_EXTENSION).map((e) => `.${e}`).join(",");

export const formatSize = (bytes: number | null) =>
  bytes == null ? "" : bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Uploads one file for one checklist item and returns the refreshed view. */
/** Uploads one file and returns its upload id with the page state after it. */
export async function uploadDocument(
  token: string,
  itemKey: string,
  file: File,
): Promise<{ uploadId: string; view: DocView }> {
  const contentType = contentTypeOf(file);
  const { uploadId, path, uploadToken } = await callDocuments<{ uploadId: string; path: string; uploadToken: string }>({
    action: "upload",
    token,
    itemKey,
    fileName: file.name,
    contentType,
    size: file.size,
  });
  const { error } = await supabase.storage.from(DOCUMENT_BUCKET).uploadToSignedUrl(path, uploadToken, file, { contentType });
  if (error) throw new Error(`${file.name} didn't upload. Please try again.`);
  const view = await callDocuments<DocView>({ action: "confirm", token, uploadId });
  return { uploadId, view };
}
