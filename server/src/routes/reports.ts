import { requireLogin } from "../authz";
import { and, asc, between, eq, inArray } from "drizzle-orm";
import { db } from "../db";
import { attachments, leaves, projects, taskLogs, tasks as tasksTable } from "../schema";
import { errorResponse, json } from "../http";
import { isWorkday, todayJakarta } from "../kalender";
import { absoluteAttachmentPath } from "../storage";
import { buildMonthlyReportPdf, catatanToLines, type ReportAktivitasRow, type ReportHari, type ReportLampiran, type ReportTask } from "../report-pdf";
import { buildMonthlyReportDocx } from "../report-docx";
import { getSaranLines } from "./saran";
import { kendalaByTaskLogId } from "./task-logs";
import { getLaporanTemplatePath } from "./laporan-template";

const BULAN_RE = /^\d{4}-\d{2}$/;

const TANGGAL_LABEL_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
function tanggalLabel(tanggal: string): string {
  const [y, m, d] = tanggal.split("-").map(Number);
  return TANGGAL_LABEL_FMT.format(new Date(Date.UTC(y, m - 1, d)));
}

const TANGGAL_PANJANG_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
// Nama bulan SAJA (tanpa tahun) — dipakai khusus {BULAN} di template Word, karena template
// sudah punya {TA} (tahun) terpisah di kotak sendiri; kalau {BULAN} ikut bawa tahun juga,
// tahunnya kelihatan dobel di cover (ditemukan lewat screenshot user, render nyata di MS Word).
const BULAN_SAJA_FMT = new Intl.DateTimeFormat("id-ID", { month: "long", timeZone: "UTC" });
function bulanSajaLabel(bulan: string): string {
  const [tahun, bulanAngka] = bulan.split("-").map(Number);
  return BULAN_SAJA_FMT.format(new Date(Date.UTC(tahun!, bulanAngka! - 1, 1)));
}

// Rentang tanggal satu bulan untuk filter kolom date ("YYYY-MM-01".."YYYY-MM-akhir").
function rentangBulan(bulan: string): [string, string] {
  return [`${bulan}-01`, `${bulan}-${String(daysInMonth(bulan)).padStart(2, "0")}`];
}

