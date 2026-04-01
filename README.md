# 짐빼 백엔드 API (NestJS)

명도소송 전문 플랫폼 짐빼의 백엔드 API 서버입니다.

## 설치 및 실행

```bash
npm install
cp .env.example .env
npm run start:dev    # http://localhost:3000
```

## 빌드 및 프로덕션

```bash
npm run build
npm run start:prod
```

## 환경변수

| 변수 | 설명 | 기본값 |
|------|------|--------|
| JWT_SECRET | JWT 시크릿 키 | jimbae_secret_key_2026 |
| PORT | 서버 포트 | 3000 |

## API 엔드포인트

### Public
- `GET /api/content/:type` — 콘텐츠 조회 (services/faqs/attorneys/pricing/cases/hero/process)
- `GET /api/settings` — 사이트 설정
- `POST /api/consultations` — 상담 접수

### Auth
- `POST /api/auth/login` — 로그인 (phone + password → JWT)

### Admin (JWT + role=admin)
- `GET /api/admin/dashboard` — KPI
- `GET /api/admin/consultations` — 상담 목록
- `PUT /api/admin/consultations/:id` — 상태 변경
- `PUT /api/admin/hero` — 히어로 수정
- `PUT /api/admin/settings` — 설정 수정

### Cases (JWT)
- `GET /api/my/cases` — 내 사건
- `GET /api/my/cases/:id/timeline` — 타임라인
- `POST /api/admin/cases` — 수임 등록

## 테스트 계정

- 전화번호: 010-0000-0000
- 비밀번호: admin1234
