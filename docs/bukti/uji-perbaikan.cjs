// Uji browser perbaikan: (a) uncheck realisasi tunggal bisa disimpan, (b) hari izin ditandai di heatmap Riwayat.
// Butuh server :3001 (data baru dari reset), vite :5173, akun ta@uji.test.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = __dirname;
const res = [];
const cek = (n, v, d = '') => { res.push({ n, v: !!v, d }); console.log(v ? 'LOLOS' : 'GAGAL', n, d); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173/login');
  await page.getByPlaceholder('nama@kantor.test').fill('ta@uji.test');
  await page.locator('input[type=password]').fill('uji-pass-123');
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await page.waitForURL(u => !u.pathname.startsWith('/login'));
  const daily = async () => (await (await page.request.get('http://localhost:5173/api/task-logs/daily')).json());

  // (a) centang -> simpan -> lepas centang -> Simpan harus aktif -> simpan -> realisasi hilang
  await page.goto('http://localhost:5173/input');
  const cb = page.locator('#realisasi-1');
  await cb.waitFor();
  await cb.click(); // catatan hasil terisi otomatis dari rencana kemarin
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await page.getByRole('button', { name: 'Ya, simpan' }).click();
  await page.getByText('Input harian tersimpan').waitFor();
  cek('a1 realisasi tersimpan', (await daily()).checklist[0].realisasiCatatan !== null);
  await page.waitForTimeout(600);
  await cb.click();
  const simpan = page.getByRole('button', { name: 'Simpan', exact: true });
  cek('a2 tombol Simpan aktif setelah centang dilepas', await simpan.isEnabled());
  await simpan.click();
  await page.getByRole('button', { name: 'Ya, simpan' }).click();
  await page.waitForTimeout(1200);
  cek('a3 realisasi terhapus di server', (await daily()).checklist[0].realisasiCatatan === null);

  // (b) izin di 2026-12-01 -> heatmap kuning + klik membuka detail
  // cari tanggal bulan berjalan yang belum punya log (data contoh sudah berisi izin/realisasi di banyak tanggal)
  let tgl = null;
  for (let d = 1; d <= 3 && !tgl; d++) {
    const t = `2026-12-${String(d).padStart(2, '0')}`;
    const r = await page.request.post('http://localhost:5173/api/leaves', { data: { tanggal: t, jenis: 'sakit', alasan: 'demam' } });
    if (r.status() === 200) tgl = t;
  }
  cek('b0 izin tersimpan', tgl, tgl);
  await page.goto('http://localhost:5173/riwayat');
  const kotak = page.locator(`button[data-tanggal="${tgl}"]`);
  await kotak.waitFor();
  const kelas = await kotak.getAttribute('class');
  cek('b1 kotak hari izin berwarna kuning', /amber/.test(kelas), kelas.match(/bg-amber[^ ]*/)?.[0]);
  await kotak.hover(); await page.waitForTimeout(1200);
  cek('b2 tooltip menyebut jenis izin', await page.locator('[data-slot="tooltip-content"]').filter({ hasText: 'Sakit' }).count() > 0);
  await kotak.click();
  await page.getByRole('dialog').waitFor();
  cek('b3 klik membuka detail berisi izin', await page.getByRole('dialog').getByText('Sakit').count() > 0 && await page.getByRole('dialog').getByText('demam').count() > 0);
  await page.screenshot({ path: `${OUT}/uji-perbaikan-izin.png` });
  fs.writeFileSync(`${OUT}/uji-perbaikan.json`, JSON.stringify(res, null, 2));
  await b.close();
  process.exit(res.every(x => x.v) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
