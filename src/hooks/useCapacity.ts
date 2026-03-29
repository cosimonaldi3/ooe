import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fetchCapacities, fetchCapacitiesForMachine, insertCapacity } from "@/lib/queries/capacity"

export function useCapacities() {
  return useQuery({
    queryKey: ["capacities"],
    queryFn: fetchCapacities,
  })
}

export function useCapacitiesForMachine(machineId: string | undefined) {
  return useQuery({
    queryKey: ["capacities", machineId],
    queryFn: () => fetchCapacitiesForMachine(machineId!),
    enabled: !!machineId,
  })
}

export function useInsertCapacity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: insertCapacity,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["capacities"] })
    },
  })
}
