const { chromium } = require('playwright');
const OUT = '/home/user/daily-task-report/docs/bukti';
const BASE = 'http://localhost:5173';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
const hasil = [];
const cek = (nama, ok, info = '') => { hasil.push({ nama, ok, info }); console.log(ok ? 'PASS' : 'FAIL', nama, info); };

async function login(page, email, pw) {
  await page.goto(BASE + '/login');
  await page.getByPlaceholder('nama@kantor.test').fill(email);
  await page.locator('input[type=password]').fill(pw);
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await page.waitForURL(u => !u.pathname.startsWith('/login'));
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await login(page, 'ta@uji.test', 'uji-pass-123');

  // A. Simpan tetap di halaman + kendala/lampiran muncul
  await page.goto(BASE + '/input');
  await page.getByText('Buat modul laporan').first().waitFor();
  await page.getByLabel('Buat modul laporan').first().click();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await page.getByRole('button', { name: 'Ya, simpan' }).click();
  await page.getByText('Input harian tersimpan').waitFor();
  cek('A1 setelah Simpan tetap di /input', new URL(page.url()).pathname === '/input', page.url());
  const lampiranBtn = page.getByRole('button', { name: 'Lampiran' }).first();
  await lampiranBtn.waitFor({ timeout: 5000 }).catch(() => {});
  cek('A2 tombol Lampiran muncul setelah simpan', await lampiranBtn.isVisible());
  await page.screenshot({ path: `${OUT}/a-simpan-tetap-di-halaman.png` });

  // C. paste & drag-drop & penolakan
  const area = page.locator('[tabindex="0"]').filter({ has: page.getByRole('button', { name: 'Lampiran' }) }).last();
  const mk = (name, type, buf) => ({ name, type, data: [...buf] });
  const kirim = async (kind, f) => area.evaluate((el, { kind, f }) => {
    const file = new File([new Uint8Array(f.data)], f.name, { type: f.type });
    const dt = new DataTransfer(); dt.items.add(file);
    if (kind === 'drop') el.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
    else el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, { kind, f });
  const jumlahImg = () => page.locator('img[alt$=".png"], img[alt$=".jpg"]').count();
  await kirim('paste', mk('tempel.png', 'image/png', png));
  await page.waitForFunction(() => document.querySelectorAll('img[alt="tempel.png"]').length === 1, null, { timeout: 8000 }).catch(() => {});
  cek('C1 tempel (Ctrl+V) gambar -> terunggah', (await page.locator('img[alt="tempel.png"]').count()) === 1);
  await kirim('drop', mk('seret.png', 'image/png', png));
  await page.waitForFunction(() => document.querySelectorAll('img[alt="seret.png"]').length === 1, null, { timeout: 8000 }).catch(() => {});
  cek('C2 seret-lepas gambar -> terunggah', (await page.locator('img[alt="seret.png"]').count()) === 1);
  await kirim('drop', mk('bukan.png', 'text/plain', Buffer.from('halo')));
  await page.getByText('hanya JPG/PNG yang diizinkan').waitFor({ timeout: 5000 }).catch(() => {});
  cek('C3 file non-gambar ditolak dengan pesan', await page.getByText('hanya JPG/PNG yang diizinkan').first().isVisible());
  cek('C3b file ditolak tidak muncul sebagai lampiran', (await page.locator('img[alt="bukan.png"]').count()) === 0);
  await page.screenshot({ path: `${OUT}/c-lampiran-tempel-seret.png` });

  // B. peringatan perubahan belum tersimpan
  await page.getByRole('button', { name: 'Tambah rencana' }).click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  await page.getByLabel('Buat modul laporan').first().click(); // uncheck => perubahan
  let dialogMsg = null;
  page.once('dialog', async d => { dialogMsg = d.message(); await d.dismiss(); });
  await page.getByRole('link', { name: 'Riwayat' }).first().click();
  await page.waitForTimeout(500);
  cek('B1 pindah halaman dengan perubahan -> muncul peringatan', !!dialogMsg, dialogMsg ?? '');
  cek('B2 batal -> tetap di /input', new URL(page.url()).pathname === '/input');
  await page.getByLabel('Buat modul laporan').first().click(); // kembalikan = tidak ada perubahan
  await page.getByRole('link', { name: 'Riwayat' }).first().click();
  await page.waitForURL('**/riwayat', { timeout: 5000 }).catch(() => {});
  cek('B3 tanpa perubahan -> pindah halaman tanpa peringatan', new URL(page.url()).pathname === '/riwayat');

  // D. dashboard: tenaga ahli tidak punya akses
  const r = await page.evaluate(() => fetch('/api/dashboard').then(x => x.status));
  cek('D1 tenaga ahli: GET /api/dashboard = 403', r === 403, String(r));
  cek('D2 tenaga ahli: tidak ada menu Dashboard tim', (await page.getByText('Dashboard tim').count()) === 0);
  await ctx.clearCookies();

  // D. atasan
  await login(page, 'atasan@uji.test', 'uji-pass-123');
  cek('D3 atasan: menu Dashboard tim tampil', (await page.getByText('Dashboard tim').count()) > 0);
  await page.goto(BASE + '/dashboard');
  await page.getByText('Kegiatan tim').waitFor();
  await page.getByText('Tono Tenaga').first().waitFor({ timeout: 8000 }).catch(() => {});
  cek('D4 atasan melihat kegiatan Tono Tenaga', (await page.getByText('Tono Tenaga').count()) > 0);
  await page.screenshot({ path: `${OUT}/d-dashboard-atasan.png`, fullPage: true });
  await ctx.clearCookies();

  // D. supervisi
  await login(page, 'sup@uji.test', 'uji-pass-123');
  const rs = await page.evaluate(() => fetch('/api/dashboard').then(x => x.status));
  cek('D5 supervisi: GET /api/dashboard = 200', rs === 200, String(rs));
  await ctx.clearCookies();

  // D. admin
  await login(page, 'admin@uji.test', 'uji-admin-123');
  const ra = await page.evaluate(() => fetch('/api/dashboard').then(x => x.status));
  cek('D6 admin boleh melihat Dashboard (keputusan pemilik 2026-12-03): 200', ra === 200, String(ra));

  // mobile + dark: input harian
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark' });
  const mp = await m.newPage();
  await login(mp, 'ta@uji.test', 'uji-pass-123');
  await mp.goto(BASE + '/input');
  await mp.getByText('Buat modul laporan').first().waitFor();
  await mp.screenshot({ path: `${OUT}/e-input-mobile-dark.png`, fullPage: true });

  require('fs').writeFileSync(OUT + '/hasil-uji.json', JSON.stringify(hasil, null, 2));
  console.log(`\n${hasil.filter(h => h.ok).length}/${hasil.length} lolos`);
  await browser.close();
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });
