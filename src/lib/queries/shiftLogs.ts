import { supabase } from "@/lib/supabase"
import type {
  ShiftLog,
  DowntimeEntry,
  ProductionEntry,
} from "@/types/database"

export interface ShiftLogWithDetails extends ShiftLog {
  shifts: { name: string; start_time: string; end_time: string; duration_minutes: number }
  downtime_entries: DowntimeEntry[]
  production_entries: (ProductionEntry & { part_numbers: { code: string; description: string } })[]
}

export async function fetchShiftLog(machineId: string, shiftId: number, logDate: string) {
  const { data, error } = await supabase
    .from("shift_logs")
    .select("*")
    .eq("machine_id", machineId)
    .eq("shift_id", shiftId)
    .eq("log_date", logDate)
    .maybeSingle()
  if (error) throw error
  return data as ShiftLog | null
}

export async function fetchShiftLogById(shiftLogId: string) {
  const { data, error } = await supabase
    .from("shift_logs")
    .select("*")
    .eq("id", shiftLogId)
    .single()
  if (error) throw error
  return data as ShiftLog
}

export async function fetchShiftLogsForMachine(machineId: string, limit = 20) {
  const { data, error } = await supabase
    .from("shift_logs")
    .select(`
      *,
      shifts ( name, start_time, end_time, duration_minutes ),
      downtime_entries ( id, category, minutes, notes ),
      production_entries ( id, part_number_id, qty_produced, qty_rejected, part_numbers ( code, description ) )
    `)
    .eq("machine_id", machineId)
    .order("log_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit)
  if (error) throw error
  return data as unknown as ShiftLogWithDetails[]
}

export async function fetchDowntimeEntries(shiftLogId: string) {
  const { data, error } = await supabase
    .from("downtime_entries")
    .select("*")
    .eq("shift_log_id", shiftLogId)
    .order("id")
  if (error) throw error
  return data as DowntimeEntry[]
}

export async function fetchProductionEntries(shiftLogId: string) {
  const { data, error } = await supabase
    .from("production_entries")
    .select("*")
    .eq("shift_log_id", shiftLogId)
    .order("id")
  if (error) throw error
  return data as ProductionEntry[]
}

/**
 * Save the entire shift log atomically:
 * 1. Upsert shift_log
 * 2. Delete old downtime_entries & production_entries
 * 3. Re-insert new ones
 */
export async function saveShiftLog(params: {
  machineId: string
  shiftId: number
  logDate: string
  notes: string
  downtimeEntries: Omit<DowntimeEntry, "id" | "shift_log_id">[]
  productionEntries: Omit<ProductionEntry, "id" | "shift_log_id">[]
  existingShiftLogId?: string
}) {
  const { machineId, shiftId, logDate, notes, downtimeEntries, productionEntries, existingShiftLogId } = params

  // 1. Upsert shift_log
  let shiftLogId = existingShiftLogId
  if (shiftLogId) {
    const { error } = await supabase
      .from("shift_logs")
      .update({ notes })
      .eq("id", shiftLogId)
    if (error) throw error
  } else {
    const { data, error } = await supabase
      .from("shift_logs")
      .insert({ machine_id: machineId, shift_id: shiftId, log_date: logDate, notes })
      .select()
      .single()
    if (error) throw error
    shiftLogId = data.id
  }

  // 2. Delete old entries
  const { error: delDt } = await supabase
    .from("downtime_entries")
    .delete()
    .eq("shift_log_id", shiftLogId)
  if (delDt) throw delDt

  const { error: delPr } = await supabase
    .from("production_entries")
    .delete()
    .eq("shift_log_id", shiftLogId)
  if (delPr) throw delPr

  // 3. Re-insert
  if (downtimeEntries.length > 0) {
    const { error } = await supabase
      .from("downtime_entries")
      .insert(downtimeEntries.map((e) => ({ ...e, shift_log_id: shiftLogId })))
    if (error) throw error
  }

  if (productionEntries.length > 0) {
    const { error } = await supabase
      .from("production_entries")
      .insert(productionEntries.map((e) => ({ ...e, shift_log_id: shiftLogId })))
    if (error) throw error
  }

  return shiftLogId
}
