# DARAM CMS 1.0 — Netlify Edition 클라이언트 이관 가이드 (5분 완료)

이 문서는 개발 계정(`dhyana-dongtan.netlify.app`)에서 구축·검수된 **디야나요가 동탄점 공식 홈페이지 및 DARAM CMS 1.0**을 추후 클라이언트(원장님) 전용 Netlify 계정으로 독립 이전하는 절차를 안내합니다.

> **핵심 설계**: 소스코드 내부에는 특정 Netlify 사이트 ID나 비밀번호가 전혀 하드코딩되어 있지 않습니다. 새 Netlify 계정에 연결하는 즉시 `Netlify Blobs` 저장소가 자동 생성·초기화됩니다.

---

## 1단계. 기존 사이트에서 전체 백업 패키지 다운로드 (1분)

개발 중 업로드한 사진과 수정한 문구까지 그대로 옮기려면 먼저 백업 파일 1개를 내려받습니다.

1. 기존 사이트의 `/admin.html`에 로그인합니다.
2. 좌측 메뉴 **`SYSTEM → 환경설정`**으로 이동합니다.
3. 상단 탭 **`버전 복원 · 클라이언트 이관`**을 클릭합니다.
4. **`[전체 백업 패키지 다운로드 (.json)]`** 버튼을 눌러 `daram-cms-backup-YYYY-MM-DD.json` 파일을 PC에 저장합니다.
   *(모든 텍스트 콘텐츠 + 업로드된 이미지 원본 파일이 하나로 묶여 저장됩니다.)*

---

## 2단계. 클라이언트 Netlify 계정에 프로젝트 연결 (2분)

1. 클라이언트의 GitHub 계정으로 저장소를 이전(Transfer/Fork)하거나, 클라이언트 Netlify 계정에서 **`Add new site → Import an existing project`**를 선택해 GitHub 저장소를 연결합니다.
2. 빌드 설정은 `netlify.toml`에서 자동으로 읽혀오므로 별도 입력할 필요가 없습니다.
   - Build command: `node scripts/build-static.mjs`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`

---

## 3단계. 관리자 인증 환경변수 3개 등록 (1분)

클라이언트 Netlify 대시보드에서 **`Project configuration → Environment variables`**로 이동하여 아래 3개 변수를 등록합니다.

| 환경변수 키 | 설명 | 예시 값 |
| :--- | :--- | :--- |
| `DARAM_ADMIN_ID` | 관리자 로그인 아이디 | `dhyana` |
| `DARAM_ADMIN_PASSWORD` *(또는 `DARAM_ADMIN_PASS_HASH`)* | 관리자 비밀번호 평문 *(또는 `/admin.html` 해시 생성기로 변환한 64자리 SHA-256 해시)* | 원장님 지정 비밀번호 |
| `DARAM_SESSION_SECRET` | 세션 쿠키 위변조 방지용 비밀키 (16자 이상 임의 문자열) | 예: `daram-dhyana-2026-secret-key-9918` |

> 환경변수 입력 후 **`Deploys → Trigger deploy → Deploy project`**를 1회 실행하면 즉시 활성화됩니다.

---

## 4단계. 백업 패키지 복원 및 도메인 연결 (1분)

1. 새로 생성된 클라이언트 Netlify 주소의 `/admin.html`에 접속하여 3단계에서 설정한 아이디·비밀번호로 로그인합니다.
2. **`환경설정 → 버전 복원 · 클라이언트 이관`** 탭으로 이동합니다.
3. **`[전체 백업 패키지 가져오기 (복원)]`** 버튼을 눌러 1단계에서 받은 `.json` 파일을 선택하면 모든 페이지 콘텐츠와 업로드 이미지가 즉시 복원됩니다.
4. 필요 시 Netlify **`Domain management`**에서 커스텀 도메인을 연결하고, `index.html`·`sitemap.xml`·`robots.txt`의 기본 도메인 주소만 새 도메인으로 변경하면 이관이 완료됩니다.

---

## 일상 운영 팁 (원장님 안내용)

- **관리자 접속 주소**: `https://도메인주소/admin.html` (모바일·태블릿·PC 모두 지원)
- **매월 시간표 교체**: 좌측 메뉴 **`수련 시간표`** → 새 시간표 이미지 업로드 → 적용 기간(`1월` 등) 수정 → 우측 상단 **`[공개하기]`** 클릭 (클릭 즉시 홈페이지 반영, 방문자가 시간표를 누르면 고화질 확대 보기 지원)
- **소식·공지 등록**: **`STORIES — 소식·공지`**에서 새 글을 등록·공개하면 서브페이지(`디야나 소식`)와 메인 페이지(`디야나요가 소식`)에 자동 연동됩니다.
- **실수 복구**: 우측 상단 **`[버전 복원]`** 버튼을 누르면 최근 10번의 공개 시점 중 원하는 버전으로 언제든 되돌릴 수 있습니다.
