export type Department = {
  id: string
  name: string
  created_at: string
}

export type Event = {
  id: string
  title: string
  event_type: string
  event_date: string
  description: string | null
  created_at: string
}

export type Participant = {
  id: string
  department_id: string
  name: string
  email: string
  priority: 'high' | 'normal' | 'low'
  created_at: string
}

export type ResponseStatus = 'attending' | 'not_attending' | 'pending'

export type ResponseRow = {
  id: string
  response_status: ResponseStatus
  responded_at: string | null
  created_at: string
  events: {
    id: string
    title: string
    event_type: string
    event_date: string
  }
  participants: {
    id: string
    name: string
    email: string
    priority: 'high' | 'normal' | 'low'
    departments: {
      id: string
      name: string
    }
  }
}

export type FilterState = {
  departments: string[]
  statuses: ResponseStatus[]
  priority: string
  dateFrom: string
  dateTo: string
}

export type AddResponseForm = {
  event_id: string
  participant_id: string
  response_status: ResponseStatus
  responded_at: string
}
