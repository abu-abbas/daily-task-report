import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { Ref } from "vue";
import { fetchLaporanTim, fetchStatusLaporanSaya, kirimLaporan } from "@/lib/api";

export function useStatusLaporanSayaQuery(bulan: Ref<string>) {
  return useQuery({ queryKey: ["laporan-terkirim", "saya", bulan], queryFn: () => fetchStatusLaporanSaya(bulan.value) });
}

export function useLaporanTimQuery(bulan: Ref<string>) {
  return useQuery({ queryKey: ["laporan-terkirim", "tim", bulan], queryFn: () => fetchLaporanTim(bulan.value) });
}

export function useKirimLaporan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bulan: string) => kirimLaporan(bulan),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["laporan-terkirim"] }),
  });
}
