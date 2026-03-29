import { useQuery } from "@tanstack/react-query"
import { fetchOeeData, fetchShiftTimeBreakdown, fetchDowntimeByCategory } from "@/lib/queries/oee"

export function useOeeData(dateFrom: string, dateTo: string, machineCodes?: string[]) {
  return useQuery({
    queryKey: ["oee", dateFrom, dateTo, machineCodes],
    queryFn: () => fetchOeeData({ dateFrom, dateTo, machineCodes }),
    enabled: !!dateFrom && !!dateTo,
  })
}

export function useShiftTimeBreakdown(dateFrom: string, dateTo: string, machineCodes?: string[]) {
  return useQuery({
    queryKey: ["shiftTimeBreakdown", dateFrom, dateTo, machineCodes],
    queryFn: () => fetchShiftTimeBreakdown({ dateFrom, dateTo, machineCodes }),
    enabled: !!dateFrom && !!dateTo,
  })
}

export function useDowntimeByCategory(dateFrom: string, dateTo: string, machineCodes?: string[]) {
  return useQuery({
    queryKey: ["downtimeByCategory", dateFrom, dateTo, machineCodes],
    queryFn: () => fetchDowntimeByCategory({ dateFrom, dateTo, machineCodes }),
    enabled: !!dateFrom && !!dateTo,
  })
}