function daysInMonth(bulan: string): number {
  const [y, m] = bulan.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function slug(nama: string): string {
  return nama
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function taskLabel(deskripsi: string, tag: string | null): string {
  return tag ? `${tag}: ${deskripsi}` : deskripsi;
}

interface RealisasiRow {
  taskLogId: number;
  taskId: number;
  deskripsi: string;
  tag: string | null;
  taskStatus: "open" | "closed";
  projectNama: string;
  tanggal: string;
  catatan: string | null;
}

interface AttachmentRow {
  taskLogId: number;
  filePath: string;
  fileType: string | null;
}

interface AggregatedReport {
  bulanLabel: string;
  tasks: ReportTask[];
  taskNoMap: Map<number, number>;
  taskDatesWorked: Map<number, Set<string>>;
  hari: ReportHari[];
  rows: RealisasiRow[];
  attachmentsByLog: Map<number, AttachmentRow[]>;
}

// Agregasi bersama PDF (handleMonthlyReportPdf) dan pratinjau layar (handleMonthlyReportPreview)
// — query task_logs realisasi, nomor task tetap, kalender hari (isWorkday/izin), dan attachment
// per log (metadata saja, BUKAN bytes — itu cuma dibaca saat benar-benar bikin PDF).
async function aggregateMonthlyReport(userId: number, bulan: string): Promise<AggregatedReport> {
  const rows: RealisasiRow[] = await db
    .select({
      taskLogId: taskLogs.id,
      taskId: taskLogs.task_id,
      deskripsi: tasksTable.deskripsi,
      tag: tasksTable.tag,
      taskStatus: tasksTable.status,
      projectNama: projects.nama,
      tanggal: taskLogs.tanggal,
      catatan: taskLogs.catatan,
    })
    .from(taskLogs)
    .innerJoin(tasksTable, eq(tasksTable.id, taskLogs.task_id))
    .innerJoin(projects, eq(projects.id, tasksTable.project_id))
    .where(and(eq(taskLogs.user_id, userId), eq(taskLogs.jenis, "realisasi"), between(taskLogs.tanggal, ...rentangBulan(bulan))))
    .orderBy(asc(taskLogs.tanggal), asc(tasksTable.id));

  // Nomor task tetap (dipakai ulang di timesheet dan tabel aktifitas) — urutan kemunculan
  // pertama pada bulan itu, bukan penomoran ulang per baris aktifitas.
  const taskNoMap = new Map<number, number>();
  const tasks: ReportTask[] = [];
  const taskDatesWorked = new Map<number, Set<string>>();
  for (const r of rows) {
    if (!taskNoMap.has(r.taskId)) {
      taskNoMap.set(r.taskId, tasks.length + 1);
      tasks.push({ taskId: r.taskId, no: taskNoMap.get(r.taskId)!, label: taskLabel(r.deskripsi, r.tag) });
    }
    const dates = taskDatesWorked.get(r.taskId) ?? new Set<string>();
    dates.add(r.tanggal);
    taskDatesWorked.set(r.taskId, dates);
  }

  const taskLogIds = rows.map((r) => r.taskLogId);
  const attachmentsByLog = new Map<number, AttachmentRow[]>();
  if (taskLogIds.length > 0) {
    const attachmentRows: AttachmentRow[] = await db
      .select({ taskLogId: attachments.attachable_id, filePath: attachments.file_path, fileType: attachments.file_type })
      .from(attachments)
      .where(and(eq(attachments.attachable_type, "task_log"), inArray(attachments.attachable_id, taskLogIds)))
      .orderBy(asc(attachments.id));
    for (const a of attachmentRows) {
      const list = attachmentsByLog.get(a.taskLogId) ?? [];
      list.push(a);
      attachmentsByLog.set(a.taskLogId, list);
    }
  }

  const izinRows = await db
    .select({ tanggal: leaves.tanggal })
    .from(leaves)
    .where(and(eq(leaves.user_id, userId), between(leaves.tanggal, ...rentangBulan(bulan))));
  const izinSet = new Set(izinRows.map((r) => r.tanggal));

  const hari: ReportHari[] = [];
  const total = daysInMonth(bulan);
  for (let d = 1; d <= total; d++) {
    const tanggal = `${bulan}-${String(d).padStart(2, "0")}`;
    hari.push({ tanggal, isWorkday: await isWorkday(tanggal), isIzin: izinSet.has(tanggal) });
  }

  const [tahun, bulanAngka] = bulan.split("-").map(Number);
  const bulanLabel = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(tahun!, bulanAngka! - 1, 1)),
  );

  return { bulanLabel, tasks, taskNoMap, taskDatesWorked, hari, rows, attachmentsByLog };
}

// Dipakai handleMonthlyReportPdf dan handleMonthlyReportWord — sama-sama butuh baris tabel
// aktifitas + bytes lampiran dari agregasi yang sama, beda cuma cara merender jadi dokumen akhir.
// Penomoran lampiran global lintas dokumen, urut sesuai urutan baris aktifitas ditemukan.
async function buildLampiranDanAktivitas(
  agg: AggregatedReport,
): Promise<{ lampiran: ReportLampiran[]; aktivitas: ReportAktivitasRow[] }> {
  const lampiran: ReportLampiran[] = [];
  const aktivitas: ReportAktivitasRow[] = [];
  const kendalaMap = await kendalaByTaskLogId(agg.rows.map((r) => r.taskLogId));
  for (const [index, r] of agg.rows.entries()) {
    const lampiranNumbers: number[] = [];
    for (const a of agg.attachmentsByLog.get(r.taskLogId) ?? []) {
      const ext = a.fileType === "image/png" ? "png" : "jpg";
      const bytes = await Bun.file(absoluteAttachmentPath(a.filePath))
        .arrayBuffer()
        .then((b) => new Uint8Array(b))
        .catch(() => null);
      const nomor = lampiran.length + 1;
      lampiranNumbers.push(nomor);
      lampiran.push({
        nomor,
        bytes: bytes ?? new Uint8Array(),
        ext,
        caption: taskLabel(r.deskripsi, r.tag),
      });
    }

    aktivitas.push({
      // Nomor urut baris kronologis, bukan nomor task tetap (agg.taskNoMap) — task yang sama
      // muncul di beberapa tanggal tetap dapat No baru tiap baris di "Daftar Kegiatan".
      no: index + 1,
      tanggalLabel: tanggalLabel(r.tanggal),
      projectNama: r.projectNama,
      kegiatan: taskLabel(r.deskripsi, r.tag),
      catatanLines: catatanToLines(r.catatan),
      kendalaLines: (kendalaMap.get(r.taskLogId) ?? []).map(
        (k) => `Kendala: ${k.deskripsi}${k.status === "resolved" ? " (sudah selesai)" : ""}`,
      ),
      status: r.taskStatus === "closed" ? "Selesai" : "Proses",
      lampiranNumbers,
    });
  }
  return { lampiran, aktivitas };
}

