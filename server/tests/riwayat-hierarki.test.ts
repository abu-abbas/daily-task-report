import { beforeAll, describe, expect, test } from "bun:test";

const { runMigrations } = await import("../src/db");
const { db } = await import("./raw-db");
const { login } = await import("../src/auth");
const { handleGetActivityHeatmap, handleGetRiwayatDetail, handleListActivityLog, handleListRiwayatOrang } =
  await import("../src/routes/riwayat");
const { handleGetAttachmentFile } = await import("../src/routes/attachments");
const { absoluteAttachmentPath } = await import("../src/storage");

// ADR-0034: supervisi/atasan membaca histori bawahan; admin dan orang lain tidak.
const PASSWORD = "kata-sandi-aman";
const HARI_INI = "2026-04-30";
const ids: Record<string, number> = {};
const tokens: Record<string, string> = {};
let attachmentId: number;

function req(path: string, who: string): Request {
  return new Request(`http://localhost${path}`, { headers: { Cookie: `session=${tokens[who]}` } });
}

async function buatUser(key: string, roles: string[], atasanId: number | null = null, supervisiId: number | null = null) {
  const email = `${key}.hier@example.test`;
  const r = await db
    .query("INSERT INTO users (nama, email, password_hash, atasan_id, supervisi_id) VALUES (?, ?, ?, ?, ?)")
    .run(`Hier ${key}`, email, await Bun.password.hash(PASSWORD), atasanId, supervisiId);
  ids[key] = Number(r.lastInsertRowid);
  for (const role of roles) await db.query("INSERT INTO user_roles (user_id, role) VALUES (?, ?)").run(ids[key], role);
  tokens[key] = (await login(email, PASSWORD))!.token;
}

beforeAll(async () => {
  await runMigrations();
  await buatUser("atasan", ["atasan"]);
  await buatUser("sup", ["supervisi"], ids.atasan);
  await buatUser("supLain", ["supervisi"]);
  await buatUser("ta", ["tenaga_ahli"], null, ids.sup);
  await buatUser("admin", ["admin"]);

  const p = await db.query("INSERT INTO projects (nama, is_active) VALUES ('Project Hier', 1)").run();
  const t = await db.query("INSERT INTO tasks (project_id, deskripsi, status) VALUES (?, 'Task Hier', 'open')").run(Number(p.lastInsertRowid));
  const log = await db
    .query("INSERT INTO task_logs (task_id, user_id, tanggal, jenis, catatan) VALUES (?, ?, '2026-04-10', 'realisasi', 'hasil hier')")
    .run(Number(t.lastInsertRowid), ids.ta);
  await db.query("INSERT INTO leaves (user_id, tanggal, jenis) VALUES (?, '2026-04-13', 'cuti')").run(ids.ta);

  const rel = "attachments/hier/uji.png";
  await Bun.write(absoluteAttachmentPath(rel), new Uint8Array([0x89, 0x50, 0x4e, 0x47]));
  const a = await db
    .query(
      "INSERT INTO attachments (attachable_type, attachable_id, file_path, file_type, uploaded_by, nama_asli, ukuran_bytes) VALUES ('task_log', ?, ?, 'image/png', ?, 'uji.png', 4)",
    )
    .run(Number(log.lastInsertRowid), rel, ids.ta);
  attachmentId = Number(a.lastInsertRowid);
});

const status = async (p: Promise<Response>) => (await p).status;

describe("riwayat bawahan (ADR-0034)", () => {
  test("daftar orang: supervisi dan atasan melihat tenaga ahli; admin dan tenaga ahli kosong", async () => {
    const nama = async (who: string) =>
      ((await (await handleListRiwayatOrang(req("/api/riwayat-orang", who))).json()) as { orang: { id: number }[] }).orang.map(
        (o) => o.id,
      );
    expect(await nama("sup")).toEqual([ids.ta]);
    expect(await nama("atasan")).toEqual([ids.ta]);
    expect(await nama("supLain")).toEqual([]);
    expect(await nama("admin")).toEqual([]);
    expect(await nama("ta")).toEqual([]);
  });

  test("supervisi dan atasan membaca heatmap, daftar, dan detail bawahan", async () => {
    for (const who of ["sup", "atasan"]) {
      const hm = await handleGetActivityHeatmap(req(`/api/activity-heatmap?userId=${ids.ta}`, who), HARI_INI);
      const body = (await hm.json()) as { hari: { tanggal: string }[]; izin: { tanggal: string }[] };
      expect(body.hari.map((h) => h.tanggal)).toContain("2026-04-10");
      expect(body.izin.map((h) => h.tanggal)).toContain("2026-04-13");
      const list = (await (await handleListActivityLog(req(`/api/activity-log?userId=${ids.ta}`, who))).json()) as {
        items: { deskripsi: string }[];
      };
      expect(list.items.map((i) => i.deskripsi)).toContain("Task Hier");
      const det = await handleGetRiwayatDetail(req(`/api/riwayat/2026-04-10?userId=${ids.ta}`, who), "2026-04-10", HARI_INI);
      const d = (await det.json()) as { items: unknown[]; bolehEdit: boolean };
      expect(d.items.length).toBe(1);
      expect(d.bolehEdit).toBe(false); // baca saja
    }
  });

  test("tanpa userId yang dibaca tetap milik sendiri", async () => {
    const list = (await (await handleListActivityLog(req("/api/activity-log", "sup"))).json()) as { items: unknown[] };
    expect(list.items).toEqual([]);
  });

  test("di luar cakupan ditolak 403: supervisi lain, admin, dan tenaga ahli itu sendiri membaca orang lain", async () => {
    for (const who of ["supLain", "admin"]) {
      expect(await status(handleGetActivityHeatmap(req(`/api/activity-heatmap?userId=${ids.ta}`, who), HARI_INI))).toBe(403);
      expect(await status(handleListActivityLog(req(`/api/activity-log?userId=${ids.ta}`, who)))).toBe(403);
      expect(await status(handleGetRiwayatDetail(req(`/api/riwayat/2026-04-10?userId=${ids.ta}`, who), "2026-04-10"))).toBe(403);
    }
    expect(await status(handleListActivityLog(req(`/api/activity-log?userId=${ids.sup}`, "ta")))).toBe(403);
  });

  test("lampiran bawahan: supervisi dan atasan 200, supervisi lain dan admin 403", async () => {
    for (const who of ["ta", "sup", "atasan"]) {
      expect(await status(handleGetAttachmentFile(req(`/api/attachments/${attachmentId}/file`, who), attachmentId))).toBe(200);
    }
    for (const who of ["supLain", "admin"]) {
      expect(await status(handleGetAttachmentFile(req(`/api/attachments/${attachmentId}/file`, who), attachmentId))).toBe(403);
    }
  });
});
