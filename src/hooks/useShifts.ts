import { useQuery } from "@tanstack/react-query"
import { fetchShifts } from "@/lib/queries/shifts"

export function useShifts() {
  return useQuery({
    queryKey: ["shifts"],
    queryFn: fetchShifts,
  })
}
