<script setup lang="ts">
import { computed, ref } from "vue";
import { AlertTriangle } from "@lucide/vue";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import MiniMarkdownText from "@/components/input-harian/MiniMarkdownText.vue";
import ProjectBadge from "@/components/input-harian/ProjectBadge.vue";
import { ApiError, type DashboardFilter } from "@/lib/api";
import { formatTanggalPanjang, TIMEZONE } from "@/lib/locale";
import { useDashboardQuery } from "@/composables/useDashboard";

// Dashboard atasan/supervisi (Stage 6, ADR-0017): kegiatan tim per tanggal + task nyangkut.
// Cakupan tim ditentukan server dari hierarki; halaman ini cuma menampilkan dan memfilter.
function tanggalLokal(offsetHari: number): string {
  const d = new Date(Date.now() + offsetHari * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(d);
}

const dari = ref(tanggalLokal(-6));
const sampai = ref(tanggalLokal(0));
const projectFilter = ref("all");
const orangFilter = ref("all");

const filter = computed<DashboardFilter>(() => ({
  dari: dari.value,
  sampai: sampai.value,
  projectId: projectFilter.value === "all" ? undefined : Number(projectFilter.value),
  userId: orangFilter.value === "all" ? undefined : Number(orangFilter.value),
}));
const query = useDashboardQuery(filter);
const data = computed(() => query.data.value);
const rentangValid = computed(() => dari.value !== "" && sampai.value !== "" && dari.value <= sampai.value);

const errorMessage = computed(() =>
  query.error.value instanceof ApiError ? query.error.value.message : "Gagal memuat data, coba muat ulang.",
);

// Kegiatan dikelompokkan per tanggal lalu per orang — server sudah mengurutkan tanggal terbaru dulu.
const kegiatanPerTanggal = computed(() => {
  const perTanggal = new Map<string, Map<number, { nama: string; items: NonNullable<typeof data.value>["kegiatan"] }>>();
  for (const k of data.value?.kegiatan ?? []) {
    const orang = perTanggal.get(k.tanggal) ?? new Map();
    const entri = orang.get(k.userId) ?? { nama: k.userNama, items: [] };
    entri.items.push(k);
    orang.set(k.userId, entri);
    perTanggal.set(k.tanggal, orang);
  }
  return [...perTanggal.entries()].map(([tanggal, orang]) => ({ tanggal, orang: [...orang.values()] }));
});
</script>

<template>
  <div class="grid gap-4">
    <h1 class="text-lg font-semibold">Dashboard tim</h1>

    <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div class="grid gap-1.5">
        <label for="dash-dari" class="text-xs font-medium text-muted-foreground">Dari</label>
        <Input id="dash-dari" v-model="dari" type="date" />
      </div>
      <div class="grid gap-1.5">
        <label for="dash-sampai" class="text-xs font-medium text-muted-foreground">Sampai</label>
        <Input id="dash-sampai" v-model="sampai" type="date" />
      </div>
      <div class="grid gap-1.5">
        <label for="dash-orang" class="text-xs font-medium text-muted-foreground">Orang</label>
        <NativeSelect id="dash-orang" v-model="orangFilter" class="w-full">
          <NativeSelectOption value="all">Semua orang</NativeSelectOption>
          <NativeSelectOption v-for="o in data?.orang ?? []" :key="o.id" :value="String(o.id)">
            {{ o.nama }}
          </NativeSelectOption>
        </NativeSelect>
      </div>
      <div class="grid gap-1.5">
        <label for="dash-project" class="text-xs font-medium text-muted-foreground">Project</label>
        <NativeSelect id="dash-project" v-model="projectFilter" class="w-full">
          <NativeSelectOption value="all">Semua project</NativeSelectOption>
          <NativeSelectOption v-for="p in data?.projects ?? []" :key="p.id" :value="String(p.id)">
            {{ p.nama }}
          </NativeSelectOption>
        </NativeSelect>
      </div>
    </div>

    <p v-if="!rentangValid" class="text-sm text-destructive">Tanggal awal tidak boleh setelah tanggal akhir.</p>
    <p v-else-if="query.isPending.value" class="text-sm text-muted-foreground">Memuat data...</p>
    <p v-else-if="query.isError.value" class="text-sm text-destructive">{{ errorMessage }}</p>

    <template v-else-if="data">
      <p v-if="data.orang.length === 0" class="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
        Belum ada tenaga ahli di bawah Anda.
      </p>

      <Card v-if="data.orang.length > 0">
        <CardHeader class="flex flex-row items-center gap-3 space-y-0">
          <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <AlertTriangle class="size-5" aria-hidden="true" />
          </div>
          <div class="grid gap-0.5">
            <CardTitle class="text-base leading-snug">Task nyangkut</CardTitle>
            <CardDescription>
              Task terbuka tanpa realisasi {{ data.batasAmbang }} hari kerja atau lebih.
            </CardDescription>
          </div>
          <Badge variant="secondary" class="ml-auto shrink-0 self-start">{{ data.nyangkut.length }} task</Badge>
        </CardHeader>
        <CardContent class="grid gap-2">
          <p v-if="data.nyangkut.length === 0" class="text-sm text-muted-foreground">Tidak ada task yang nyangkut.</p>
          <div v-for="n in data.nyangkut" :key="n.taskId" class="grid gap-1 rounded-md border p-3 text-sm">
            <div class="flex items-start justify-between gap-2">
              <p class="font-medium">{{ n.deskripsi }}</p>
              <Badge variant="secondary" class="shrink-0">{{ n.hariKerjaTanpaRealisasi }} hari kerja</Badge>
            </div>
            <ProjectBadge :nama="n.projectNama" class="justify-self-start" />
            <p class="text-xs text-muted-foreground">
              {{ n.pernahRealisasi ? "Realisasi terakhir" : "Dibuat" }} {{ formatTanggalPanjang(n.acuanTanggal) }}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card v-if="data.orang.length > 0">
        <CardHeader>
          <CardTitle class="text-base leading-snug">Kegiatan tim</CardTitle>
          <CardDescription>Rencana dan realisasi pada rentang tanggal terpilih.</CardDescription>
        </CardHeader>
        <CardContent class="grid gap-4">
          <p v-if="kegiatanPerTanggal.length === 0" class="text-sm text-muted-foreground">
            Tidak ada kegiatan pada rentang ini.
          </p>
          <div v-for="hari in kegiatanPerTanggal" :key="hari.tanggal" class="grid gap-2">
            <h3 class="text-sm font-medium">{{ formatTanggalPanjang(hari.tanggal) }}</h3>
            <div v-for="o in hari.orang" :key="o.nama" class="grid gap-2 rounded-md border p-3 text-sm">
              <p class="font-medium">{{ o.nama }}</p>
              <div v-for="k in o.items" :key="k.taskLogId" class="grid gap-1 border-t pt-2 first:border-t-0 first:pt-0">
                <div class="flex flex-wrap items-center gap-1">
                  <Badge :variant="k.jenis === 'realisasi' ? 'default' : 'secondary'">
                    {{ k.jenis === "realisasi" ? "Realisasi" : "Rencana" }}
                  </Badge>
                  <span class="font-medium">{{ k.deskripsi }}</span>
                  <ProjectBadge :nama="k.projectNama" />
                </div>
                <MiniMarkdownText v-if="k.catatan" :text="k.catatan" class="text-xs text-muted-foreground" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>
