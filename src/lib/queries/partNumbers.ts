import { supabase } from "@/lib/supabase"
import type { PartNumber } from "@/types/database"

export async function fetchPartNumbers() {
  const { data, error } = await supabase
    .from("part_numbers")
    .select("*")
    .order("code")
  if (error) throw error
  return data as PartNumber[]
}

export async function upsertPartNumber(pn: Omit<PartNumber, "id"> & { id?: string }) {
  const { data, error } = await supabase
    .from("part_numbers")
    .upsert(pn)
    .select()
    .single()
  if (error) throw error
  return data as PartNumber
}
