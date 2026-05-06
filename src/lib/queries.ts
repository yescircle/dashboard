import { supabase } from './supabase'
import type {
  ResponseRow,
  Department,
  Event,
  Participant,
  AddResponseForm,
  FilterState,
} from '@/types'

export async function fetchAllResponses(): Promise<ResponseRow[]> {
  const { data, error } = await supabase
    .from('responses')
    .select(`
      id, response_status, responded_at, created_at,
      events (id, title, event_type, event_date),
      participants (id, name, email, priority,
        departments (id, name)
      )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data as ResponseRow[]
}

export async function fetchDepartments(): Promise<Department[]> {
  const { data, error } = await supabase
    .from('departments')
    .select('id, name, created_at')
    .order('name')
  if (error) throw error
  return data ?? []
}

export async function fetchEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('id, title, event_type, event_date, description, created_at')
    .order('event_date')
  if (error) throw error
  return data ?? []
}

export async function fetchParticipants(): Promise<Participant[]> {
  const { data, error } = await supabase
    .from('participants')
    .select('id, name, email, priority, department_id, created_at')
    .order('name')
  if (error) throw error
  return data ?? []
}

export async function insertResponse(form: AddResponseForm) {
  const { data, error } = await supabase
    .from('responses')
    .insert({
      event_id: form.event_id,
      participant_id: form.participant_id,
      response_status: form.response_status,
      responded_at: form.responded_at || null,
    })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      throw new Error('이미 해당 이벤트에 응답이 등록된 참가자입니다.')
    }
    throw error
  }
  return data
}

export function applyFilters(rows: ResponseRow[], filters: FilterState): ResponseRow[] {
  return rows.filter((row) => {
    if (filters.departments.length > 0) {
      if (!filters.departments.includes(row.participants.departments.id)) return false
    }
    if (filters.statuses.length > 0) {
      if (!filters.statuses.includes(row.response_status)) return false
    }
    if (filters.priority !== 'all') {
      if (row.participants.priority !== filters.priority) return false
    }
    if (filters.dateFrom) {
      if (row.events.event_date < filters.dateFrom) return false
    }
    if (filters.dateTo) {
      if (row.events.event_date > filters.dateTo) return false
    }
    return true
  })
}
