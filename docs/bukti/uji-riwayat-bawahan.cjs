// Uji browser Stage 5: supervisi/atasan membaca riwayat bawahan (ADR-0034), hanya baca.
// Butuh server :3001 (data contoh dari reset), vite :5173.
const { chromium } = require('playwright');
const fs = require('fs');
const res = [];
const cek = (n, v, d = '') => { res.push({ n, v: !!v, d }); console.log(v ? 'LOLOS' : 'GAGAL', n, d); };
const BASE = 'http://localhost:5173';
async function masuk(b, email, pw) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/login');
  await page.getByPlaceholder('nama@kantor.test').fill(email);
  await page.locator('input[type=password]').fill(pw);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await page.waitForURL(u => !u.pathname.startsWith('/login'));
  return page;
}
(async () => {
  const b = await chromium.launch();
  for (const [peran, email] of [['supervisi', 'sup@uji.test'], ['atasan', 'atasan@uji.test']]) {
    const page = await masuk(b, email, 'uji-pass-123');
    await page.goto(BASE + '/riwayat');
    const pilih = page.getByRole('combobox', { name: 'Riwayat milik' });
    await pilih.waitFor();
    cek(`${peran}: pemilih riwayat tampil`, true);
    await pilih.click();
    await page.getByRole('option', { name: 'Tono Tenaga' }).click();
    await page.waitForTimeout(1200);
    cek(`${peran}: keterangan hanya baca`, await page.getByText('Tono Tenaga (hanya baca)').count() > 0);
    cek(`${peran}: filter project disembunyikan`, await page.getByText('Semua project').count() === 0);
    const kotak = await page.locator('button[data-tanggal]').evaluateAll(els => els.filter(e => !/bg-muted/.test(e.className)).length);
    cek(`${peran}: heatmap berisi aktivitas Tono`, kotak > 0, String(kotak));
    // pilih tanggal yang punya kendala supaya pemeriksaan "tanpa tombol" tidak kosong-melompong
    const adaKendala = await page.evaluate(async () => {
      for (let d = 1; d <= 30; d++) for (const m of ['2026-11', '2026-12']) {
        const tgl = `${m}-${String(d).padStart(2, '0')}`;
        const r = await fetch(`/api/history/${tgl}?userId=4`).then(x => x.json()).catch(() => null);
        if (r && r.items && r.items.some(i => i.kendala.length > 0)) return tgl;
      }
      return null;
    });
    cek(`${peran}: ada tanggal berkendala untuk diperiksa`, adaKendala, adaKendala);
    await page.locator(`button[data-tanggal="${adaKendala}"]`).click();
    await page.waitForTimeout(800);
    const baris = page.locator('[data-slot="card"] button:has(p)').first();
    await baris.click();
    const dlg = page.getByRole('dialog');
    await dlg.waitFor();
    await page.waitForTimeout(600);
    cek(`${peran}: detail terbuka dan menampilkan kendala`, await dlg.getByText('Kendala').count() > 0);
    cek(`${peran}: tanpa tombol Edit laporan`, await dlg.getByText('Edit laporan ini').count() === 0);
    cek(`${peran}: tanpa tombol tambah/hapus kendala & lampiran`,
      await dlg.getByRole('button', { name: /Tambah kendala|Hapus kendala|Tandai selesai|Lampiran$|Hapus lampiran/ }).count() === 0);
    if (peran === 'supervisi') await page.screenshot({ path: __dirname + '/uji-riwayat-bawahan.png' });
    await page.context().close();
  }
  // tenaga ahli tidak punya pemilih; API menolak userId orang lain
  const page = await masuk(b, 'ta@uji.test', 'uji-pass-123');
  await page.goto(BASE + '/riwayat'); await page.waitForTimeout(1500);
  cek('tenaga ahli: tanpa pemilih riwayat', await page.getByRole('combobox', { name: 'Riwayat milik' }).count() === 0);
  const st = await page.evaluate(() => fetch('/api/activity-log?userId=5').then(r => r.status));
  cek('tenaga ahli: userId orang lain = 403', st === 403, String(st));
  // admin: tidak ada pemilih, 403
  const adm = await masuk(b, 'admin@uji.test', 'uji-admin-123');
  const sa = await adm.evaluate(() => fetch('/api/activity-log?userId=4').then(r => r.status));
  cek('admin: userId bawahan = 403', sa === 403, String(sa));
  fs.writeFileSync(__dirname + '/uji-riwayat-bawahan.json', JSON.stringify(res, null, 2));
  await b.close();
  process.exit(res.every(x => x.v) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
