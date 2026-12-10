# Supabase 로그인과 저장 연결

이 앱은 설치 과정 없이 HTML, CSS, JS 파일을 함께 배포하는 정적 웹앱입니다. 로컬 모드에서는 브라우저의 IndexedDB에 기록과 원본 파일을 저장합니다. 클라우드 모드는 사용자가 소유한 Supabase 프로젝트에 로그인한 뒤 데이터를 저장합니다.

이번 배포본에는 제공한 Supabase 프로젝트 URL과 Publishable key가 `config.js`에 등록되어 있습니다. 서버의 SQL·로그인 제공자·소유자 등록은 이 문서대로 준비한 뒤 사용합니다. 실제 서버 설정과 로그인 검증은 진행하지 않았습니다.

## 1. 모드의 차이

| 모드 | 저장 위치 | 주의할 점 |
|---|---|---|
| 로컬 개인 모드 | 현재 브라우저의 개인용 IndexedDB | 계정 로그인 기능이 아닙니다. 같은 브라우저를 사용하는 사람은 로컬 기록에 접근할 수 있습니다. |
| 샘플 체험 | 별도의 샘플 IndexedDB | 개인용 로컬 기록과 섞이지 않습니다. |
| Supabase 로그인 | 본인의 Supabase DB와 비공개 Storage | 승인한 소유자 UUID에만 접근을 허용합니다. |

로컬 모드의 기록은 브라우저 데이터 삭제나 기기 변경 시 자동으로 옮겨지지 않습니다. 설정의 전체 백업 ZIP을 내려받아 보관하고, 다른 모드나 다른 기기에서 가져오세요. 로컬 데이터를 클라우드로 옮길 때도 같은 백업 기능을 사용합니다.

## 2. 프로젝트와 데이터 구조 만들기

1. 제공한 프로젝트 `https://aujvpcpjpgxghxmsheur.supabase.co`의 Supabase 대시보드를 엽니다. 앱 전용 구조에는 `days27_` 접두어를 사용합니다.
2. SQL Editor를 열어 패키지의 `supabase/schema.sql` 전체를 실행합니다.
3. Table Editor에서 `days27_owners`, `days27_records`가 생성됐는지 확인합니다.
4. Storage에서 `days27_private` 버킷이 Private인지 확인합니다.

SQL은 같은 프로젝트에서 다시 실행할 수 있습니다. 다이어리 전용 테이블·함수·정책과 `days27_private` 버킷을 구성합니다. 기존 기록을 삭제하거나 테이블을 초기화하지 않습니다.

데이터는 `kind`로 종류를 구분하는 `days27_records`에 저장합니다. 금액·날짜·배열 형식은 클라이언트와 DB에서 검사하며, `owner_id`와 허용 목록을 RLS에서 함께 확인합니다. 수정 시 `revision`이 바뀌므로 다른 탭·기기의 변경 내용을 조용히 덮어쓰지 않습니다.

## 3. 공개 설정 입력

현재 `config.js`에는 다음 정보가 반영되어 있습니다.

- Project URL: `https://aujvpcpjpgxghxmsheur.supabase.co`
- Publishable key: 사용자가 제공한 공개 키가 등록됨
- 파일 버킷: `days27_private`
- Site URL: 빈 문자열. 현재 실행 중인 HTTP(S) 앱 주소에서 쿼리와 해시를 제거한 주소를 자동 사용

실제 GitHub Pages 주소는 아직 지정되지 않았으므로 임의의 주소를 넣지 않았습니다. 사이트를 게시한 뒤 Supabase Auth의 Site URL과 허용 Redirect URL에 그 실제 주소를 등록하세요.

URL과 키가 모두 있는 `config.js`는 새로고침 시 브라우저에 남아 있는 이전 프로젝트 설정보다 우선합니다. 연결 설정 화면의 변경은 현재 탭에 적용됩니다. 변경을 계속 사용하려면 화면의 `현재 설정 파일 내려받기`로 받은 파일을 배포 폴더의 `config.js`로 교체합니다. 배포 파일에 URL·키가 모두 설정되지 않았다면 브라우저에 저장한 연결 설정을 사용합니다.

`secret`, `service_role`, DB 비밀번호, Google client secret, AI API 키는 `config.js`에 넣지 않습니다. 앱은 Supabase 비밀키 입력을 거부합니다. Publishable key 자체는 개인 자료를 열 수 있는 비밀번호가 아니며, 실제 접근은 로그인과 RLS로 제어합니다.

## 4. Google 로그인 설정

