import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { fetchPartNumbers, upsertPartNumber } from "@/lib/queries/partNumbers"
import type { PartNumber } from "@/types/database"

export function usePartNumbers() {
  return useQuery({
    queryKey: ["partNumbers"],
    queryFn: fetchPartNumbers,
  })
}

export function useUpsertPartNumber() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (pn: Omit<PartNumber, "id"> & { id?: string }) => upsertPartNumber(pn),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["partNumbers"] })
    },
  })
}
