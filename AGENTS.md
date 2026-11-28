# Codex 개발 지침
- 사용자와 한국어로 소통. 프로젝트 이름 별빛 마법학교, 기존 판타지 일러스트 스타일 유지.
- 먼저 README, GAME_DESIGN, ROADMAP, CHANGELOG 및 src/game.js를 읽는다.
- 기존 기능을 깨지 말고 작은 변경 단위로 작업한다. 저장 키 starlight-demo-v4 유지, 새 필드는 마이그레이션/기본값 처리.
- Canvas 논리 좌표 960×580, 실제 backing store 1920×1160. 입력/충돌은 논리 좌표만 사용.
- 이미지 생성 기능이 사용 가능하면 배경/SD/초상화/전투 이미지를 용도별로 별도 제작. 투명 가장자리 확인, 작은 필드 크기에서 실제 비교. 원작 IP 에셋 복제 금지. assets/manifest.json에 경로·MIME·크기·SHA256 갱신, 빌드 유지. 테스트의 에셋 개수는 추가에 맞춰 수정.
- 대규모 리팩토링 전에 브라우저 회귀 테스트 구축. 신규 게임, 저장 로드, 10개 지역 렌더링, 출입구·미니맵, 두 에피소드, 상점, 펫, 회복, 전투를 확인.
- 변경마다 npm run check, npm test, npm run build. 가능한 경우 Chromium/Playwright 실제 테스트 및 스크린샷. 실패와 미검증 항목을 명시.
- 사용자 승인 없이 밸런스/스토리 대폭 변경 금지. V17 전투와 V18 펫 육성이 구현되어 있다. 현재 설계와 로드맵을 확인한다.

## V17 소스 안내
- src/game.js는 초기화 진입점이다. 시스템 위치와 공유 스코프 계약은 docs/ARCHITECTURE.md, 로드 순서는 scripts/sources.json을 참고한다.
- 전투 규칙은 src/systems/combat-rules.js, 전투 UI/진행은 combat.js, 저장 마이그레이션은 save-format.js에 있다.
- 런타임 소스를 추가하면 index.html과 scripts/sources.json의 순서를 함께 갱신한다.
- npm run test:e2e로 실제 Chrome/Chromium을 검증한다. CHROME_PATH 또는 PLAYWRIGHT_BUNDLED_CHROMIUM 설정은 README 참고.

## V18 펫 안내
- 순수 규칙은 pet-rules.js, 관리/전투 표시는 pets.js, 야생 포획은 capture.js에 있다.
- V18은 스키마 18, V19부터 스키마 19이며 저장 키는 유지한다. hp/mp 0과 진화 상태를 재접속 때 초기화하지 않는다.
- 포획은 퀘스트 보스/연습/보유 종을 제외하며 처치 보상을 지급하지 않는다. 최대 동행 2마리를 유지한다.
- 상세 수치는 docs/V18_DESIGN.md, 생성 이미지와 최종 프롬프트는 docs/V18_ASSETS.md를 참고한다.

## V18.1 전투 경험 안내
- combat-presentation.js는 전투 무대/명령 예약/보상 표시, src/battle.css는 전투 전용 스타일이다.
- 특수 공격은 windup 후 적용된다. 비동기 전투 완료 검사는 resolving과 windup을 함께 확인한다.
- 예약 명령은 실행 시 자원을 다시 검사하고, 수동 명령/전투 종료 때 이전 예약이 남지 않게 한다.
- BATTLE_REWORK.md의 타이밍 방어 규칙과 모션 줄이기/터치 조작을 유지한다. 저장 스키마는 18이다.

## V18.2 전투 스타일 안내
- command-grimoire는 실제 명령/마법 목록을 담는 책 배경이다. assets/ui/command-grimoire.png와 manifest를 유지한다.
- 전장 동료는 장식이며 실제 조작과 자원은 pets.js가 관리한다. 기절 표시와 시전/피격 동작을 동기화한다.
- RPG_BATTLE_STYLE.md의 PC/모바일 배치와 키보드·터치 조작을 유지한다. 전투 수치와 저장 스키마는 V18.1과 같다.

## V19 수업 안내
- 첫 선택 수업은 lesson-rules.js의 순수 규칙과 lessons.js의 UI/진행으로 분리한다. lesson-rules는 저장 마이그레이션보다 먼저 로드한다.
- 현재 스키마는 19이며 기존 키와 필드·펫 자원·기절·진화를 유지한다. lessons.runeBasics를 검증/기본값 처리한다.
- 기본/고급 마법 습득은 선택 수업보다 우선한다. 기존 퀘스트 단계 0–13과 보상을 변경하지 않는다.
- lessonId가 있는 training 전투에서 기본 마법이 실제 적용되고 승리해야 수료한다. 일반 연습/스토리 전투와 판정을 섞지 않는다.
- 룬 진행과 준비 단계는 저장하되 전투 인스턴스와 기본 마법 사용 여부는 저장하지 않는다. 실습 중 재접속하면 자원을 유지하고 실습 준비로 돌아간다.
- 수료 보상은 기록용 인장뿐이며 반복 재화 보상이 없다. 세부 계약은 docs/LESSONS_V19.md를 따른다.

## V19.1 문양 전투 안내
- rune-combat.js는 lessons 뒤/game 전에 로드한다. 기존 lessonRunes 수업/수료 구조와 저장 스키마19를 유지한다.
- 해금은 LessonRules.unlocked, 기본 마법 +20% 직접 피해는 CombatRules.damage의 empowered 인수로 처리한다. 기본 마법/수료/실제 세 단계 완료 조건 없이 강화하지 않는다.
- 문양 입력은 B.runeInput에만 존재한다. 일반 명령·예약·동료·적 공격과 빙결/자원 부족 시 정리하고 저장/다음 전투로 넘기지 않는다.
- 수동 입력 중 적 ATB를 정지하지 않는다. 기존 숫자1/2/3·Q/Esc와 타이밍 방어를 유지한다. 키보드 초점과 상태 메시지 반복 공지도 확인한다.
- 세부 판정과 계산 순서는 docs/RUNE_COMBAT.md를 따른다.
