import { supabase } from "@/lib/supabase"
import type { MachinePnCapacity } from "@/types/database"

export async function fetchCapacities() {
  const { data, error } = await supabase
    .from("machine_pn_capacity")
    .select("*, machines(name, code), part_numbers(code, description)")
    .order("valid_from", { ascending: false })
  if (error) throw error
  return (data ?? []).map((row: Record<string, unknown>) => {
    const machines = row.machines as Record<string, string> | null
    const part_numbers = row.part_numbers as Record<string, string> | null
    return {
      id: row.id as string,
      machine_id: row.machine_id as string,
      part_number_id: row.part_number_id as string,
      target_qty_per_8h: row.target_qty_per_8h as number,
      cycle_time_sec: row.cycle_time_sec as number,
      valid_from: row.valid_from as string,
      machine_name: machines?.name ?? "",
      machine_code: machines?.code ?? "",
      part_number_code: part_numbers?.code ?? "",
      part_number_description: part_numbers?.description ?? "",
    }
  })
}

export async function fetchCapacitiesForMachine(machineId: string) {
  const { data, error } = await supabase
    .from("machine_pn_capacity")
    .select("*, part_numbers(code, description)")
    .eq("machine_id", machineId)
    .order("valid_from", { ascending: false })
  if (error) throw error
  return data as (MachinePnCapacity & { part_numbers: { code: string; description: string } })[]
}

export async function insertCapacity(cap: {
  machine_id: string
  part_number_id: string
  target_qty_per_8h: number
  valid_from: string
}) {
  const { data, error } = await supabase
    .from("machine_pn_capacity")
    .insert(cap)
    .select()
    .single()
  if (error) throw error
  return data as MachinePnCapacity
}
