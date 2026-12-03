import { beforeAll, describe, expect, test } from "bun:test";

const { runMigrations } = await import("../src/db");
const { db } = await import("./raw-db");
const { login } = await import("../src/auth");
const { handleGetDashboard } = await import("../src/routes/dashboard");
const { hitungHariKerja } = await import("../src/kalender");

const PASSWORD = "kata-sandi-aman";
// 2026-06-24 hari Rabu. Lima hari kerja sebelumnya: 18, 19, 22, 23, 24 Juni — jadi acuan 17 Juni
// persis di ambang (5), 18 Juni belum (4), 16 Juni sudah lewat (6).
const HARI_INI = "2026-06-24";

interface Dashboard {
  orang: { id: number; nama: string }[];
  projects: { id: number; nama: string }[];
  kegiatan: { taskLogId: number; userId: number; tanggal: string; jenis: string; taskId: number; projectId: number }[];
  nyangkut: {
    taskId: number;
    acuanTanggal: string;
    pernahRealisasi: boolean;
    hariKerjaTanpaRealisasi: number;
  }[];
}

const ids: Record<string, number> = {};
const token: Record<string, string> = {};

function req(path: string, who?: string): Request {
  return new Request(`http://localhost${path}`, {
    headers: who ? { Cookie: `session=${token[who]}` } : {},
  });
}

async function get(who: string, query = ""): Promise<{ status: number; body: Dashboard }> {
  const res = await handleGetDashboard(req(`/api/dashboard${query}`, who), HARI_INI);
  return { status: res.status, body: (await res.json()) as Dashboard };
}

async function buatUser(
  key: string,
  nama: string,
  roles: string[],
  atasanId: number | null = null,
  supervisiId: number | null = null,
) {
  const hash = await Bun.password.hash(PASSWORD);
  const email = `dash.${key}@example.test`;
  const r = await db
    .query("INSERT INTO users (nama, email, password_hash, atasan_id, supervisi_id) VALUES (?, ?, ?, ?, ?)")
    .run(nama, email, hash, atasanId, supervisiId);
  ids[key] = r.lastInsertRowid;
  for (const role of roles) {
    await db.query("INSERT INTO user_roles (user_id, role) VALUES (?, ?)").run(ids[key], role);
  }
  token[key] = (await login(email, PASSWORD))!.token;
}

async function buatTask(key: string, projectKey: string, status: "open" | "closed", createdAt: string) {
  const r = await db
    .query("INSERT INTO tasks (project_id, deskripsi, status, created_at) VALUES (?, ?, ?, ?)")
    .run(ids[projectKey], `Task ${key}`, status, createdAt);
  ids[key] = r.lastInsertRowid;
}

async function buatLog(userKey: string, taskKey: string, tanggal: string, jenis: "rencana" | "realisasi") {
  const r = await db
    .query("INSERT INTO task_logs (task_id, user_id, tanggal, jenis, catatan) VALUES (?, ?, ?, ?, 'catatan')")
    .run(ids[taskKey], ids[userKey], tanggal, jenis);
  return r.lastInsertRowid;
}

