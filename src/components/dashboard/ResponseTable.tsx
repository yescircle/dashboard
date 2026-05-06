'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import type { ResponseRow } from '@/types'

type SortKey = 'eventTitle' | 'participantName' | 'department' | 'status' | 'priority' | 'eventDate'

type ResponseTableProps = {
  rows: ResponseRow[]
  loading: boolean
}

const STATUS_CONFIG = {
  attending:     { label: '응답완료', className: 'bg-green-100 text-green-800 hover:bg-green-100' },
  not_attending: { label: '미응답',   className: 'bg-red-100 text-red-800 hover:bg-red-100' },
  pending:       { label: '대기중',   className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' },
}

const PRIORITY_LABEL: Record<string, string> = {
  high: '높음',
  normal: '보통',
  low: '낮음',
}

function getValue(row: ResponseRow, key: SortKey): string {
  switch (key) {
    case 'eventTitle':      return row.events.title
    case 'participantName': return row.participants.name
    case 'department':      return row.participants.departments.name
    case 'status':          return row.response_status
    case 'priority':        return row.participants.priority
    case 'eventDate':       return row.events.event_date
  }
}

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: 'asc' | 'desc' }) {
  if (col !== sortKey) return <ChevronsUpDown className="inline ml-1 h-3 w-3 text-muted-foreground" />
  return sortDir === 'asc'
    ? <ChevronUp className="inline ml-1 h-3 w-3" />
    : <ChevronDown className="inline ml-1 h-3 w-3" />
}

export function ResponseTable({ rows, loading }: ResponseTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('eventDate')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = [...rows].sort((a, b) => {
    const av = getValue(a, sortKey)
    const bv = getValue(b, sortKey)
    const cmp = av.localeCompare(bv, 'ko')
    return sortDir === 'asc' ? cmp : -cmp
  })

  const columns: { key: SortKey; label: string }[] = [
    { key: 'eventTitle',      label: '이벤트명' },
    { key: 'participantName', label: '직원명' },
    { key: 'department',      label: '부서' },
    { key: 'status',          label: '응답상태' },
    { key: 'priority',        label: '우선순위' },
    { key: 'eventDate',       label: '이벤트날짜' },
  ]

  return (
    <div className="bg-white border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className="cursor-pointer select-none whitespace-nowrap hover:bg-muted/50"
                  onClick={() => handleSort(col.key)}
                >
                  {col.label}
                  <SortIcon col={col.key} sortKey={sortKey} sortDir={sortDir} />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((col) => (
                    <TableCell key={col.key}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
                  조건에 맞는 응답 데이터가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((row) => {
                const status = STATUS_CONFIG[row.response_status]
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium whitespace-nowrap">{row.events.title}</TableCell>
                    <TableCell className="whitespace-nowrap">{row.participants.name}</TableCell>
                    <TableCell className="whitespace-nowrap">{row.participants.departments.name}</TableCell>
                    <TableCell>
                      <Badge className={status.className}>{status.label}</Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{PRIORITY_LABEL[row.participants.priority]}</TableCell>
                    <TableCell className="whitespace-nowrap">{row.events.event_date}</TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
      {!loading && sorted.length > 0 && (
        <div className="px-4 py-2 border-t text-sm text-muted-foreground">
          총 {sorted.length}건
        </div>
      )}
    </div>
  )
}
