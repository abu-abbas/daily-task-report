// Uji tempel (Ctrl+V dari clipboard), seret (CDP drag event), dan pilih file untuk lampiran. Butuh server :3001, vite :5173, akun ta@uji.test. Jalankan: node docs/bukti/uji-lampiran.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const S = __dirname;
const fs0 = require('fs');
const PNG = process.env.PNG_UJI || require('path').resolve(__dirname, '../manual/img/04-input-harian.png');
const res = [];
const ok = (n, v, d = '') => { res.push({ n, v: !!v, d }); console.log(v ? 'LOLOS' : 'GAGAL', n, d); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173/login');
  await page.getByPlaceholder('nama@kantor.test').fill('ta@uji.test');
  await page.locator('input[type=password]').fill('uji-pass-123');
  await page.getByRole('button', { name: 'Masuk', exact: true }).click();
  await page.waitForURL(u => !u.pathname.startsWith('/login'));
  const hariIni = await (await page.request.get('http://localhost:5173/api/task-logs/daily')).json();
  if (hariIni.checklist.length && hariIni.checklist[0].realisasiCatatan === null) {
    const r = await page.request.post('http://localhost:5173/api/task-logs', { data: { items: [{ taskId: hariIni.checklist[0].taskId, jenis: 'realisasi', catatan: 'selesai dikerjakan' }] } });
    console.log('simpan realisasi', r.status());
  }
  await page.goto('http://localhost:5173/input');
  await page.getByText('Buat modul laporan').first().waitFor();
  await page.waitForTimeout(800);
  const area = page.locator('div.grid.rounded-md[tabindex="0"]').filter({ has: page.getByRole('button', { name: 'Lampiran' }) }).first();
  const jumlah = async () => { await page.waitForTimeout(1200); return area.locator('img').count(); };
  const awal = await jumlah();
  ok('area lampiran ditemukan', await area.count() === 1, `gambar awal=${awal}`);

  // 1. Tempel sungguhan: tulis PNG ke clipboard OS-nya browser, fokus, Ctrl+V.
  const b64 = fs.readFileSync(PNG).toString('base64');
  await page.evaluate(async (b64) => {
    const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Blob([u], { type: 'image/png' }) })]);
  }, b64);
  await area.focus();
  await page.keyboard.press('Control+V');
  const setelahTempel = await jumlah();
  ok('Ctrl+V menempel gambar dari clipboard', setelahTempel === awal + 1, `${awal} -> ${setelahTempel}`);

  // 2. Seret sungguhan lewat CDP (Input.dispatchDragEvent dengan file dari disk).
  const cdp = await ctx.newCDPSession(page);
  const box = await area.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const data = { items: [], files: [PNG], dragOperationsMask: 1 };
  await cdp.send('Input.dispatchDragEvent', { type: 'dragEnter', x, y, data });
  await cdp.send('Input.dispatchDragEvent', { type: 'dragOver', x, y, data });
  await cdp.send('Input.dispatchDragEvent', { type: 'drop', x, y, data });
  const setelahSeret = await jumlah();
  ok('seret file dari disk (CDP) menambah lampiran', setelahSeret === setelahTempel + 1, `${setelahTempel} -> ${setelahSeret}`);

  // 3. Pilih file lewat dialog pemilih file sungguhan.
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /Lampiran|Tambah lampiran|Pilih/ }).first().click()]);
  await fc.setFiles(PNG);
  const setelahPilih = await jumlah();
  ok('pilih file lewat file chooser menambah lampiran', setelahPilih === setelahSeret + 1, `${setelahSeret} -> ${setelahPilih}`);

  // 4. Tempel teks biasa tidak boleh menambah lampiran.
  await page.evaluate(() => navigator.clipboard.writeText('bukan gambar'));
  await area.focus(); await page.keyboard.press('Control+V');
  const setelahTeks = await jumlah();
  ok('tempel teks tidak menambah lampiran', setelahTeks === setelahPilih, `${setelahPilih} -> ${setelahTeks}`);

  // 5. Dibatasi 5 per log: tempel terus sampai batas.
  for (let i = 0; i < 6; i++) {
    await page.evaluate(async (b64) => {
      const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Blob([u], { type: 'image/png' }) })]);
    }, b64);
    await area.focus(); await page.keyboard.press('Control+V'); await page.waitForTimeout(500);
  }
  const akhir = await jumlah();
  ok('maksimal 5 lampiran per log', akhir === 5, `akhir=${akhir}`);
  await page.screenshot({ path: `${process.env.OUT_DIR || S}/uji-lampiran.png`, fullPage: true });
  fs.writeFileSync(`${process.env.OUT_DIR || S}/uji-lampiran.json`, JSON.stringify(res, null, 2));
  await browser.close();
  process.exit(res.every(r => r.v) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
