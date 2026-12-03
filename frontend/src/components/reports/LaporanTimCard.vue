<script setup lang="ts">
import { computed } from "vue";
import { FileDown } from "@lucide/vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { laporanTerkirimUrl } from "@/lib/api";
import { LOCALE } from "@/lib/locale";
import { useLaporanTimQuery } from "@/composables/useLaporanTerkirim";

const props = defineProps<{ bulan: string; bulanLabel: string }>();
const query = useLaporanTimQuery(computed(() => props.bulan));

const waktuFmt = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" });
</script>

<template>
  <section v-if="query.data.value && query.data.value.orang.length > 0" class="rounded-lg border p-4" aria-labelledby="laporan-tim-judul">
    <h2 id="laporan-tim-judul" class="text-base font-semibold">Laporan tim — {{ bulanLabel }}</h2>
    <p class="mb-3 text-sm text-muted-foreground">
      Laporan baru bisa dilihat setelah tenaga ahli mengirimnya. Hanya baca.
    </p>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nama</TableHead>
          <TableHead>Status</TableHead>
          <TableHead class="text-right">Laporan</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="o in query.data.value.orang" :key="o.id">
          <TableCell>{{ o.nama }}</TableCell>
          <TableCell>
            <Badge v-if="o.dikirimAt" variant="secondary">Terkirim {{ waktuFmt.format(new Date(o.dikirimAt)) }}</Badge>
            <Badge v-else variant="outline">Belum dikirim</Badge>
          </TableCell>
          <TableCell class="text-right">
            <Button v-if="o.dikirimAt" as-child size="sm" variant="outline">
              <a :href="laporanTerkirimUrl(o.id, bulan)" :aria-label="`Unduh laporan ${o.nama}`">
                <FileDown class="size-4" />
                Unduh
              </a>
            </Button>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </section>
</template>
