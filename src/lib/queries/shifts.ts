import { supabase } from "@/lib/supabase"
import type { Shift } from "@/types/database"

export async function fetchShifts() {
  const { data, error } = await supabase
    .from("shifts")
    .select("*")
    .order("start_time")
  if (error) throw error
  return data as Shift[]
}
