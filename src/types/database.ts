// ————————————————————————————————
// Database row types (matching Supabase schema)
// ————————————————————————————————

export type DowntimeCategory =
  | "preparation"
  | "general_waiting"
  | "lack_of_gauges"
  | "lack_of_tools"
  | "alarm"
  | "tool_change"
  | "lack_of_raw_material"
  | "cleaning"
  | "test"
  | "rework"

export const DOWNTIME_CATEGORIES: { value: DowntimeCategory; label: string }[] = [
  { value: "preparation", label: "Preparation" },
  { value: "general_waiting", label: "General Waiting" },
  { value: "lack_of_gauges", label: "Lack of Gauges" },
  { value: "lack_of_tools", label: "Lack of Tools" },
  { value: "alarm", label: "Alarm" },
  { value: "tool_change", label: "Tool Change" },
  { value: "lack_of_raw_material", label: "Lack of Raw Material" },
  { value: "cleaning", label: "Cleaning" },
  { value: "test", label: "Test" },
  { value: "rework", label: "Rework" },
]

// ——— Tables ———

export interface Machine {
  id: string
  name: string
  code: string
  location: string | null
  active: boolean
}

export interface PartNumber {
  id: string
  code: string
  description: string
}

export interface MachinePnCapacity {
  id: string
  machine_id: string
  part_number_id: string
  target_qty_per_8h: number
  cycle_time_sec: number // generated column
  valid_from: string
}

export interface Shift {
  id: number
  name: string
  start_time: string
  end_time: string
  duration_minutes: number
}

export interface ShiftLog {
  id: string
  machine_id: string
  shift_id: number
  log_date: string
  notes: string | null
}

export interface DowntimeEntry {
  id: string
  shift_log_id: string
  category: DowntimeCategory
  minutes: number
  notes: string | null
}

export interface ProductionEntry {
  id: string
  shift_log_id: string
  part_number_id: string
  qty_produced: number
  qty_rejected: number
}

// ——— Views ———

export interface VShiftTimeBreakdown {
  shift_log_id: string
  log_date: string
  machine_code: string
  machine_name: string
  shift_name: string
  shift_seconds: number
  logged_downtime_sec: number
  active_production_sec: number
  unlogged_lost_sec: number
  total_qty_produced: number
  total_qty_rejected: number
}

export interface VOee {
  shift_log_id: string
  log_date: string
  machine_code: string
  machine_name: string
  shift_name: string
  shift_seconds: number
  logged_downtime_sec: number
  active_production_sec: number
  unlogged_lost_sec: number
  total_qty_produced: number
  total_qty_rejected: number
  availability_pct: number
  performance_pct: number
  quality_pct: number
  oee_pct: number
}

export interface VDowntimeByCategory {
  log_date: string
  machine_code: string
  machine_name: string
  shift_name: string
  category: DowntimeCategory
  occurrences: number
  total_minutes: number
}

// ——— Capacity with joined names (for admin table) ———

export interface MachinePnCapacityWithNames extends MachinePnCapacity {
  machine_name?: string
  machine_code?: string
  part_number_code?: string
  part_number_description?: string
}
