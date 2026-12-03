import { beforeAll, describe, expect, test } from "bun:test";
import PizZip from "pizzip";

const { runMigrations } = await import("../src/db");
const { db } = await import("./raw-db");
const { login } = await import("../src/auth");
const { handleUploadLaporanTemplate } = await import("../src/routes/laporan-template");
const { handleKirimLaporan, handleStatusLaporanSaya, handleDaftarLaporanTim, handleUnduhLaporanTerkirim } =
  await import("../src/routes/laporan-terkirim");

// Bawahan harus "mengirim" dulu; sebelum itu hanya pemilik yang bisa melihat (ADR-0034).
const PASSWORD = "kata-sandi-aman";
const BULAN = "2026-05";
const ids: Record<string, number> = {};
const tokens: Record<string, string> = {};

function docxMinimal(): Uint8Array {
  const zip = new PizZip();
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file("word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`);
  zip.file("word/document.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>{TA} {BULAN} {NAMA_TENAGA_AHLI} {DATE_END}</w:t></w:r></w:p><w:p><w:r><w:t>{%TIMESHEET}</w:t></w:r></w:p><w:p><w:r><w:t>{%AKTIVITAS}</w:t></w:r></w:p><w:p><w:r><w:t>{%LAMPIRAN_PEKERJAAN}</w:t></w:r></w:p><w:p><w:r><w:t>{%SARAN _REKOMENDASI}</w:t></w:r></w:p></w:body></w:document>`);
  return zip.generate({ type: "uint8array" });
}

function req(path: string, who: string, init: RequestInit = {}): Request {
  return new Request(`http://localhost${path}`, { ...init, headers: { Cookie: `session=${tokens[who]}`, ...(init.headers ?? {}) } });
}
const kirim = (who: string, bulan = BULAN) =>
  handleKirimLaporan(req("/api/laporan-terkirim", who, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bulan }) }));
const unduh = (who: string, userId: number, bulan = BULAN) =>
  handleUnduhLaporanTerkirim(req(`/api/laporan-terkirim/${userId}/file?bulan=${bulan}`, who), String(userId));

async function buatUser(key: string, roles: string[], atasanId: number | null = null, supervisiId: number | null = null) {
  const email = `${key}.kirim@example.test`;
  const r = await db
    .query("INSERT INTO users (nama, email, password_hash, atasan_id, supervisi_id) VALUES (?, ?, ?, ?, ?)")
    .run(`Kirim ${key}`, email, await Bun.password.hash(PASSWORD), atasanId, supervisiId);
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
  await buatUser("taLain", ["tenaga_ahli"]);
  await buatUser("admin", ["admin"]);
});

describe("kirim laporan", () => {
  test("409 bila belum ada template; belum tercatat terkirim", async () => {
    expect((await kirim("ta")).status).toBe(409);
    const s = await (await handleStatusLaporanSaya(req(`/api/laporan-terkirim/saya?bulan=${BULAN}`, "ta"))).json();
    expect(s.dikirimAt).toBeNull();
  });

  test("sebelum dikirim: pemilik 404 (belum ada), atasan/supervisi/admin 404, orang lain 403", async () => {
    const form = new FormData();
    form.set("file", new File([docxMinimal()], "t.docx"));
    const up = await handleUploadLaporanTemplate(req("/api/laporan-template", "ta", { method: "POST", body: form }));
    expect(up.status).toBeLessThan(300);
    for (const who of ["ta", "sup", "atasan", "admin"]) expect((await unduh(who, ids.ta)).status).toBe(404);
    expect((await unduh("supLain", ids.ta)).status).toBe(403);
    expect((await unduh("taLain", ids.ta)).status).toBe(403);
  });

  test("daftar tim: status belum terkirim", async () => {
    const d = await (await handleDaftarLaporanTim(req(`/api/laporan-terkirim/tim?bulan=${BULAN}`, "sup"))).json();
    expect(d.orang).toEqual([{ id: ids.ta, nama: "Kirim ta", dikirimAt: null }]);
  });

  test("setelah dikirim: pemilik, supervisi, atasan, admin bisa unduh; yang lain tetap ditolak", async () => {
    const k = await kirim("ta");
    expect(k.status).toBe(200);
    for (const who of ["ta", "sup", "atasan", "admin"]) {
      const r = await unduh(who, ids.ta);
      expect(r.status).toBe(200);
      expect(r.headers.get("Content-Type")).toContain("wordprocessingml");
      expect(new Uint8Array(await r.arrayBuffer())[0]).toBe(0x50);
    }
    expect((await unduh("supLain", ids.ta)).status).toBe(403);
    expect((await unduh("sup", ids.ta, "2026-06")).status).toBe(404);
    const d = await (await handleDaftarLaporanTim(req(`/api/laporan-terkirim/tim?bulan=${BULAN}`, "atasan"))).json();
    expect(d.orang[0].dikirimAt).not.toBeNull();
    const a = await (await handleDaftarLaporanTim(req(`/api/laporan-terkirim/tim?bulan=${BULAN}`, "admin"))).json();
    expect(a.orang.map((o: { id: number }) => o.id)).toContain(ids.ta);
  });

  test("kirim ulang menimpa (satu baris per bulan)", async () => {
    expect((await kirim("ta")).status).toBe(200);
    const n = await db.query("SELECT COUNT(*) AS n FROM laporan_terkirim WHERE user_id = ?").get(ids.ta) as { n: number };
    expect(Number(n.n)).toBe(1);
  });

  test("bulan tidak valid → 400", async () => {
    expect((await kirim("ta", "2026-13")).status).toBe(400);
  });
});
