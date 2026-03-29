import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fetchMachines, fetchActiveMachines, upsertMachine, toggleMachineActive } from "@/lib/queries/machines"
import type { Machine } from "@/types/database"

export function useMachines() {
  return useQuery({
    queryKey: ["machines"],
    queryFn: fetchMachines,
  })
}

export function useActiveMachines() {
  return useQuery({
    queryKey: ["machines", "active"],
    queryFn: fetchActiveMachines,
  })
}

export function useUpsertMachine() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (machine: Omit<Machine, "id"> & { id?: string }) => upsertMachine(machine),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["machines"] })
    },
  })
}

export function useToggleMachineActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => toggleMachineActive(id, active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["machines"] })
    },
  })
}
