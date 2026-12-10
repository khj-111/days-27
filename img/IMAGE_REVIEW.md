# 고양이 이미지 검수·수정 기록 · v1.0.2

검수일: 2026-12-10

스티커 18개와 배경 2개를 실제로 열어 검수했습니다. 고양이 한 마리의 앞발·뒷발을 합산했으며, 꼬리·리본·발가락 패드는 별도 다리로 세지 않았습니다. 가려진 다리를 억지로 추가하지 않았습니다.

## 수정한 스티커

| 파일 | 원본 | 수정 결과 |
|---|---|---|
| stickers/happy.png | 들어 올린 앞발 2개 + 바닥 발 4개 | 앞발 2개 + 뒷발 2개, 총 4개 |
| stickers/pass.png | 증서를 잡은 앞발 2개 + 바닥 발 4개 | 앞발 2개 + 뒷발 2개, 총 4개 |
| stickers/anniversary.png | 가슴 쪽 앞발 2개 + 바닥 발 4개 | 앞발 2개 + 뒷발 2개, 총 4개 |

중앙에 중복으로 그려진 아래쪽 다리 두 개를 제거했습니다. 흰 고양이의 표정, 보라 리본, 꼬리, 증서·케이크·선물 등의 소품과 투명 배경은 유지했습니다. 세 파일 모두 원래 파일명과 1254 × 1254 크기를 유지하므로 저장된 일기의 스티커 ID를 바꿀 필요가 없습니다.

## 원본을 유지한 이미지

| ID | 보이는 팔다리 판정 |
|---|---|
| proud | 앞발 2개 + 뒷발 2개 |
| excited | 앞발 2개 + 뒷발 2개 |
| calm | 컵을 든 앞발 2개 + 뒷발 2개 |
| tired | 앞발 2개 + 보이는 뒷발 1개, 나머지는 가려짐 |
| sad | 앞발 2개 + 뒷발 2개 |
| study | 책 위 앞발 2개 + 책 아래 뒷발 2개 |
| teach | 앞발 2개 + 뒷발 2개 |
| code | 키보드 위 앞발 2개 + 뒷발 2개 |
| read | 턱시도 고양이, 책을 잡은 앞발 2개 + 뒷발 2개 |
| travel | 흰 고양이, 흔드는 앞발 1개 + 가방 잡은 앞발 1개 + 뒷발 2개 |
| rest | 잠든 턱시도 고양이, 앞발 2개만 보이고 뒷발은 가려짐 |
| goal | 앞발 2개 + 뒷발 2개 |
| paw | 발바닥 하나를 표현한 장식 아이콘 |
| star | 별을 잡은 앞발 2개 + 뒷발 2개 |
| cheer | 두 고양이 각각 앞발 2개 + 뒷발 2개 |
| lavender-desk | 턱시도 2개, 흰 고양이 3개가 보이며 나머지는 가려짐 |
| night-garden | 흰 고양이 4개, 턱시도 2개가 보임 |

## 수정 방식과 프롬프트

내장 image_gen의 precise-object-edit 방식으로 각 원본을 참조하여 수정했습니다. 이미지 라이브러리로 잘라내거나 다시 그리는 후처리는 하지 않았습니다. 생성된 최종 PNG를 원래 프로젝트 경로에 복사하고 다시 시각 검수했습니다.

### happy

Keep the two raised front paws beside the lavender bow. Remove the two central extra downward legs/paws at the bottom, replacing their outlines with a simple smooth fluffy belly. Keep exactly two seated hind paws at the lower left and lower right, and exactly two raised front paws, four paws total. Preserve the joyful closed-eye smiling face, pink ears and blush, purple bow, sparkle decorations, dark-purple outlines, shading, white sticker border, square composition, and genuine transparent background.

### pass

Remove only the two extra narrow middle ground-reaching legs under the certificate. Keep the two certificate-holding forepaws, only two outer hind paws, white kitten identity, happy face, purple bow, certificate, check mark, ribbon, tail, sparkles and exact style. Reconstruct lower belly without central toes. Genuinely transparent background.

### anniversary

Remove only the two central extra ground-reaching legs and toe marks. Preserve the two raised chest-height forepaws, outer two hind paws, face, purple bow, cake, candle, gift, stars, tail and original white kitten style. Keep a smoothly fluffy lower belly with no central limb dividers. Genuinely transparent background.

## 파일 확인

전체 PNG의 최신 크기·알파 범위·해시는 manifest.json에 기록했습니다. 수정한 세 파일은 RGBA이고 알파 최솟값 0·최댓값 255를 확인했습니다. 브라우저에서도 이미지가 정상 표시되고, 세 스티커를 일기에 저장한 뒤 새로고침해 유지되는 것을 확인했습니다.

