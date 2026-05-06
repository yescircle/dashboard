'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { insertResponse } from '@/lib/queries'
import type { Event, Participant, AddResponseForm, ResponseStatus } from '@/types'

type AddResponseModalProps = {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  events: Event[]
  participants: Participant[]
}

const EMPTY_FORM: AddResponseForm = {
  event_id: '',
  participant_id: '',
  response_status: 'pending',
  responded_at: '',
}

export function AddResponseModal({ open, onClose, onSuccess, events, participants }: AddResponseModalProps) {
  const [form, setForm] = useState<AddResponseForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof AddResponseForm, string>>>({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const next: typeof errors = {}
    if (!form.event_id)        next.event_id        = '이벤트를 선택해주세요.'
    if (!form.participant_id)  next.participant_id  = '참가자를 선택해주세요.'
    if (!form.response_status) next.response_status = '응답 상태를 선택해주세요.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setSubmitting(true)
    setSubmitError('')
    try {
      await insertResponse(form)
      setForm(EMPTY_FORM)
      setErrors({})
      onSuccess()
      onClose()
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleClose() {
    setForm(EMPTY_FORM)
    setErrors({})
    setSubmitError('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>응답 등록</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* 이벤트 */}
          <div className="space-y-1.5">
            <Label>이벤트 <span className="text-red-500">*</span></Label>
            <Select value={form.event_id} onValueChange={(v) => setForm({ ...form, event_id: v })}>
              <SelectTrigger>
                <SelectValue placeholder="이벤트 선택" />
              </SelectTrigger>
              <SelectContent>
                {events.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.title} ({e.event_date})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.event_id && <p className="text-xs text-red-500">{errors.event_id}</p>}
          </div>

          {/* 참가자 */}
          <div className="space-y-1.5">
            <Label>참가자 <span className="text-red-500">*</span></Label>
            <Select value={form.participant_id} onValueChange={(v) => setForm({ ...form, participant_id: v })}>
              <SelectTrigger>
                <SelectValue placeholder="참가자 선택" />
              </SelectTrigger>
              <SelectContent>
                {participants.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.participant_id && <p className="text-xs text-red-500">{errors.participant_id}</p>}
          </div>

          {/* 응답 상태 */}
          <div className="space-y-1.5">
            <Label>응답 상태 <span className="text-red-500">*</span></Label>
            <Select
              value={form.response_status}
              onValueChange={(v) => setForm({ ...form, response_status: v as ResponseStatus })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="attending">응답완료</SelectItem>
                <SelectItem value="not_attending">미응답</SelectItem>
                <SelectItem value="pending">대기중</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 응답 일시 */}
          <div className="space-y-1.5">
            <Label>응답 일시 <span className="text-muted-foreground text-xs">(선택)</span></Label>
            <Input
              type="datetime-local"
              value={form.responded_at}
              onChange={(e) => setForm({ ...form, responded_at: e.target.value })}
            />
          </div>

          {submitError && (
            <p className="text-sm text-red-500 bg-red-50 p-2 rounded">{submitError}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            취소
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? '등록 중...' : '등록하기'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
