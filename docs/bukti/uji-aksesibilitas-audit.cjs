// Audit aksesibilitas axe-core (WCAG 2.0/2.1 A dan AA). Butuh: npm i axe-core (di luar repo), server :3001 dengan data contoh, vite :5173.
const { chromium } = require('playwright');
const fs = require('fs');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = 'http://localhost:5173';
const akun = {
  ta: ['ta@uji.test', 'uji-pass-123', ['/', '/input', '/riwayat', '/laporan']],
  atasan: ['atasan@uji.test', 'uji-pass-123', ['/dashboard', '/riwayat']],
  admin: ['admin@uji.test', 'uji-admin-123', ['/admin/users', '/admin/projects', '/admin/holidays']],
};
const hasil = [];
(async () => {
  const b = await chromium.launch();
  for (const [peran, [email, pw, rute]] of Object.entries(akun)) {
    for (const [tema, ukuran] of [['light', { width: 1280, height: 900 }], ['dark', { width: 390, height: 844 }]]) {
      const ctx = await b.newContext({ viewport: ukuran, colorScheme: tema });
      const page = await ctx.newPage();
      await page.goto(BASE + '/login');
      await page.getByPlaceholder('nama@kantor.test').fill(email);
      await page.locator('input[type=password]').fill(pw);
      await page.getByRole('button', { name: 'Masuk', exact: true }).click();
      await page.waitForURL(u => !u.pathname.startsWith('/login'));
      for (const r of (peran === 'ta' && tema === 'light' ? ['/login', ...rute] : rute)) {
        if (r === '/login') { const p2 = await (await b.newContext({ viewport: ukuran, colorScheme: tema })).newPage(); await p2.goto(BASE + '/login'); await p2.waitForTimeout(600); await p2.evaluate(axeSrc); const x = await p2.evaluate(() => axe.run({ runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] })); hasil.push({ peran: 'anon', tema, ukuran: ukuran.width, rute: r, v: x.violations }); continue; }
        await page.goto(BASE + r); await page.waitForTimeout(1500);
        await page.evaluate(axeSrc);
        const x = await page.evaluate(() => axe.run({ runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] }));
        hasil.push({ peran, tema, ukuran: ukuran.width, rute: r, v: x.violations });
      }
      await ctx.close();
    }
  }
  fs.writeFileSync(process.env.OUT_JSON || '/tmp/axe.json', JSON.stringify(hasil));
  const agg = {};
  for (const h of hasil) for (const v of h.v) { const k = v.id; agg[k] ??= { impact: v.impact, help: v.help, hal: new Set(), n: 0, contoh: v.nodes[0].html.slice(0,140) }; agg[k].hal.add(`${h.peran}${h.rute}@${h.tema}${h.ukuran}`); agg[k].n += v.nodes.length; }
  for (const [k, a] of Object.entries(agg)) console.log(k, a.impact, a.n, '|', a.help, '|', [...a.hal].slice(0,4).join(','), '|', a.contoh);
  console.log('halaman diperiksa:', hasil.length, 'pelanggaran jenis:', Object.keys(agg).length);
  await b.close();
})();
