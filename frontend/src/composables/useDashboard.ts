import { computed, type Ref } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import { fetchDashboard, type DashboardFilter } from "@/lib/api";

export function useDashboardQuery(filter: Ref<DashboardFilter>) {
  return useQuery({
    queryKey: computed(() => ["dashboard", filter.value]),
    queryFn: () => fetchDashboard(filter.value),
    placeholderData: keepPreviousData,
    retry: false,
  });
}
