# Aebon Purple Diary 이미지 안내

이 폴더에는 이 다이어리를 위해 생성한 고양이 스티커 18개, 배경 2개와 직접 작성한 간단한 UI 아이콘 3개가 들어 있습니다. 이미지 표시에는 외부 이미지 서버가 필요하지 않습니다. 모든 경로는 프로젝트 루트의 `index.html` 기준 상대 경로입니다.

## 캐릭터와 색상

- 흰 고양이: 보송한 흰 털, 작은 분홍 볼, 라벤더 리본.
- 턱시도 고양이: 차콜과 흰색 털, 작은 분홍 볼, 라벤더 스카프.
- 공통 표현: 둥근 비율, 매끄럽고 짙은 보라색 외곽선, 밝은 보라색 소품, 얇은 흰색 스티커 테두리.
- 스티커 PNG는 실제 투명 알파 채널을 포함합니다. 화면에서 보이는 배경색은 앱의 배경색입니다.
- 사람이나 실제 반려동물 사진을 사용하지 않았으며, 특정 상업 캐릭터를 참조하지 않았습니다.

## 스티커 목록

스티커 원본은 모두 1254 × 1254 픽셀입니다. 앱의 등록 정보는 루트의 `stickers.js`에 있습니다.

| ID | 표시 이름 | 분류 | 파일 | 장면 |
|---|---|---|---|---|
| happy | 기쁨 | 감정 | `stickers/happy.png` | 기쁘게 웃는 흰 고양이 |
| proud | 뿌듯함 | 감정 | `stickers/proud.png` | 뿌듯한 턱시도 고양이 |
| excited | 설렘 | 감정 | `stickers/excited.png` | 설레는 표정의 흰 고양이 |
| calm | 평온함 | 감정 | `stickers/calm.png` | 평온하게 쉬는 흰 고양이 |
| tired | 지침 | 감정 | `stickers/tired.png` | 피곤한 턱시도 고양이 |
| sad | 속상함 | 감정 | `stickers/sad.png` | 속상한 마음을 표현하는 흰 고양이 |
| study | 공부 | 활동 | `stickers/study.png` | 공책과 연필로 공부하는 흰 고양이 |
| teach | 강의 | 활동 | `stickers/teach.png` | 작은 칠판 옆에서 설명하는 턱시도 고양이 |
| code | 코딩 | 활동 | `stickers/code.png` | 노트북을 사용하는 턱시도 고양이 |
| read | 독서 | 활동 | `stickers/read.png` | 책을 읽는 턱시도 고양이 |
| travel | 여행 | 활동 | `stickers/travel.png` | 여행 가방을 준비한 흰 고양이 |
| rest | 휴식 | 활동 | `stickers/rest.png` | 보라색 방석에서 쉬는 턱시도 고양이 |
| goal | 목표 달성 | 성취 | `stickers/goal.png` | 별 깃발 옆에서 목표 달성을 축하하는 턱시도 고양이 |
| pass | 합격 축하 | 성취 | `stickers/pass.png` | 체크 표시와 리본이 있는 증서를 든 흰 고양이 |
| anniversary | 기념일 | 성취 | `stickers/anniversary.png` | 별 촛불 케이크와 선물 옆의 흰 고양이 |
| paw | 발바닥 | 장식 | `stickers/paw.png` | 분홍 젤리와 라벤더 리본이 있는 흰 발바닥 |
| star | 별 | 장식 | `stickers/star.png` | 큰 라벤더 별을 안은 턱시도 고양이 |
| cheer | 응원 | 장식 | `stickers/cheer.png` | 작은 보라색 깃발과 함께 응원하는 두 고양이 |

## 배경 목록

배경은 모두 1536 × 1024 픽셀의 불투명 PNG입니다. 제목이나 버튼의 배경으로 사용하는 경우 텍스트가 이미지와 겹치지 않도록 여백을 유지하세요.

