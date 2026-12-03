import { and, eq } from "drizzle-orm";
import { requireLogin } from "../authz";
import { orangDalamCakupan } from "../cakupan";
import { db, first } from "../db";
import { errorResponse, json } from "../http";
import { laporanTerkirim, users } from "../schema";
import {
  absoluteLaporanTerkirimPath,
  deleteLaporanTerkirimFile,
  saveLaporanTerkirimFile,
} from "../storage";
import { buildLaporanWordBytes, slug } from "./reports";

const BULAN_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function bulanDari(url: URL): string | null {
  const b = url.searchParams.get("bulan");
  return b && BULAN_RE.test(b) ? b : null;
}

async function getRow(userId: number, bulan: string) {
  return db
    .select()
    .from(laporanTerkirim)
    .where(and(eq(laporanTerkirim.user_id, userId), eq(laporanTerkirim.bulan, bulan)))
    .then(first);
}

// Kirim laporan bulan ini: ambil snapshot Word dengan template MILIK SENDIRI. Kirim ulang
// menimpa snapshot lama. Sebelum dikirim, hanya pemilik yang bisa melihat laporannya.
export async function handleKirimLaporan(req: Request): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;
  const body = (await req.json().catch(() => null)) as { bulan?: string } | null;
  const bulan = body?.bulan;
  if (!bulan || !BULAN_RE.test(bulan)) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");

  const built = await buildLaporanWordBytes(ctx.user.id, ctx.user.nama, bulan);
  if (built instanceof Response) return built;

  const filePath = await saveLaporanTerkirimFile(ctx.user.id, bulan, built);
  const lama = await getRow(ctx.user.id, bulan);
  const dikirimAt = new Date().toISOString();
  if (lama) {
    await db
      .update(laporanTerkirim)
      .set({ file_path: filePath, dikirim_at: dikirimAt })
      .where(and(eq(laporanTerkirim.user_id, ctx.user.id), eq(laporanTerkirim.bulan, bulan)));
    deleteLaporanTerkirimFile(lama.file_path);
  } else {
    await db.insert(laporanTerkirim).values({ user_id: ctx.user.id, bulan, file_path: filePath, dikirim_at: dikirimAt });
  }
  return json({ bulan, dikirimAt });
}

// Status kirim milik sendiri.
export async function handleStatusLaporanSaya(req: Request): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;
  const bulan = bulanDari(new URL(req.url));
  if (!bulan) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");
  const row = await getRow(ctx.user.id, bulan);
  return json({ bulan, dikirimAt: row?.dikirim_at ?? null });
}

// Daftar orang dalam cakupan (admin: semua tenaga ahli) + status kirim bulan itu.
export async function handleDaftarLaporanTim(req: Request): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;
  const bulan = bulanDari(new URL(req.url));
  if (!bulan) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");

  const orang = await orangDalamCakupan(ctx, { termasukAdmin: true });
  const rows = await db.select().from(laporanTerkirim).where(eq(laporanTerkirim.bulan, bulan));
  const peta = new Map(rows.map((r) => [r.user_id, r.dikirim_at]));
  return json({
    bulan,
    orang: orang.map((o) => ({ id: o.id, nama: o.nama, dikirimAt: peta.get(o.id) ?? null })),
  });
}

// Unduh snapshot terkirim: pemilik atau orang dalam cakupan; 404 bila belum dikirim.
export async function handleUnduhLaporanTerkirim(req: Request, userIdParam: string): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;
  const bulan = bulanDari(new URL(req.url));
  if (!bulan) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");
  const userId = Number(userIdParam);
  if (!Number.isInteger(userId) || userId <= 0) return errorResponse(400, "ID tidak valid.");

  if (userId !== ctx.user.id) {
    const orang = await orangDalamCakupan(ctx, { termasukAdmin: true });
    if (!orang.some((o) => o.id === userId)) return errorResponse(403, "Orang itu di luar cakupan Anda.");
  }
  const row = await getRow(userId, bulan);
  if (!row) return errorResponse(404, "Laporan bulan itu belum dikirim.");
  const file = Bun.file(absoluteLaporanTerkirimPath(row.file_path));
  if (!(await file.exists())) return errorResponse(404, "File laporan tidak ditemukan di disk.");
  const pemilik = await db.select({ nama: users.nama }).from(users).where(eq(users.id, userId)).then(first);
  return new Response(file, {
    headers: {
      "Content-Type": DOCX_MIME,
      "Content-Disposition": `attachment; filename="laporan-${slug(pemilik?.nama ?? String(userId))}-${bulan}.docx"`,
    },
  });
}
