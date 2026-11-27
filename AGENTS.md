# Codex 개발 지침
- 사용자와 한국어로 소통. 프로젝트 이름 별빛 마법학교, 기존 판타지 일러스트 스타일 유지.
- 먼저 README, GAME_DESIGN, ROADMAP, CHANGELOG 및 src/game.js를 읽는다.
- 기존 기능을 깨지 말고 작은 변경 단위로 작업한다. 저장 키 starlight-demo-v4 유지, 새 필드는 마이그레이션/기본값 처리.
- Canvas 논리 좌표 960×580, 실제 backing store 1920×1160. 입력/충돌은 논리 좌표만 사용.
- 이미지 생성 기능이 사용 가능하면 배경/SD/초상화/전투 이미지를 용도별로 별도 제작. 투명 가장자리 확인, 작은 필드 크기에서 실제 비교. 원작 IP 에셋 복제 금지. assets/manifest.json에 경로·MIME·크기·SHA256 갱신, 빌드 유지. 테스트의 에셋 개수는 추가에 맞춰 수정.
- 대규모 리팩토링 전에 브라우저 회귀 테스트 구축. 신규 게임, 저장 로드, 10개 지역 렌더링, 출입구·미니맵, 두 에피소드, 상점, 펫, 회복, 전투를 확인.
- 변경마다 npm run check, npm test, npm run build. 가능한 경우 Chromium/Playwright 실제 테스트 및 스크린샷. 실패와 미검증 항목을 명시.
- 사용자 승인 없이 밸런스/스토리 대폭 변경 금지. 다음 목표는 V17 전투 고도화.

## V17 소스 안내
- src/game.js는 초기화 진입점이다. 시스템 위치와 공유 스코프 계약은 docs/ARCHITECTURE.md, 로드 순서는 scripts/sources.json을 참고한다.
- 전투 규칙은 src/systems/combat-rules.js, 전투 UI/진행은 combat.js, 저장 마이그레이션은 save-format.js에 있다.
- 런타임 소스를 추가하면 index.html과 scripts/sources.json의 순서를 함께 갱신한다.
- npm run test:e2e로 실제 Chrome/Chromium을 검증한다. CHROME_PATH 또는 PLAYWRIGHT_BUNDLED_CHROMIUM 설정은 README 참고.
