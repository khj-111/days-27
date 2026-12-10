# 외부 라이브러리 안내

이 앱에 포함된 외부 JavaScript 라이브러리와 라이선스 원문은 다음 위치에 있습니다.

| 라이브러리 | 버전 | 파일 | 라이선스 |
|---|---|---|---|
| Supabase JavaScript Client | 2.120.0 | `vendor/supabase.js` | MIT |
| JSZip | 3.10.1 | `vendor/jszip.min.js` | MIT 선택; 원문은 MIT/GPLv3 이중 라이선스 |
| docx | 9.6.1 | `vendor/docx.js` | MIT |

자세한 출처는 [vendor/THIRD_PARTY_NOTICES.md](vendor/THIRD_PARTY_NOTICES.md), 각 라이선스 원문과 번들에 포함된 의존성 고지는 [vendor/licenses/](vendor/licenses/)를 확인하세요. 배포하거나 파일을 복사할 때 이 고지와 해당 라이선스도 함께 보존하세요.

세 라이브러리는 프로젝트의 `vendor/` 파일을 상대 경로로 불러옵니다. 실행 시 공개 CDN에서 라이브러리를 다운로드하지 않습니다. Supabase 로그인과 데이터·사진 동기화는 설정한 Supabase 프로젝트와 통신합니다.

고양이 스티커와 배경 제작 정보는 [img/ASSETS.md](img/ASSETS.md)에 있습니다.
