import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
];

export async function saveUpload(file: File): Promise<{
  nomeOriginal: string;
  nomeArquivo: string;
  mimeType: string;
  tamanho: number;
}> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Arquivo maior que 5MB");
  }
  if (!ALLOWED_MIME.includes(file.type)) {
    throw new Error("Tipo de arquivo não permitido (use imagem ou PDF)");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });

  const ext = path.extname(file.name) || mimeToExt(file.type);
  const nomeArquivo = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, nomeArquivo), buffer);

  return {
    nomeOriginal: file.name,
    nomeArquivo,
    mimeType: file.type,
    tamanho: file.size,
  };
}

function mimeToExt(mime: string) {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
  };
  return map[mime] || ".bin";
}