// Cicilan awal Stage 7 (ADR-0019) — laporan PDF generik satu layout, tanpa template Word (itu
// masih menunggu Q-06). Cakupan diri-sendiri saja, sama seperti Riwayat.
export async function handleMonthlyReportPdf(req: Request): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;

  const url = new URL(req.url);
  const bulan = url.searchParams.get("bulan");
  if (!bulan || !BULAN_RE.test(bulan)) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");

  const agg = await aggregateMonthlyReport(ctx.user.id, bulan);
  const { lampiran, aktivitas } = await buildLampiranDanAktivitas(agg);

  const bytes = await buildMonthlyReportPdf({
    namaUser: ctx.user.nama,
    bulanLabel: agg.bulanLabel,
    hari: agg.hari,
    tasks: agg.tasks,
    taskDatesWorked: agg.taskDatesWorked,
    aktivitas,
    lampiran,
  });

  // pdf-lib mengembalikan Uint8Array<ArrayBufferLike> yang generic-nya tidak cocok langsung
  // dengan BodyInit (ArrayBuffer murni) di tsc versi ini — salin ke ArrayBuffer baru.
  const pdfBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(pdfBuffer).set(bytes);

  return new Response(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="laporan-${slug(ctx.user.nama)}-${bulan}.pdf"`,
    },
  });
}

// ADR-0019 revisi (2026-09-11, disederhanakan lagi setelahnya): laporan diunduh sebagai Word
// hasil mail-merge ke template MILIK TENAGA AHLI SENDIRI (routes/laporan-template.ts) — bukan
// digambar dari nol seperti PDF. Cover/Pendahuluan/Ruang Lingkup/Penutup sudah statis di dalam
// file template masing-masing orang; di sini cuma isi placeholder nama/timesheet/tabel
// aktifitas/lampiran/saran. Tidak ada gate — saran kosong cukup dirender kosong.
// Dipakai unduhan sendiri DAN "kirim laporan": template milik pemilik laporan (userId).
export async function buildLaporanWordBytes(userId: number, nama: string, bulan: string): Promise<Uint8Array | Response> {
  const templatePath = await getLaporanTemplatePath(userId);
  if (!templatePath) {
    return errorResponse(409, "Anda belum mengunggah template Word. Unggah dulu sebelum mengunduh laporan.");
  }
  const templateBytes = await Bun.file(templatePath)
    .arrayBuffer()
    .then((b) => new Uint8Array(b))
    .catch(() => null);
  if (!templateBytes) return errorResponse(404, "File template tidak ditemukan di disk.");

  const agg = await aggregateMonthlyReport(userId, bulan);
  const { lampiran, aktivitas } = await buildLampiranDanAktivitas(agg);

  const [tahun] = bulan.split("-");
  const akhirBulan = `${bulan}-${String(daysInMonth(bulan)).padStart(2, "0")}`;
  const tanggalAkhirLabel = TANGGAL_PANJANG_FMT.format(new Date(`${akhirBulan}T00:00:00Z`));

  let bytes: Uint8Array;
  try {
    bytes = buildMonthlyReportDocx(templateBytes, {
      tahun: tahun!,
      namaUser: nama,
      // Nama bulan SAJA (bukan agg.bulanLabel yang "September 2026") — tahun sudah ada
      // terpisah di {TA}. Kapital semua karena teks statis "BULAN" di template juga kapital.
      bulanLabel: bulanSajaLabel(bulan).toUpperCase(),
      tanggalAkhirLabel,
      hari: agg.hari,
      tasks: agg.tasks,
      taskDatesWorked: agg.taskDatesWorked,
      aktivitas,
      lampiran,
      saranLines: await getSaranLines(userId, bulan),
    });
  } catch (err) {
    // Template rusak/tidak sesuai format docx yang bisa dibaca docxtemplater — pesan jelas,
    // bukan 500 mentah (ADR-0019: "jangan menebak isi template", tapi juga jangan diam-diam
    // gagal kalau ternyata memang tidak valid).
    return errorResponse(400, err instanceof Error ? `Template Word tidak valid: ${err.message}` : "Template Word tidak valid.");
  }

  return bytes;
}

export async function handleMonthlyReportWord(req: Request): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;

  const url = new URL(req.url);
  const bulan = url.searchParams.get("bulan");
  if (!bulan || !BULAN_RE.test(bulan)) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");

  const built = await buildLaporanWordBytes(ctx.user.id, ctx.user.nama, bulan);
  if (built instanceof Response) return built;
  const bytes = built;

  const docxBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(docxBuffer).set(bytes);

  return new Response(docxBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="laporan-${slug(ctx.user.nama)}-${bulan}.docx"`,
    },
  });
}

