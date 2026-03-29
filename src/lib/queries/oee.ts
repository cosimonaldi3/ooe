import { supabase } from "@/lib/supabase"
import type { VOee, VShiftTimeBreakdown, VDowntimeByCategory } from "@/types/database"

export async function fetchOeeData(params: {
  dateFrom: string
  dateTo: string
  machineCodes?: string[]
}) {
  let query = supabase
    .from("v_oee")
    .select("*")
    .gte("log_date", params.dateFrom)
    .lte("log_date", params.dateTo)
    .order("log_date")

  if (params.machineCodes && params.machineCodes.length > 0) {
    query = query.in("machine_code", params.machineCodes)
  }

  const { data, error } = await query
  if (error) throw error
  return data as VOee[]
}

export async function fetchShiftTimeBreakdown(params: {
  dateFrom: string
  dateTo: string
  machineCodes?: string[]
}) {
  let query = supabase
    .from("v_shift_time_breakdown")
    .select("*")
    .gte("log_date", params.dateFrom)
    .lte("log_date", params.dateTo)
    .order("log_date")

  if (params.machineCodes && params.machineCodes.length > 0) {
    query = query.in("machine_code", params.machineCodes)
  }

  const { data, error } = await query
  if (error) throw error
  return data as VShiftTimeBreakdown[]
}

export async function fetchDowntimeByCategory(params: {
  dateFrom: string
  dateTo: string
  machineCodes?: string[]
}) {
  let query = supabase
    .from("v_downtime_by_category")
    .select("*")
    .gte("log_date", params.dateFrom)
    .lte("log_date", params.dateTo)
    .order("total_minutes", { ascending: false })

  if (params.machineCodes && params.machineCodes.length > 0) {
    query = query.in("machine_code", params.machineCodes)
  }

  const { data, error } = await query
  if (error) throw error
  return data as VDowntimeByCategory[]
}