beforeAll(async () => {
  await runMigrations();

  // Hierarki: atasanA -> supA -> T1;  atasanB -> supB -> T3.
  await buatUser("atasanA", "Dash Atasan A", ["atasan"]);
  await buatUser("atasanB", "Dash Atasan B", ["atasan"]);
  await buatUser("supA", "Dash Supervisi A", ["supervisi"], ids.atasanA);
  await buatUser("supB", "Dash Supervisi B", ["supervisi"], ids.atasanB);
  await buatUser("t1", "Dash Tenaga 1", ["tenaga_ahli"], null, ids.supA);
  await buatUser("t3", "Dash Tenaga 3", ["tenaga_ahli"], null, ids.supB);
  await buatUser("admin", "Dash Admin", ["admin"]);

  for (const [key, nama] of [
    ["projX", "Dash Project X"],
    ["projY", "Dash Project Y"],
  ] as const) {
    const r = await db.query("INSERT INTO projects (nama, is_active) VALUES (?, 1)").run(nama);
    ids[key] = r.lastInsertRowid;
  }

  const lama = "2026-05-01T05:00:00Z";
  await buatTask("tTepat", "projX", "open", lama);
  await buatTask("tBelum", "projY", "open", lama);
  await buatTask("tLewat", "projX", "open", lama);
  await buatTask("tBaru", "projX", "open", "2026-06-17T05:00:00Z"); // 17 Juni 12:00 WIB
  await buatTask("tClosed", "projX", "closed", lama);
  await buatTask("tLintasUser", "projX", "open", lama);
  await buatTask("tLuarTim", "projY", "open", lama);

  // Tim A (T1)
  const logTepat = await buatLog("t1", "tTepat", "2026-06-17", "realisasi");
  await buatLog("t1", "tTepat", "2026-06-24", "rencana"); // rencana baru tidak mereset
  await buatLog("t1", "tBelum", "2026-06-18", "realisasi");
  await buatLog("t1", "tLewat", "2026-06-16", "realisasi");
  await buatLog("t1", "tBaru", "2026-06-23", "rencana"); // belum pernah direalisasi
  await buatLog("t1", "tClosed", "2026-06-01", "realisasi");
  await buatLog("t1", "tLintasUser", "2026-06-22", "rencana");
  // Tim B (T3): realisasi lintas user pada tLintasUser mereset indikatornya; tLuarTim cuma disentuh tim B.
  await buatLog("t3", "tLintasUser", "2026-06-23", "realisasi");
  await buatLog("t3", "tLuarTim", "2026-06-01", "realisasi");

  // Dua kendala + dua lampiran pada satu log: tidak boleh menggandakan baris dashboard.
  for (const n of [1, 2]) {
    await db.query("INSERT INTO kendala (task_log_id, deskripsi, status) VALUES (?, ?, 'open')").run(logTepat, `K${n}`);
    await db
      .query(
        "INSERT INTO attachments (attachable_type, attachable_id, file_path, file_type, nama_asli, ukuran_bytes, uploaded_by) VALUES ('task_log', ?, ?, 'image/jpeg', 'b.jpg', 10, ?)",
      )
      .run(logTepat, `attachments/dash-${n}.jpg`, ids.t1);
  }
});

describe("GET /api/dashboard — akses", () => {
  test("401 tanpa login", async () => {
    const res = await handleGetDashboard(req("/api/dashboard"), HARI_INI);
    expect(res.status).toBe(401);
  });

  test("403 untuk tenaga ahli biasa", async () => {
    expect((await get("t1")).status).toBe(403);
  });

  test("admin melihat semua tenaga ahli, bukan admin/atasan/supervisi", async () => {
    const { status, body } = await get("admin");
    expect(status).toBe(200);
    const nama = body.orang.map((o) => o.nama);
    expect(nama).toContain("Dash Tenaga 1");
    expect(nama).toContain("Dash Tenaga 3");
    for (const bukan of ["Dash Admin", "Dash Atasan A", "Dash Supervisi A"]) expect(nama).not.toContain(bukan);
  });

  test("atasan hanya melihat tenaga ahli lewat supervisinya, bukan tim atasan lain", async () => {
    const a = await get("atasanA");
    expect(a.status).toBe(200);
    expect(a.body.orang.map((o) => o.id)).toEqual([ids.t1]);
    const b = await get("atasanB");
    expect(b.body.orang.map((o) => o.id)).toEqual([ids.t3]);
  });

  test("supervisi hanya melihat tenaga ahli langsung di bawahnya, tanpa dirinya sendiri", async () => {
    const a = await get("supA");
    expect(a.body.orang.map((o) => o.id)).toEqual([ids.t1]);
    const b = await get("supB");
    expect(b.body.orang.map((o) => o.id)).toEqual([ids.t3]);
  });

  test("filter orang di luar cakupan ditolak 403", async () => {
    expect((await get("atasanA", `?userId=${ids.t3}`)).status).toBe(403);
  });

  test("rentang tanggal tidak valid atau terlalu panjang ditolak 400", async () => {
    expect((await get("atasanA", "?dari=2026-06-10&sampai=2026-06-01")).status).toBe(400);
    expect((await get("atasanA", "?dari=abc&sampai=2026-06-01")).status).toBe(400);
    expect((await get("atasanA", "?dari=2026-01-01&sampai=2026-06-01")).status).toBe(400);
  });
});

