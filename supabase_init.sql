-- ============================================================
-- 사내 행사 응답 대시보드 - DB 초기화 스크립트
-- Supabase SQL Editor에 붙여넣고 실행하세요
-- ============================================================

-- 1. 테이블 생성
-- ============================================================

CREATE TABLE IF NOT EXISTS departments (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text        NOT NULL,
  event_type   text        NOT NULL,
  event_date   date        NOT NULL,
  description  text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS participants (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id   uuid        NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  name            text        NOT NULL,
  email           text        NOT NULL UNIQUE,
  priority        text        NOT NULL DEFAULT 'normal'
                              CHECK (priority IN ('high', 'normal', 'low')),
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS responses (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id         uuid        NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  participant_id   uuid        NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  response_status  text        NOT NULL DEFAULT 'pending'
                               CHECK (response_status IN ('attending', 'not_attending', 'pending')),
  responded_at     timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, participant_id)
);

-- 2. 인덱스 생성
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_participants_department_id ON participants(department_id);
CREATE INDEX IF NOT EXISTS idx_responses_event_id         ON responses(event_id);
CREATE INDEX IF NOT EXISTS idx_responses_participant_id   ON responses(participant_id);
CREATE INDEX IF NOT EXISTS idx_responses_status           ON responses(response_status);
CREATE INDEX IF NOT EXISTS idx_events_event_date          ON events(event_date);

-- 3. 샘플 데이터 삽입
-- ============================================================

-- 부서
INSERT INTO departments (id, name) VALUES
  ('11111111-0000-0000-0000-000000000001', '경영지원팀'),
  ('11111111-0000-0000-0000-000000000002', '개발팀'),
  ('11111111-0000-0000-0000-000000000003', '마케팅팀'),
  ('11111111-0000-0000-0000-000000000004', '영업팀'),
  ('11111111-0000-0000-0000-000000000005', '인사팀')
ON CONFLICT DO NOTHING;

-- 행사
INSERT INTO events (id, title, event_type, event_date, description) VALUES
  ('22222222-0000-0000-0000-000000000001', '2025 상반기 워크샵',       'workshop',   '2025-06-20', '상반기 성과 공유 및 팀빌딩 워크샵'),
  ('22222222-0000-0000-0000-000000000002', '리더십 세미나',             'seminar',    '2025-07-05', '중간관리자 대상 리더십 역량 강화 세미나'),
  ('22222222-0000-0000-0000-000000000003', 'CEO 타운홀 미팅',           'townhall',   '2025-07-15', '전 직원 대상 CEO 직접 소통 간담회'),
  ('22222222-0000-0000-0000-000000000004', '신입사원 온보딩 교육',      'training',   '2025-08-01', '2025년 하반기 신입사원 오리엔테이션'),
  ('22222222-0000-0000-0000-000000000005', '2025 하반기 전사 워크샵',   'workshop',   '2025-09-12', '하반기 전략 수립 및 전사 워크샵')
ON CONFLICT DO NOTHING;

-- 참가 대상자
INSERT INTO participants (id, department_id, name, email, priority) VALUES
  -- 경영지원팀
  ('33333333-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', '김민준', 'minjun.kim@company.com',    'high'),
  ('33333333-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', '이서연', 'seoyeon.lee@company.com',   'normal'),
  ('33333333-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', '박지호', 'jiho.park@company.com',     'normal'),
  -- 개발팀
  ('33333333-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000002', '최수아', 'sua.choi@company.com',      'high'),
  ('33333333-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000002', '정현우', 'hyunwoo.jung@company.com',  'normal'),
  ('33333333-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000002', '강예진', 'yejin.kang@company.com',    'low'),
  ('33333333-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000002', '윤도현', 'dohyun.yoon@company.com',   'normal'),
  -- 마케팅팀
  ('33333333-0000-0000-0000-000000000008', '11111111-0000-0000-0000-000000000003', '임지수', 'jisu.lim@company.com',      'high'),
  ('33333333-0000-0000-0000-000000000009', '11111111-0000-0000-0000-000000000003', '한소희', 'sohee.han@company.com',     'normal'),
  ('33333333-0000-0000-0000-000000000010', '11111111-0000-0000-0000-000000000003', '오태양', 'taeyang.oh@company.com',    'normal'),
  -- 영업팀
  ('33333333-0000-0000-0000-000000000011', '11111111-0000-0000-0000-000000000004', '서준혁', 'junhyuk.seo@company.com',   'high'),
  ('33333333-0000-0000-0000-000000000012', '11111111-0000-0000-0000-000000000004', '배나연', 'nayeon.bae@company.com',    'normal'),
  ('33333333-0000-0000-0000-000000000013', '11111111-0000-0000-0000-000000000004', '신재원', 'jaewon.shin@company.com',   'low'),
  -- 인사팀
  ('33333333-0000-0000-0000-000000000014', '11111111-0000-0000-0000-000000000005', '류하은', 'haeun.ryu@company.com',     'high'),
  ('33333333-0000-0000-0000-000000000015', '11111111-0000-0000-0000-000000000005', '문성민', 'sungmin.moon@company.com',  'normal')
ON CONFLICT DO NOTHING;

-- 응답 데이터 (event 1: 상반기 워크샵)
INSERT INTO responses (event_id, participant_id, response_status, responded_at) VALUES
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001', 'attending',     now() - interval '5 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000002', 'attending',     now() - interval '4 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000003', 'not_attending', now() - interval '3 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000004', 'attending',     now() - interval '6 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000005', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000006', 'attending',     now() - interval '2 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000007', 'not_attending', now() - interval '1 day'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000008', 'attending',     now() - interval '7 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000009', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000010', 'attending',     now() - interval '3 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000011', 'attending',     now() - interval '5 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000012', 'not_attending', now() - interval '4 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000013', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000014', 'attending',     now() - interval '6 days'),
  ('22222222-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000015', 'attending',     now() - interval '2 days'),
  -- event 2: 리더십 세미나 (high priority만)
  ('22222222-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', 'attending',     now() - interval '3 days'),
  ('22222222-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000004', 'attending',     now() - interval '2 days'),
  ('22222222-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000008', 'not_attending', now() - interval '1 day'),
  ('22222222-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000011', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000014', 'attending',     now() - interval '4 days'),
  -- event 3: CEO 타운홀 (전 직원)
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000001', 'attending',     now() - interval '1 day'),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000002', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000003', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000004', 'attending',     now() - interval '2 days'),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000005', 'pending',       NULL),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000008', 'attending',     now() - interval '1 day'),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000011', 'not_attending', now() - interval '3 days'),
  ('22222222-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000014', 'attending',     now() - interval '2 days')
ON CONFLICT DO NOTHING;

-- 4. 검증 쿼리 (실행 후 확인용)
-- ============================================================
SELECT 'departments' AS table_name, COUNT(*) AS row_count FROM departments
UNION ALL
SELECT 'events',      COUNT(*) FROM events
UNION ALL
SELECT 'participants', COUNT(*) FROM participants
UNION ALL
SELECT 'responses',   COUNT(*) FROM responses;
