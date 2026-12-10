# days27_ 접두어 업데이트 · v1.0.1

## 변경 이름

| 대상 | 기존 | 업데이트 |
|---|---|---|
| 소유자 허용 목록 | diary_owners | days27_owners |
| 기록 테이블 | diary_records | days27_records |
| 소유자 확인 함수 | diary_is_owner | days27_is_owner |
| 데이터 검증 함수 | diary_payload_valid | days27_payload_valid |
| 수정 버전 함수 | diary_record_revision | days27_record_revision |
| 인덱스·트리거·정책·명시적 제약 | diary_… | days27_… |
| 비공개 파일 버킷 | diary-private | days27_private |

같은 프로젝트에서 이 앱의 SQL 객체와 파일 버킷을 구분하는 설치 스크립트입니다. 별도의 데이터베이스나 별도의 로그인 사용자 저장소를 만드는 스크립트는 아닙니다.

## 적용 순서

1. 처음 설치한다면 supabase/schema.sql을 SQL Editor에서 실행합니다.
2. Supabase Authentication에 등록된 본인의 User UID로 supabase/owner.sql.example을 실행합니다.
3. 업데이트된 앱 파일을 배포합니다. 필수 연동 파일은 storage.js와 config.js입니다.
4. config.js를 이미 설정했다면 자신의 url, key, siteUrl 값을 유지하고 bucket은 days27_private로 설정합니다. 파일에 비밀키를 넣지 않습니다.
5. 로그인한 뒤 일기 한 건과 사진 한 장을 저장하고 새로고침합니다.
6. Supabase Table Editor의 days27_records와 Storage의 days27_private에서 확인합니다.

SQL만 바꾸고 이전 storage.js를 사용하면 앱은 이전 테이블을 계속 조회합니다. 전체 ZIP의 소스가 SQL과 일치하도록 업데이트되어 있습니다.

## 기존 서버 자료가 있는 경우

이번 schema.sql은 새 days27_* 객체를 만듭니다. 기존 diary_* 객체나 diary-private 버킷을 이름 변경·복사·삭제하지 않습니다.

기존 자료를 옮길 때는 업데이트 전 앱에서 사진을 포함한 전체 백업을 내려받으세요. 새 SQL과 새 소유자 등록을 마친 뒤 업데이트 앱의 설정에서 백업을 가져오면 됩니다. DB 기록만 복사하면 사진·첨부파일 원본이 새 버킷으로 옮겨지지 않습니다.

브라우저의 기존 개인·샘플 IndexedDB 이름과 백업 형식은 유지했습니다. 기존 로컬 기록은 같은 브라우저에서 이어서 사용할 수 있습니다.

## 공용 객체와 Auth 설정

auth.users, auth.uid(), storage.buckets, storage.objects, storage.foldername()은 Supabase 공용 객체를 사용합니다. 이 이름에는 days27_를 붙이지 않습니다.

다른 앱과 같은 프로젝트를 사용하는 경우 신규 가입·익명 로그인 등 프로젝트 전체 Auth 설정은 다른 앱의 요구에 맞게 유지하세요. 이 앱의 이용 계정은 days27_owners의 활성 사용자로 제한합니다. 개인 전용 프로젝트에서만 소유자 등록 후 신규·익명 가입 비활성화를 선택합니다.

## 확인한 범위

- SQL 설치 파일·소유자 등록 예제의 접두어와 참조 일치
- storage.js의 테이블 호출 5곳 및 파일 버킷 기본값 일치
- config.js와 설치 안내의 버킷 일치
- JavaScript 문법 검사
- 동일한 사용자 자료 형식과 기존 전체 백업 포맷 유지
- 배포 ZIP 무결성 확인

실제 Supabase 프로젝트에 연결하거나 SQL을 실행하지는 않았습니다. 로컬 기능의 이전 실제 브라우저 검수 내용은 docs/TEST_REPORT.md에 있습니다.

