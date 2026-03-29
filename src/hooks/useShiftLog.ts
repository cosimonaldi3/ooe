import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  fetchShiftLog,
  fetchShiftLogById,
  fetchShiftLogsForMachine,
  fetchDowntimeEntries,
  fetchProductionEntries,
  saveShiftLog,
} from "@/lib/queries/shiftLogs"

export function useShiftLog(machineId: string | undefined, shiftId: number | undefined, logDate: string | undefined) {
  return useQuery({
    queryKey: ["shiftLog", machineId, shiftId, logDate],
    queryFn: () => fetchShiftLog(machineId!, shiftId!, logDate!),
    enabled: !!machineId && shiftId != null && !!logDate,
  })
}

export function useShiftLogById(shiftLogId: string | undefined) {
  return useQuery({
    queryKey: ["shiftLog", "byId", shiftLogId],
    queryFn: () => fetchShiftLogById(shiftLogId!),
    enabled: !!shiftLogId,
  })
}

export function useShiftLogsForMachine(machineId: string | undefined, limit = 20) {
  return useQuery({
    queryKey: ["shiftLogs", "machine", machineId, limit],
    queryFn: () => fetchShiftLogsForMachine(machineId!, limit),
    enabled: !!machineId,
  })
}

export function useDowntimeEntries(shiftLogId: string | undefined) {
  return useQuery({
    queryKey: ["downtimeEntries", shiftLogId],
    queryFn: () => fetchDowntimeEntries(shiftLogId!),
    enabled: !!shiftLogId,
  })
}

export function useProductionEntries(shiftLogId: string | undefined) {
  return useQuery({
    queryKey: ["productionEntries", shiftLogId],
    queryFn: () => fetchProductionEntries(shiftLogId!),
    enabled: !!shiftLogId,
  })
}

export function useSaveShiftLog() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: saveShiftLog,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["shiftLog"] })
      qc.invalidateQueries({ queryKey: ["shiftLogs"] })
      qc.invalidateQueries({ queryKey: ["downtimeEntries"] })
      qc.invalidateQueries({ queryKey: ["productionEntries"] })
    },
  })
}