| ID | 표시 이름 | 파일 | 권장 용도 |
|---|---|---|---|
| lavender-desk | 라벤더 서재 | `backgrounds/lavender-desk.png` | 밝은 화면의 소개·대시보드 카드. 왼쪽은 연한 라벤더 여백, 오른쪽은 두 고양이·다이어리·찻잔·꽃. |
| night-garden | 보랏빛 밤의 정원 | `backgrounds/night-garden.png` | 어두운 테마의 장식 배경. 남보라색 바탕, 가장자리 꽃과 별, 오른쪽 아래 두 고양이. |

배경 선택 레지스트리는 `window.DIARY_BACKGROUNDS`로 제공됩니다.

## UI 아이콘

| 파일 | 형식 | 용도 |
|---|---|---|
| `ui/paw-logo.svg` | 직접 작성한 SVG | 앱 로고 |
| `ui/favicon.svg` | 직접 작성한 SVG | 브라우저 탭 아이콘 |
| `ui/photo-placeholder.svg` | 직접 작성한 SVG | 사진이 없는 상태의 자리 표시 |

## 생성 기록

- 제작일: 2026-12-10.
- 제작 방식: OpenAI 내장 이미지 생성 도구. 스티커는 각각 개별 생성하였고, 동일 캐릭터의 앞선 결과를 시각 참조로 사용했습니다. 배경도 같은 두 캐릭터를 참조해 별도로 생성했습니다.
- 후처리: 생성된 PNG를 파일 이름별로 복사했습니다. 잘라내기, 리사이즈, 알파 채널 합성은 하지 않았습니다.
- 공통 요청: 글자·숫자·상표·워터마크 없이, 보라색 장식, 귀여운 둥근 고양이, 전체 실루엣이 잘리지 않는 구도. 스티커는 투명 배경과 흰색 테두리, 배경은 제목을 넣기 위한 넓은 여백.
- 기본 영문 스타일 프롬프트: “One isolated cute diary sticker. Rounded fluffy white cat with lavender bow or charcoal-and-white tuxedo cat with lavender scarf; smooth thick dark-purple linework, pastel lavender accessories, tiny pink cheeks. Centered full character and compact relevant props, transparent margins, fine white sticker edge, genuine transparent background. No letters, words, numbers, logos, frame or photorealism.”
- 각 스티커의 동작과 소품은 위 스티커 목록의 장면을 추가해 요청했습니다.
- 라벤더 배경 요청: “Wide pale lavender stationery illustration, empty left area, small two-cat writing desk scene on the right with closed purple planner, lavender teacup and flower vase. No text.”
- 밤 정원 배경 요청: “Wide midnight-purple garden illustration, quiet left area, subtle violet flowers along bottom and right, small moon at upper right and two cats together at lower right. No text.”

## 검증 및 파일 교체

`manifest.json`에는 PNG 20개의 경로, 크기, 바이트 수, 색상 모드, 알파 범위와 SHA-256을 기록했습니다. 모든 스티커는 RGBA 형식이며 투명도 최솟값 0과 최댓값 255를 확인했습니다. 현재 PNG 이미지 전체 크기는 23,506,194바이트입니다.

새 스티커를 추가하려면 파일을 `img/stickers/`에 놓고 `stickers.js`의 `window.STICKERS` 배열에 고유한 `id`, 한글 `label`, `category`, 상대 경로 `src`를 추가하세요. 기존 스티커 파일을 바꿀 때에는 같은 ID와 파일명을 유지하면 저장된 일기의 스티커 참조도 유지됩니다. 이미지가 없는 파일명으로 레지스트리를 변경하지 않도록 주의하세요.

등록 예시:

```js
{ id: 'my-new-cat', label: '새 고양이', category: '장식', src: 'img/stickers/my-new-cat.png' }
```

브라우저에는 필요한 스티커만 표시하거나 `loading="lazy"`를 적용하면 초기 이미지 요청량을 줄일 수 있습니다.

## v1.0.2 수정

고양이 스티커 18개와 배경 2개를 검수했고, 발이 총 6개로 그려진 happy·pass·anniversary 세 이미지를 앞발 2개와 뒷발 2개로 수정했습니다. 다른 이미지 17개는 원본을 유지했습니다. 동일한 파일명과 투명 PNG 형식을 유지하며, 자세한 판정과 편집 프롬프트는 IMAGE_REVIEW.md에 있습니다.