describe("GET /api/dashboard — kegiatan", () => {
  test("default hari ini; filter tanggal mengembalikan log dalam cakupan saja", async () => {
    const hariIni = await get("atasanA");
    expect(hariIni.body.kegiatan.map((k) => k.taskId)).toEqual([ids.tTepat]); // rencana 24 Juni

    const rentang = await get("atasanA", "?dari=2026-06-01&sampai=2026-06-24");
    expect(rentang.body.kegiatan.every((k) => k.userId === ids.t1)).toBe(true);
    expect(rentang.body.kegiatan.map((k) => k.taskId)).not.toContain(ids.tLuarTim);
  });

  test("filter project dan orang menyempitkan hasil", async () => {
    const proyek = await get("atasanA", `?dari=2026-06-01&sampai=2026-06-24&projectId=${ids.projY}`);
    expect(proyek.body.kegiatan.map((k) => k.taskId)).toEqual([ids.tBelum]);

    const orang = await get("supA", `?dari=2026-06-01&sampai=2026-06-24&userId=${ids.t1}`);
    expect(orang.body.kegiatan.length).toBeGreaterThan(0);
  });

  test("kendala/lampiran tidak menggandakan baris log", async () => {
    const res = await get("atasanA", "?dari=2026-06-17&sampai=2026-06-17");
    expect(res.body.kegiatan).toHaveLength(1);
    expect(res.body.kegiatan[0]!.taskId).toBe(ids.tTepat);
  });

  test("pilihan project hanya dari project yang dicatat orang dalam cakupan", async () => {
    const res = await get("atasanA");
    expect(res.body.projects.map((p) => p.id).sort()).toEqual([ids.projX, ids.projY].sort());
  });
});

describe("GET /api/dashboard — task nyangkut (ADR-0017)", () => {
  test("tepat 5 hari kerja dan lebih = nyangkut; 4 hari belum", async () => {
    const res = await get("atasanA");
    const byTask = new Map(res.body.nyangkut.map((n) => [n.taskId, n]));
    expect(byTask.get(ids.tTepat)?.hariKerjaTanpaRealisasi).toBe(5);
    expect(byTask.get(ids.tLewat)?.hariKerjaTanpaRealisasi).toBe(6);
    expect(byTask.has(ids.tBelum)).toBe(false);
  });

  test("belum pernah direalisasi dihitung dari tanggal dibuat, rencana baru tidak mereset", async () => {
    const res = await get("atasanA");
    const baru = res.body.nyangkut.find((n) => n.taskId === ids.tBaru);
    expect(baru?.pernahRealisasi).toBe(false);
    expect(baru?.acuanTanggal).toBe("2026-06-17");
    expect(baru?.hariKerjaTanpaRealisasi).toBe(5);
    // tTepat punya rencana 24 Juni, tetap nyangkut.
    expect(res.body.nyangkut.some((n) => n.taskId === ids.tTepat)).toBe(true);
  });

  test("task closed tidak masuk; realisasi lintas user mereset indikator", async () => {
    const res = await get("atasanA");
    const taskIds = res.body.nyangkut.map((n) => n.taskId);
    expect(taskIds).not.toContain(ids.tClosed);
    expect(taskIds).not.toContain(ids.tLintasUser);
  });

  test("hanya task yang disentuh tim dalam cakupan; tidak ada duplikat meski banyak log/kendala/lampiran", async () => {
    const a = await get("atasanA");
    const taskIds = a.body.nyangkut.map((n) => n.taskId);
    expect(taskIds).not.toContain(ids.tLuarTim);
    expect(new Set(taskIds).size).toBe(taskIds.length);
    expect([...taskIds].sort()).toEqual([ids.tTepat, ids.tLewat, ids.tBaru].sort());

    const b = await get("atasanB");
    expect(b.body.nyangkut.map((n) => n.taskId)).toEqual([ids.tLuarTim]);
  });

  test("filter project ikut menyaring indikator", async () => {
    const res = await get("atasanA", `?projectId=${ids.projY}`);
    expect(res.body.nyangkut).toEqual([]);
  });
});

describe("hitungHariKerja", () => {
  test("melewati akhir pekan: Jumat -> Senin berikutnya = 1 hari kerja", () => {
    expect(hitungHariKerja("2026-06-19", "2026-06-22", [])).toBe(1);
  });

  test("hari acuan tidak dihitung, hari akhir dihitung", () => {
    expect(hitungHariKerja("2026-06-17", "2026-06-24", [])).toBe(5);
    expect(hitungHariKerja("2026-06-24", "2026-06-24", [])).toBe(0);
  });

  test("libur tambahan mengurangi hitungan", () => {
    const libur = [{ mulai: "2026-06-22", akhir: "2026-06-23" }];
    expect(hitungHariKerja("2026-06-17", "2026-06-24", libur)).toBe(3);
  });
});
