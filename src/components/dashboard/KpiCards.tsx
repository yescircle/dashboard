'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

type KpiCardsProps = {
  responseRate: number
  nonResponderCount: number
  eventCount: number
  loading: boolean
}

export function KpiCards({ responseRate, nonResponderCount, eventCount, loading }: KpiCardsProps) {
  const cards = [
    { title: '전체 응답률', value: `${responseRate}%`, sub: '응답완료 / 전체 대상' },
    { title: '미응답자 수', value: `${nonResponderCount}명`, sub: '현재 필터 기준' },
    { title: '이벤트 수', value: `${eventCount}건`, sub: '고유 이벤트' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <>
                <p className="text-3xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