1. Google Cloud에서 자신의 OAuth 클라이언트를 생성합니다. 앱 유형은 웹 애플리케이션으로 설정합니다.
2. Google OAuth 클라이언트의 승인된 리디렉션 URI에는 Supabase의 Google 로그인 설정 화면에 표시되는 callback URL을 그대로 등록합니다.
3. Google의 Client ID와 Client secret은 Supabase Authentication의 Google provider 설정에 입력합니다. 앱 코드에 넣지 않습니다.
4. Supabase Authentication의 URL Configuration에서 Site URL과 허용 Redirect URL에 실제 Pages 앱 주소를 등록합니다.
5. 앱의 Google 로그인 버튼으로 한 번 로그인합니다.

처음에는 계정 생성이 가능해야 본인 OAuth 계정이 등록됩니다. 이 시점에는 `days27_owners`가 비어 있어 앱 데이터 접근은 거부됩니다. 이 다이어리 접근은 days27_owners 허용 목록으로 제한합니다. 다른 앱과 프로젝트를 공유하면 그 앱에 필요한 가입 설정을 유지합니다.

앱은 PKCE 흐름을 사용합니다. 로그인 응답은 실제로 존재하는 앱 기본 문서 경로의 `?code=...`로 받고, 처리 후 코드를 주소에서 지웁니다. `/#/today` 같은 앱 내부 화면 경로와 로그인 callback 경로를 혼동하지 마세요.

파일을 더블클릭해 `file://`로 열었을 때는 Google 로그인 복귀가 작동하지 않습니다. 로그인 연결은 GitHub Pages 또는 localhost 웹서버에서 확인하세요. 로컬 저장 모드는 파일을 직접 열어도 사용할 수 있습니다.

## 5. 본인만 소유자로 등록하기

1. Supabase Authentication > Users에서 방금 로그인한 자신의 계정을 찾습니다.
2. 그 계정의 User UID를 복사합니다.
3. `supabase/owner.sql.example`의 `REPLACE_WITH_YOUR_AUTH_USER_UUID`를 복사한 UUID로 바꿉니다.
4. 해당 SQL을 SQL Editor에서 실행합니다.
5. 이 다이어리 전용 프로젝트라면 소유자 등록 후 신규·익명 가입을 끌 수 있습니다. 다른 앱과 공유하는 프로젝트에서는 Auth가 공용이므로 다른 앱에 필요한 가입 설정을 유지합니다.
6. 앱에서 다시 로그인하거나 새로고침합니다.

허용 목록에는 본인의 계정 하나만 등록하는 것을 기본으로 합니다. 화면에 가입 버튼이 없어도 API를 통한 가입 가능 여부는 Supabase 설정에서 별도로 제어해야 합니다. 계정 변경 시에는 백업을 만든 뒤 새 UUID로 복원하고, 이전 소유자의 활성 상태를 명시적으로 해제합니다.

## 6. 이메일 인증 코드로 로그인하는 경우

Google 대신 이메일 인증 코드를 사용할 수 있습니다. 이메일 방식도 기존에 등록한 본인 계정과 소유자 UUID가 필요합니다.

1. Supabase Auth에 사용할 본인 이메일 계정을 등록합니다.
2. Email provider를 활성화하고 실제 수신 가능한 메일 발송 설정을 완료합니다.
3. Email Templates의 로그인 템플릿에 `{{ .Token }}`을 넣어 코드가 메일에 표시되도록 설정합니다.
4. 앱에서 이메일을 입력해 코드를 요청하고 받은 코드를 입력합니다.

기본 메일 발송 서비스의 수신자·전송 제한은 프로젝트 상태와 정책에 따라 다를 수 있습니다. 개인 메일로 실제 수신되는지 확인하세요. 앱은 `shouldCreateUser:false`로 코드를 요청하므로 등록되지 않은 이메일에 새 계정을 만들지 않습니다.

## 7. 사진과 파일

파일 한 개의 최대 크기는 20MB입니다. JPG, PNG, WebP, GIF, AVIF, HEIC/HEIF, PDF, Word(DOCX), Excel(XLSX), TXT, CSV를 저장할 수 있습니다. 브라우저가 HEIC를 직접 표시하지 못하는 경우 JPEG 또는 PNG 미리보기용 이미지를 함께 사용하는 것이 좋습니다.

파일 경로는 `소유자UUID/파일UUID/파일이름`이며, RLS에서 첫 폴더가 로그인 사용자와 같은지 확인합니다. 비공개 파일은 인증 다운로드 또는 짧게 만료되는 표시용 URL로 열립니다. 이미지 URL을 다른 사람에게 공유하기 위한 기능은 기본 제공하지 않습니다.

사진·첨부파일 삭제는 우선 연결 기록의 휴지통 상태로 처리합니다. 원본 파일은 백업과 복구를 위해 유지되므로 사용 용량이 즉시 줄지 않을 수 있습니다. 영구 정리는 파일과 연결 관계를 확인한 뒤 Supabase에서 진행합니다.

