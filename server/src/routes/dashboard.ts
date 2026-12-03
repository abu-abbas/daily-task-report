import { and, asc, desc, eq, gte, inArray, lte, max } from "drizzle-orm";
import { requireLogin } from "../authz";
import { db } from "../db";
import { errorResponse, json } from "../http";
import { hitungHariKerja, muatLibur, tanggalJakarta, todayJakarta } from "../kalender";
import { projects, taskLogs, tasks, userRoles, users } from "../schema";
import type { AuthContext } from "../types";

const TANGGAL_RE = /^\d{4}-\d{2}-\d{2}$/;
// ADR-0017: task open tanpa realisasi selama 5 hari kerja dianggap nyangkut.
const AMBANG_HARI_KERJA = 5;
const MAKS_RENTANG_HARI = 62;
const MAKS_BARIS_KEGIATAN = 500;

function selisihHari(dari: string, sampai: string): number {
  return (Date.parse(`${sampai}T00:00:00Z`) - Date.parse(`${dari}T00:00:00Z`)) / 86_400_000;
}

// Cakupan tim (ADR-0031/0034): supervisi melihat tenaga ahli yang supervisi_id-nya dirinya;
// atasan melihat tenaga ahli lewat supervisi yang atasan_id-nya dirinya. Admin melihat semua
// tenaga ahli (keputusan pemilik 2026-12-03, menggantikan ADR-0033 untuk Dashboard).
// Diri sendiri tidak ikut — catatan sendiri dibaca di Riwayat.
async function orangDalamCakupan(ctx: AuthContext): Promise<{ id: number; nama: string }[]> {
  const peta = new Map<number, string>();
  if (ctx.roles.includes("admin")) {
    const rows = await db
      .select({ id: users.id, nama: users.nama })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.user_id, users.id))
      .where(eq(userRoles.role, "tenaga_ahli"));
    for (const r of rows) peta.set(r.id, r.nama);
  }
  if (ctx.roles.includes("supervisi")) {
    const rows = await db
      .select({ id: users.id, nama: users.nama })
      .from(users)
      .where(eq(users.supervisi_id, ctx.user.id));
    for (const r of rows) peta.set(r.id, r.nama);
  }
  if (ctx.roles.includes("atasan")) {
    const bawahan = await db.select({ id: users.id }).from(users).where(eq(users.atasan_id, ctx.user.id));
    if (bawahan.length > 0) {
      const rows = await db
        .select({ id: users.id, nama: users.nama })
        .from(users)
        .where(
          inArray(
            users.supervisi_id,
            bawahan.map((b) => b.id),
          ),
        );
      for (const r of rows) peta.set(r.id, r.nama);
    }
  }
  peta.delete(ctx.user.id);
  return [...peta.entries()].map(([id, nama]) => ({ id, nama })).sort((a, b) => a.nama.localeCompare(b.nama));
}

