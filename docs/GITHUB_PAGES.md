# GitHub Pages에 게시하기

이 패키지는 HTML, CSS, JS를 그대로 사용하는 정적 웹앱입니다. npm 설치나 빌드 명령 없이 GitHub Pages에 올릴 수 있습니다. 아래 두 방법 중 하나를 선택하세요.

## 방법 A. gh-pages 브랜치에서 바로 게시

브라우저에서 파일을 업로드해 시작할 때 권장하는 방법입니다.

이 방법에서는 선택용 `.github/workflows/pages.yml`을 업로드하지 않아도 됩니다. 이미 포함했다면 저장소 Actions에서 해당 선택용 워크플로를 비활성화하고 브랜치 게시를 사용하세요. Actions 방식으로 옮길 때 다시 활성화합니다.

1. 자신의 GitHub 계정에서 새 저장소를 만듭니다. 예시 이름은 `aebon-purple-diary`입니다.
2. 저장소에 `gh-pages` 브랜치를 만듭니다. 기본 브랜치만 사용하려면 `main`으로도 같은 방식으로 게시할 수 있습니다.
3. ZIP을 압축 해제하고, `index.html`이 있는 폴더 안의 파일과 폴더를 해당 브랜치의 최상위에 업로드합니다.
4. 저장소 Settings > Pages > Build and deployment에서 Source를 `Deploy from a branch`로 선택합니다.
5. Branch를 `gh-pages`, 폴더를 `/(root)`로 선택해 저장합니다.
6. Pages 화면에 표시되는 게시 주소를 엽니다. 이 주소가 Supabase 로그인 복귀 주소의 기준입니다.

`index.html`이 저장소 최상위에 있어야 합니다. ZIP 바깥 폴더째 올려서 `저장소/aebon-purple-diary/index.html`이 되면 기본 주소에서 앱을 찾지 못할 수 있습니다.

파일과 이미지 경로는 모두 상대 경로를 사용합니다. 저장소 이름이 달라져도 동일한 폴더 구조를 유지하면 됩니다. 앱 화면 이동은 `#/today` 같은 해시 주소를 사용해 직접 주소를 열거나 새로고침해도 정적 파일을 찾을 수 있도록 구성했습니다.

## 방법 B. GitHub Actions로 게시

패키지에는 `.github/workflows/pages.yml`도 들어 있습니다. 이 파일을 저장소에 포함하고 Settings > Pages의 Source를 `GitHub Actions`로 선택하면, `main` 또는 `gh-pages`에 변경 사항이 올라갈 때 워크플로가 실행됩니다.

워크플로는 웹 파일과 `img`, `vendor`를 별도 게시 폴더로 모은 뒤 공식 Pages artifact와 deploy 작업으로 게시합니다. 빌드 도구를 설치하지 않으며, 데이터베이스 SQL과 개발 안내 문서는 배포용 사이트 폴더에서 제외합니다.

이 방법에서는 브랜치에 커밋을 만들면 Pages가 다시 실행될 것이라고 가정하지 않습니다. 같은 워크플로에서 실제 배포 단계를 실행합니다. GitHub 공식 문서에 따르면 `GITHUB_TOKEN`으로 만든 커밋은 Pages 빌드를 다시 촉발하지 않을 수 있으므로, 이 패키지는 그 동작에 의존하지 않습니다.

방법 A와 방법 B의 Pages Source 설정을 동시에 사용할 수는 없습니다. 선택한 방법과 Source가 일치하는지 확인하세요. 단순히 `gh-pages` 브랜치에 올려 사용하는 경우에는 방법 A가 충분합니다.

## Supabase 주소 연결

1. Pages에서 표시되는 실제 게시 주소를 복사합니다.
2. Supabase의 Auth Site URL과 Redirect URL에 실제 Pages 기본 주소를 등록합니다. 이번 앱의 `siteUrl`은 빈 값이므로 현재 실행 중인 HTTP(S) 기본 주소를 자동 사용합니다. 고정하려면 같은 주소를 `config.js`의 `siteUrl`에 넣습니다.
3. 로그인 복귀 주소에는 `#/today` 같은 내부 화면 경로를 붙이지 않습니다.
4. 저장소 이름이나 도메인을 바꾸면 Supabase의 URL 설정도 함께 바꿉니다.

`config.js`에는 공개 가능한 Project URL과 Publishable key만 넣습니다. Google client secret, Supabase secret/service_role 키, DB 비밀번호, AI 키는 저장소에 넣지 않습니다.

## 게시 후 확인

- 사이트 주소로 첫 화면이 열리는가.
- `img`의 스티커와 배경이 표시되는가.
- 휴대폰에서 메뉴와 작성 칸이 정상적으로 보이는가.
- 로컬 모드에서 저장한 기록이 같은 브라우저의 새로고침 후 남는가.
- Supabase 설정 후 본인 로그인과 클라우드 저장이 되는가.
- 앱 내부 화면에서 새로고침해도 정상적으로 열리는가.
- 로그아웃하면 개인 기록 화면이 닫히는가.

GitHub에는 앱 코드와 정적 디자인 이미지가 올라갑니다. 일기, 업로드한 개인 사진, 재무 기록은 로컬 IndexedDB 또는 Supabase에 저장되며 저장소의 `img` 폴더에 자동으로 커밋되지 않습니다.

## 공식 안내

- [GitHub Pages 소개](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [게시 원본 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages 문제 해결](https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites)

실제 저장소와 Pages는 이 ZIP에 포함된 파일을 사용자의 계정에 올린 뒤 생성됩니다. 패키지를 다운로드했다는 사실만으로 사이트가 공개되거나 Supabase 계정이 연결되지는 않습니다.
