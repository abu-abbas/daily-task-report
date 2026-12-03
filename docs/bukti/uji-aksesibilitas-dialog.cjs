// Audit aksesibilitas axe-core (WCAG 2.0/2.1 A dan AA). Butuh: npm i axe-core (di luar repo), server :3001 dengan data contoh, vite :5173.
const { chromium } = require('playwright'); const fs = require('fs');
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); const BASE='http://localhost:5173';
async function masuk(b,e,p,o){const c=await b.newContext(o);const pg=await c.newPage();await pg.goto(BASE+'/login');await pg.getByPlaceholder('nama@kantor.test').fill(e);await pg.locator('input[type=password]').fill(p);await pg.getByRole('button',{name:'Masuk',exact:true}).click();await pg.waitForURL(u=>!u.pathname.startsWith('/login'));return pg;}
async function cek(pg,nama){await pg.evaluate(axeSrc);const x=await pg.evaluate(()=>axe.run({runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}));console.log(nama,x.violations.length?x.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes[0].html.slice(0,100)).join(' | '):'0 pelanggaran');}
(async()=>{const b=await chromium.launch();
for (const tema of ['light','dark']) {
 const o={viewport:{width:1280,height:900},colorScheme:tema};
 let pg=await masuk(b,'ta@uji.test','uji-pass-123',o);
 await pg.goto(BASE+'/input');await pg.waitForTimeout(1200);
 await pg.getByRole('button',{name:'Tambah rencana'}).click();await pg.waitForTimeout(500);await cek(pg,tema+' dialog tambah rencana');await pg.keyboard.press('Escape');
 await pg.getByRole('button',{name:'Impor dari GitLab'}).click().catch(()=>{});await pg.waitForTimeout(500);await cek(pg,tema+' dialog impor gitlab');await pg.keyboard.press('Escape');
 await pg.getByRole('checkbox',{name:/Izin/}).click().catch(()=>{});await pg.waitForTimeout(300);await cek(pg,tema+' form izin');
 await pg.goto(BASE+'/riwayat');await pg.waitForTimeout(1200);await pg.locator('[data-slot="card"] button:has(p)').first().click();await pg.waitForTimeout(800);await cek(pg,tema+' detail riwayat');
 await pg.goto(BASE+'/laporan');await pg.waitForTimeout(800);await pg.getByRole('button',{name:'Tampilkan'}).click().catch(()=>{});await pg.waitForTimeout(1200);await cek(pg,tema+' laporan pratinjau');
 pg=await masuk(b,'admin@uji.test','uji-admin-123',o);
 await pg.goto(BASE+'/admin/users');await pg.waitForTimeout(1000);await pg.getByRole('button',{name:'Tambah user'}).click();await pg.waitForTimeout(500);await cek(pg,tema+' dialog tambah user');
 await pg.keyboard.press('Escape');await pg.goto(BASE+'/admin/projects');await pg.waitForTimeout(1000);await pg.getByRole('button',{name:'Kelola anggota'}).first().click();await pg.waitForTimeout(500);await cek(pg,tema+' dialog anggota project');
}
await b.close()})();
