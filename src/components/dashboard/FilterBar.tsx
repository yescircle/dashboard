'use client'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Department, FilterState, ResponseStatus } from '@/types'

type FilterBarProps = {
  filters: FilterState
  departments: Department[]
  onChange: (updated: Partial<FilterState>) => void
  onReset: () => void
}

const STATUS_OPTIONS: { value: ResponseStatus; label: string }[] = [
  { value: 'attending', label: '응답완료' },
  { value: 'not_attending', label: '미응답' },
  { value: 'pending', label: '대기중' },
]

export function FilterBar({ filters, departments, onChange, onReset }: FilterBarProps) {
  function toggleDept(id: string) {
    const next = filters.departments.includes(id)
      ? filters.departments.filter((d) => d !== id)
      : [...filters.departments, id]
    onChange({ departments: next })
  }

  function toggleStatus(value: ResponseStatus) {
    const next = filters.statuses.includes(value)
      ? filters.statuses.filter((s) => s !== value)
      : [...filters.statuses, value]
    onChange({ statuses: next })
  }

  return (
    <div className="bg-white border rounded-lg p-4 mb-6 space-y-4">
      <div className="flex flex-wrap gap-4 items-start">
        {/* 부서 필터 */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">부서</Label>
          <div className="flex flex-wrap gap-1.5">
            {departments.map((dept) => {
              const active = filters.departments.includes(dept.id)
              return (
                <button
                  key={dept.id}
                  onClick={() => toggleDept(dept.id)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                  }`}
                >
                  {dept.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* 응답상태 필터 */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">응답상태</Label>
          <div className="flex flex-wrap gap-3 pt-1">
            {STATUS_OPTIONS.map((opt) => (
              <div key={opt.value} className="flex items-center gap-1.5">
                <Checkbox
                  id={`status-${opt.value}`}
                  checked={filters.statuses.includes(opt.value)}
                  onCheckedChange={() => toggleStatus(opt.value)}
                />
                <label htmlFor={`status-${opt.value}`} className="text-sm cursor-pointer">
                  {opt.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* 우선순위 필터 */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">우선순위</Label>
          <Select value={filters.priority} onValueChange={(v) => onChange({ priority: v })}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              <SelectItem value="high">높음</SelectItem>
              <SelectItem value="normal">보통</SelectItem>
              <SelectItem value="low">낮음</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 날짜 범위 */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">이벤트 날짜</Label>
          <div className="flex items-center gap-2">
            <Input
              type="date"
              className="w-36"
              value={filters.dateFrom}
              onChange={(e) => onChange({ dateFrom: e.target.value })}
            />
            <span className="text-muted-foreground text-sm">~</span>
            <Input
              type="date"
              className="w-36"
              value={filters.dateTo}
              onChange={(e) => onChange({ dateTo: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* 초기화 */}
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={onReset}>
          필터 초기화
        </Button>
      </div>
    </div>
  )
}
