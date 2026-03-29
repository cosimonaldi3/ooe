import { supabase } from "@/lib/supabase"
import type { Machine } from "@/types/database"

export async function fetchMachines() {
  const { data, error } = await supabase
    .from("machines")
    .select("*")
    .order("code")
  if (error) throw error
  return data as Machine[]
}

export async function fetchActiveMachines() {
  const { data, error } = await supabase
    .from("machines")
    .select("*")
    .eq("active", true)
    .order("code")
  if (error) throw error
  return data as Machine[]
}

export async function upsertMachine(machine: Omit<Machine, "id"> & { id?: string }) {
  const { data, error } = await supabase
    .from("machines")
    .upsert(machine)
    .select()
    .single()
  if (error) throw error
  return data as Machine
}

export async function toggleMachineActive(id: string, active: boolean) {
  const { error } = await supabase
    .from("machines")
    .update({ active })
    .eq("id", id)
  if (error) throw error
}