// Pratinjau di layar sebelum cetak (ADR-0019 "Rencana lanjutan") — supaya user bisa mengecek ada
// tidaknya hari kerja yang masih kosong (belum ada realisasi) sebelum benar-benar mengunduh PDF.
export async function handleMonthlyReportPreview(req: Request, hariIniOverride?: string): Promise<Response> {
  const ctx = await requireLogin(req);
  if (ctx instanceof Response) return ctx;

  const url = new URL(req.url);
  const bulan = url.searchParams.get("bulan");
  if (!bulan || !BULAN_RE.test(bulan)) return errorResponse(400, "Format bulan tidak valid (YYYY-MM).");

  const agg = await aggregateMonthlyReport(ctx.user.id, bulan);

  // No di sini nomor urut baris (kronologis, ADR-0019) — beda dari agg.taskNoMap yang nomor
  // task tetap (dipakai Timesheet/Gantt). Task yang sama muncul di beberapa tanggal tetap dapat
  // No baru tiap baris, bukan mengulang nomor task-nya.
  const items = agg.rows.map((r, index) => ({
    no: index + 1,
    tanggal: r.tanggal,
    tanggalLabel: tanggalLabel(r.tanggal),
    projectNama: r.projectNama,
    kegiatan: taskLabel(r.deskripsi, r.tag),
    catatan: r.catatan,
    status: r.taskStatus === "closed" ? "Selesai" : "Proses",
    lampiranCount: (agg.attachmentsByLog.get(r.taskLogId) ?? []).length,
  }));

  // Hari kerja yang belum ada realisasi sama sekali — dibatasi sampai hari ini biar tanggal
  // yang belum kejadian (masa depan) tidak ikut ditandai "kosong". Rencana-tanpa-realisasi
  // tetap dianggap kosong (cuma realisasi yang dihitung "sudah ada").
  const hariIni = hariIniOverride ?? todayJakarta();
  const tanggalAdaRealisasi = new Set(agg.rows.map((r) => r.tanggal));
  const tanggalKosong = agg.hari
    .filter((h) => h.isWorkday && !h.isIzin && h.tanggal <= hariIni && !tanggalAdaRealisasi.has(h.tanggal))
    .map((h) => h.tanggal);

  // Data timesheet (task x hari) buat pratinjau layar juga — bentuknya sama dengan yang dipakai
  // buildMonthlyReportPdf, cuma taskDatesWorked diubah dari Map/Set (tidak bisa di-JSON) jadi
  // object biasa keyed by taskId.
  const timesheet = {
    tasks: agg.tasks,
    hari: agg.hari,
    taskDatesWorked: Object.fromEntries(
      [...agg.taskDatesWorked.entries()].map(([taskId, dates]) => [String(taskId), [...dates]]),
    ),
  };

  return json({ bulan, bulanLabel: agg.bulanLabel, items, tanggalKosong, timesheet });
}