// hariIniOverride: hanya dipakai test, sama pola handler lain.
export async function handleGetDashboard(req: Request, hariIniOverride?: string): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;
  if (!ctx.roles.some((r) => r === "atasan" || r === "supervisi" || r === "admin")) {
    return errorResponse(403, "Dashboard hanya untuk admin, atasan, atau supervisi.");
  }

  const hariIni = hariIniOverride ?? todayJakarta();
  const params = new URL(req.url).searchParams;
  const dari = params.get("dari") ?? hariIni;
  const sampai = params.get("sampai") ?? hariIni;
  if (!TANGGAL_RE.test(dari) || !TANGGAL_RE.test(sampai)) return errorResponse(400, "Format tanggal tidak valid.");
  if (dari > sampai) return errorResponse(400, "Tanggal awal tidak boleh setelah tanggal akhir.");
  if (selisihHari(dari, sampai) > MAKS_RENTANG_HARI) {
    return errorResponse(400, `Rentang tanggal maksimal ${MAKS_RENTANG_HARI} hari.`);
  }
  const projectIdParam = params.get("projectId");
  const userIdParam = params.get("userId");
  const projectId = projectIdParam ? Number(projectIdParam) : undefined;
  const userId = userIdParam ? Number(userIdParam) : undefined;
  if (
    (projectId !== undefined && !Number.isInteger(projectId)) ||
    (userId !== undefined && !Number.isInteger(userId))
  ) {
    return errorResponse(400, "Filter tidak valid.");
  }

  const orang = await orangDalamCakupan(ctx);
  const orangIds = orang.map((o) => o.id);
  if (userId !== undefined && !orangIds.includes(userId)) {
    return errorResponse(403, "Orang itu di luar cakupan tim Anda.");
  }
  if (orangIds.length === 0) {
    return json({ orang, projects: [], kegiatan: [], nyangkut: [], batasAmbang: AMBANG_HARI_KERJA });
  }

  // Pilihan filter project: project yang pernah dicatat orang dalam cakupan. Tidak ada join ke
  // kendala/attachment di query manapun di sini, jadi baris log tidak menggandakan.
  const projectOptions = await db
    .selectDistinct({ id: projects.id, nama: projects.nama })
    .from(taskLogs)
    .innerJoin(tasks, eq(tasks.id, taskLogs.task_id))
    .innerJoin(projects, eq(projects.id, tasks.project_id))
    .where(inArray(taskLogs.user_id, orangIds))
    .orderBy(asc(projects.nama));

  const kegiatan = await db
    .select({
      taskLogId: taskLogs.id,
      userId: taskLogs.user_id,
      userNama: users.nama,
      tanggal: taskLogs.tanggal,
      jenis: taskLogs.jenis,
      isExtra: taskLogs.is_extra,
      catatan: taskLogs.catatan,
      taskId: tasks.id,
      deskripsi: tasks.deskripsi,
      taskStatus: tasks.status,
      projectId: projects.id,
      projectNama: projects.nama,
    })
    .from(taskLogs)
    .innerJoin(tasks, eq(tasks.id, taskLogs.task_id))
    .innerJoin(projects, eq(projects.id, tasks.project_id))
    .innerJoin(users, eq(users.id, taskLogs.user_id))
    .where(
      and(
        userId !== undefined ? eq(taskLogs.user_id, userId) : inArray(taskLogs.user_id, orangIds),
        gte(taskLogs.tanggal, dari),
        lte(taskLogs.tanggal, sampai),
        projectId !== undefined ? eq(tasks.project_id, projectId) : undefined,
      ),
    )
    .orderBy(desc(taskLogs.tanggal), asc(users.nama), asc(taskLogs.jenis), asc(taskLogs.id))
    .limit(MAKS_BARIS_KEGIATAN);

  // Task nyangkut (ADR-0017): task open yang pernah disentuh orang dalam cakupan. Acuan hitung =
  // realisasi terakhir LINTAS USER pada task itu, atau tanggal dibuat kalau belum pernah
  // direalisasi; rencana baru tidak ikut menggeser acuan. Task closed tidak masuk.
  const openTasks = await db
    .selectDistinct({
      taskId: tasks.id,
      deskripsi: tasks.deskripsi,
      createdAt: tasks.created_at,
      projectId: projects.id,
      projectNama: projects.nama,
    })
    .from(taskLogs)
    .innerJoin(tasks, eq(tasks.id, taskLogs.task_id))
    .innerJoin(projects, eq(projects.id, tasks.project_id))
    .where(
      and(
        inArray(taskLogs.user_id, orangIds),
        eq(tasks.status, "open"),
        projectId !== undefined ? eq(tasks.project_id, projectId) : undefined,
      ),
    );

  const nyangkut: {
    taskId: number;
    deskripsi: string;
    projectId: number;
    projectNama: string;
    acuanTanggal: string;
    pernahRealisasi: boolean;
    hariKerjaTanpaRealisasi: number;
  }[] = [];
  if (openTasks.length > 0) {
    const realisasiTerakhir = await db
      .select({ taskId: taskLogs.task_id, terakhir: max(taskLogs.tanggal) })
      .from(taskLogs)
      .where(
        and(
          eq(taskLogs.jenis, "realisasi"),
          inArray(
            taskLogs.task_id,
            openTasks.map((t) => t.taskId),
          ),
        ),
      )
      .groupBy(taskLogs.task_id);
    const terakhirByTask = new Map(realisasiTerakhir.map((r) => [r.taskId, r.terakhir]));

    const acuan = openTasks.map((t) => {
      const terakhir = terakhirByTask.get(t.taskId) ?? null;
      return {
        t,
        acuanTanggal: terakhir ?? tanggalJakarta(new Date(t.createdAt)),
        pernahRealisasi: terakhir !== null,
      };
    });
    const palingLama = acuan.reduce((min, a) => (a.acuanTanggal < min ? a.acuanTanggal : min), hariIni);
    const libur = await muatLibur(palingLama, hariIni);
    for (const a of acuan) {
      const hari = hitungHariKerja(a.acuanTanggal, hariIni, libur);
      if (hari >= AMBANG_HARI_KERJA) {
        nyangkut.push({
          taskId: a.t.taskId,
          deskripsi: a.t.deskripsi,
          projectId: a.t.projectId,
          projectNama: a.t.projectNama,
          acuanTanggal: a.acuanTanggal,
          pernahRealisasi: a.pernahRealisasi,
          hariKerjaTanpaRealisasi: hari,
        });
      }
    }
    nyangkut.sort((a, b) => b.hariKerjaTanpaRealisasi - a.hariKerjaTanpaRealisasi || a.taskId - b.taskId);
  }

  return json({ orang, projects: projectOptions, kegiatan, nyangkut, batasAmbang: AMBANG_HARI_KERJA });
}