## 8. 전체 백업과 복원

전체 백업 ZIP에는 다음 항목이 들어갑니다.

- 모든 기록과 휴지통 상태
- 연결된 원본 사진과 첨부파일
- 기록 간 ID, 사용자 정의 게시판 항목, 스티커 배치
- 파일 목록, 크기, SHA-256 검증값과 스키마 버전

계정 비밀번호, 로그인 토큰, 프로젝트 키, 인증 제공자 설정은 백업하지 않습니다. Supabase DB 백업만으로는 Storage의 파일 원본이 복원되지 않으므로, 앱의 원본 포함 백업 또는 별도 파일 백업도 필요합니다.

현재 브라우저 전체 백업은 연결된 원본 합계 500MB, 기록 50,000개까지 가져오도록 제한합니다. 원본이 더 많으면 서버 측 DB·Storage 백업과 복원 절차로 보관해야 합니다. Supabase 요금제의 저장·트래픽·비활동 중지 정책도 운영 시점에 확인하세요.

복원은 기존 ID를 건너뛰는 병합 방식입니다. 기존 기록을 자동으로 덮어쓰지 않습니다. 빈 로컬 저장소 또는 새 프로젝트에서 복원하면 전체 기록을 확인하기 쉽습니다. 다른 Supabase 프로젝트로 옮기면 현재 로그인한 사용자의 UUID로 파일 경로와 소유권을 다시 연결합니다.

로컬 복원은 하나의 IndexedDB 트랜잭션으로 반영됩니다. 클라우드 복원은 파일과 기록을 순차 반영하므로 연결이 중단되면 반영한 개수를 알려줍니다. 같은 백업을 다시 가져오면 기존 ID를 건너뛰고 나머지를 이어갈 수 있습니다. 파일 내용의 검증값이 다르면 중단합니다.

## 9. 연결 후 확인할 항목

1. 본인으로 로그인해 할 일과 일기를 저장하고 새로고침해 확인합니다.
2. 사진을 올리고 다른 브라우저나 휴대폰의 같은 계정에서 확인합니다.
3. 로그아웃한 상태에서는 기록 API와 원본 파일 접근이 거부되는지 확인합니다.
4. 허용 목록에 없는 시험 계정으로는 기록을 읽거나 수정할 수 없는지 확인합니다.
5. 같은 기록을 두 기기에서 수정해 충돌 안내가 표시되는지 확인합니다.
6. 백업 후 빈 시험 저장소에 복원해 기록 수, 금액, 사진과 연결을 확인합니다.

## 10. 공식 문서

- [Supabase Auth 일반 설정](https://supabase.com/docs/guides/auth/general-configuration)
- [Google 로그인](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [이메일 인증](https://supabase.com/docs/guides/auth/auth-email-passwordless)
- [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [API 키](https://supabase.com/docs/guides/getting-started/api-keys)
- [Storage 비공개 버킷](https://supabase.com/docs/guides/storage/buckets/fundamentals)
- [백업 범위](https://supabase.com/docs/guides/platform/backups)

패키지에는 제공한 공개 프로젝트 연결 정보가 등록되어 있습니다. 실제 Supabase 로그인과 RLS 접근 검수는 위 설정을 마친 프로젝트에서 진행해야 합니다. 이번 파일 수정 과정에서 서버에 로그인하거나 데이터를 읽고 쓰는 요청은 하지 않았습니다.

## days27_ 접두어 적용

테이블, 함수, 인덱스, 트리거, 정책과 명시적 제약 이름은 `days27_`로 시작합니다. 사진·첨부파일 버킷도 `days27_private`로 분리합니다. `auth.users`, `auth.uid()`, `storage.objects`, `storage.buckets`는 Supabase 공용 객체를 사용합니다.

이 SQL은 같은 프로젝트에 새로운 `days27_*` 객체를 만듭니다. 기존 `diary_*` 테이블이나 `diary-private` 버킷을 이름 변경·복사·삭제하지 않습니다. 기존 데이터가 있다면 이전 앱에서 전체 백업을 내려받고, 새 SQL과 소유자 등록을 마친 업데이트 앱에서 가져오세요. DB 행만 옮기면 사진 원본이 새 버킷에 옮겨지지 않습니다.

이번 업데이트는 브라우저의 기존 로컬 저장 이름과 백업 형식을 유지하므로 개인 로컬 기록과 이전 전체 백업을 계속 사용할 수 있습니다. SQL과 함께 업데이트한 `storage.js`와 `config.js`를 배포해야 새 테이블·버킷을 호출합니다.
