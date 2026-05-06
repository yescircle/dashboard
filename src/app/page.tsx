'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { FilterBar } from '@/components/dashboard/FilterBar'
import { KpiCards } from '@/components/dashboard/KpiCards'
import { ResponseTable } from '@/components/dashboard/ResponseTable'
import { AddResponseModal } from '@/components/dashboard/AddResponseModal'
import {
  applyFilters,
  fetchAllResponses,
  fetchDepartments,
  fetchEvents,
  fetchParticipants,
} from '@/lib/queries'
import type {
  Department,
  Event,
  FilterState,
  Participant,
  ResponseRow,
  ResponseStatus,
} from '@/types'

const DEFAULT_FILTERS: FilterState = {
  departments: [],
  statuses: [],
  priority: 'all',
  dateFrom: '',
  dateTo: '',
}

function parseFilters(params: URLSearchParams): FilterState {
  const dept = params.get('dept')
  const status = params.get('status')
  return {
    departments: dept ? dept.split(',').filter(Boolean) : [],
    statuses: status ? (status.split(',').filter(Boolean) as ResponseStatus[]) : [],
    priority: params.get('priority') ?? 'all',
    dateFrom: params.get('from') ?? '',
    dateTo: params.get('to') ?? '',
  }
}

function Dashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [filters, setFilters] = useState<FilterState>(() => parseFilters(searchParams))
  const [allRows, setAllRows] = useState<ResponseRow[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [rows, depts, evts, parts] = await Promise.all([
        fetchAllResponses(),
        fetchDepartments(),
        fetchEvents(),
        fetchParticipants(),
      ])
      setAllRows(rows)
      setDepartments(depts)
      setEvents(evts)
      setParticipants(parts)
    } catch (err) {
      console.error('데이터 로드 실패:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  function updateFilters(updated: Partial<FilterState>) {
    const next = { ...filters, ...updated }
    setFilters(next)

    const params = new URLSearchParams()
    if (next.departments.length > 0) params.set('dept', next.departments.join(','))
    if (next.statuses.length > 0)    params.set('status', next.statuses.join(','))
    if (next.priority !== 'all')     params.set('priority', next.priority)
    if (next.dateFrom)               params.set('from', next.dateFrom)
    if (next.dateTo)                 params.set('to', next.dateTo)

    router.replace(`?${params.toString()}`, { scroll: false })
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS)
    router.replace('/', { scroll: false })
  }

  const filteredRows = applyFilters(allRows, filters)

  const attendingCount = filteredRows.filter((r) => r.response_status === 'attending').length
  const pendingCount   = filteredRows.filter((r) => r.response_status === 'pending').length
  const eventCount     = new Set(filteredRows.map((r) => r.events.id)).size
  const responseRate   = filteredRows.length === 0 ? 0 : Math.round((attendingCount / filteredRows.length) * 100)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">HERD</h1>
          <p className="text-sm text-muted-foreground">HR Event Response Dashboard</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          + 응답 등록
        </Button>
      </div>

      {/* 필터 */}
      <FilterBar
        filters={filters}
        departments={departments}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      {/* KPI 카드 */}
      <KpiCards
        responseRate={responseRate}
        nonResponderCount={pendingCount}
        eventCount={eventCount}
        loading={loading}
      />

      {/* 응답 테이블 */}
      <ResponseTable rows={filteredRows} loading={loading} />

      {/* 응답 등록 모달 */}
      <AddResponseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchData}
        events={events}
        participants={participants}
      />
    </div>
  )
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-muted-foreground">로딩 중...</div>}>
      <Dashboard />
    </Suspense>
  )
}
