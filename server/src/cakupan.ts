import { eq, inArray } from "drizzle-orm";
import { db } from "./db";
import { userRoles, users } from "./schema";
import type { AuthContext } from "./types";

// Cakupan tim (ADR-0031/0034): supervisi melihat tenaga ahli yang supervisi_id-nya dirinya;
// atasan melihat tenaga ahli lewat supervisi yang atasan_id-nya dirinya. Admin melihat semua
// tenaga ahli HANYA untuk Dashboard (termasukAdmin; keputusan pemilik 2026-12-03). Riwayat dan
// lampiran memakai cakupan tanpa admin (ADR-0034: admin bukan hak baca laporan orang lain).
// Diri sendiri tidak ikut — catatan sendiri dibaca di Riwayat.
export async function orangDalamCakupan(
  ctx: AuthContext,
  opsi: { termasukAdmin: boolean },
): Promise<{ id: number; nama: string }[]> {
  const peta = new Map<number, string>();
  if (opsi.termasukAdmin && ctx.roles.includes("admin")) {
    const rows = await db
      .select({ id: users.id, nama: users.nama })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.user_id, users.id))
      .where(eq(userRoles.role, "tenaga_ahli"));
    for (const r of rows) peta.set(r.id, r.nama);
  }
  if (ctx.roles.includes("supervisi")) {
    const rows = await db
      .select({ id: users.id, nama: users.nama })
      .from(users)
      .where(eq(users.supervisi_id, ctx.user.id));
    for (const r of rows) peta.set(r.id, r.nama);
  }
  if (ctx.roles.includes("atasan")) {
    const bawahan = await db.select({ id: users.id }).from(users).where(eq(users.atasan_id, ctx.user.id));
    if (bawahan.length > 0) {
      const rows = await db
        .select({ id: users.id, nama: users.nama })
        .from(users)
        .where(
          inArray(
            users.supervisi_id,
            bawahan.map((b) => b.id),
          ),
        );
      for (const r of rows) peta.set(r.id, r.nama);
    }
  }
  peta.delete(ctx.user.id);
  return [...peta.entries()].map(([id, nama]) => ({ id, nama })).sort((a, b) => a.nama.localeCompare(b.nama));
}

