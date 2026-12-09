import { receiptUpload } from "@/config/payments";

/**
 * Reduce la foto del comprobante en el navegador antes de enviarla (una foto del celular pesa varios MB).
 * Devuelve un JPEG como data URL. En Fase 1 el archivo va directo a un bucket privado con subida firmada.
 */
export async function shrinkReceipt(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, receiptUpload.maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", receiptUpload.quality);
}
