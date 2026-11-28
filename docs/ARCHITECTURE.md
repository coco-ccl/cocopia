# V19.1 소스 구조

기존 66KB 단일 파일을 시스템별 파일로 분리했다. 원본은 Git의 `Import Starlight Academy V16.3 baseline` 커밋에 보존한다.

## 실행과 빌드

`index.html`이 `scripts/sources.json`과 같은 순서로 classic script를 읽는다. 전역 어휘 스코프와 기존 함수 호출 계약을 유지하는 점진적 모듈화다. ESM/TypeScript 전환은 하지 않았다. 일부 기존 버전 확장 래퍼는 각 시스템 파일에 보존했다. 전투 규칙과 저장 마이그레이션은 DOM에 의존하지 않는 `CombatRules`, `SaveFormat` API로 추출해 Node에서도 테스트한다.

`src/game.js`는 최종 초기화와 첫 프레임 시작만 담당한다. `scripts/check.cjs`는 파일별 문법과 전체 결합 스코프를 검사한다. `scripts/build.cjs`는 같은 순서로 결합하고 에셋을 data URI로 치환하여 `dist/index.html`을 생성한다. 런타임 외부 서비스나 CDN은 없다.

| 파일 | 역할 |
| --- | --- |
| platform, data, state | Canvas 960×580/1920×1160, 속성·미션, 실행 상태 |
| save-format, persistence | 구 저장 키 읽기, 기본값·검증·버전, 자동 저장 |
| world, navigation | 10개 지역, 출입구 제한, 지역 간 안내, 미니맵 |
| ui, hud, input | 상태·대화·메뉴·클릭/WASD/E·경로 탐색 |
| quests, episode2 | 두 에피소드의 기존 진행과 보상 |
| portraits, render, field-assets | 초상화·걷기·필드·배경·에셋 연결 |
| combat-rules, combat | 순수 전투 규칙, ATB·선택·상태 이상·애니메이션 |
| pet-rules, pets, capture, inventory | 펫 독립 게이지·성장·동행, 상점·장비·물약 |
| lesson-rules, lessons, rune-combat | 룬/수료·해금 순수 규칙, 수업 UI, 실제 전투 문양 입력/표시 |
| audio, recovery, loop | 합성 음악·설정, 안전 지역 회복, 프레임 갱신 |

## 저장 계약

- 키는 `starlight-demo-v4`, 오디오 키는 `starlight-audio-v14` 그대로다.
- `schemaVersion:19`, `selectedSpell`과 독립 수업 진행 `lessons`를 사용한다. 기존 필드 및 알 수 없는 필드는 유지한다.
- 기존 마법 ID `basic`, `advanced`, `lunar`를 사용한다. 선택값이 없으면 보유한 최상위 마법을 기본 선택한다.
- 오래된 누락 필드에는 기본값을 적용하고 잘못된 배열·수치·좌표를 정리한다.
- JSON 파싱이 불가능한 원문은 가능한 경우 `starlight-demo-v4-recovery`에 한 번 보관한다.
- 전투 게이지·상태 이상·타이머는 저장하지 않는다. 각 비동기 효과는 시작한 전투 인스턴스가 여전히 활성인지 확인한다.
- `file://`, localhost, GitHub Pages는 서로 다른 origin이다. 게임 코드가 이전 origin의 저장 공간에 접근할 수는 없다. 사용자가 기존 저장 원문을 옮겨야 한다. 개인 저장 파일은 제공되지 않았으므로 실제 개인 데이터 검증은 하지 않았다.

## 테스트 범위와 한계

Playwright는 실제 Chrome/Chromium을 실행한다. 신규 게임부터 첫 수업까지와 지도 안내·키보드 이동은 실제 입력으로 검사한다. 긴 스토리 시나리오는 지역/대상 배치를 fixture로 설정한 후 대화 버튼과 실제 ATB 공격으로 진행한다. 전체 스토리를 처음부터 끝까지 클릭 이동만으로 완료한 테스트는 아니다. 10개 지역은 렌더·출입구 연결·미니맵을 검사하며 모든 출입구의 모든 경로를 자동 완주하지는 않는다.

V16.3 저장 fixture를 모든 기존 필드와 비교하고 재접속한다. 전투 규칙은 Node 단위 테스트로 경계값을 검사한다. 브라우저 테스트는 중복 시전, MP 부족, 패턴·방어, 상태 이상, 승리/패배/도망, 펫, 연습, PNG alpha, 오프라인 빌드를 확인한다. 스크린샷은 `test-results/v17-*.png`, 실패 trace는 각 결과 디렉터리에 생성된다.

## 이미지 에셋 구조

V16.3의 33개 파일을 보존하고 V17 신규 PNG 5개와 V18 펫 PNG 4개와 V18.1 전투 배경 1개, V18.2 마법서 1개를 추가했다. 총 44개다.

| 디렉터리 | 개수 | 용도 |
| --- | ---: | --- |
| assets/backgrounds | 12 | 지역 10개 중 양호실을 포함한 배경과 월드맵 |
| assets/portraits | 8 | 플레이어 3속성 및 NPC 대화 초상화 |
| assets/sprites | 12 | 플레이어/NPC SD, 3속성 걷기 시트, 서고 필드 전용 이미지 |
| assets/monsters | 4 | 슬라임·골렘·파수꾼 및 신규 연습 서리 슬라임 |
| assets/legacy | 2 | 이전 세라/파수꾼 이미지 보존 |
| assets/items | 1 | 신규 지팡이 아이콘 |
| assets/pets | 4 | 서리콩 기본 모습과 세 종류 진화 전용 이미지 |
| assets/ui | 1 | 투명 배경의 전투 명령용 마법서 |

지역 ID/충돌/입력은 논리 960×580 좌표를 쓰며 Canvas backing store만 1920×1160이다. 초상화·전투 이미지와 작은 필드 스프라이트는 별도로 선택한다. 마법 효과는 기존 CSS 입자와 문양을 마법별 색·심볼로 구분한다.

V18 펫 규칙은 `PetRules` API로 분리했다. 저장 마이그레이션에서 사용하므로 save-format보다 먼저 로드한다. capture는 pets 다음에 로드하며 퀘스트·전투 보상을 변경하지 않고 독립적으로 포획을 처리한다. 상세 저장/육성 계약은 V18_DESIGN.md를 따른다. 개발 서버는 scripts/dev.cjs이며 런타임 의존성 없이 Node로 제공한다.

V18.1의 `combat-presentation.js`는 combat 다음에 로드한다. 스타일은 game.css 다음 battle.css를 로드하며 빌드가 두 파일을 모두 내장한다. 예약/준비/타이밍 방어는 전투 인스턴스 B에만 존재한다. 상세 계약은 BATTLE_REWORK.md를 참고한다.

V18.2는 같은 presentation 모듈에 전장 동료 표시와 마법서 이미지 decode를 추가한다. 장식용 동료는 aria-hidden이며 실제 조작과 자원 표시는 기존 pets UI를 사용한다. 모듈 수와 저장 계약은 유지한다.

V19.1은 런타임 소스 29개다. lesson-rules는 저장 마이그레이션 전에, lessons는 field-assets 뒤/game 진입점 전에 로드한다. V19 저장은 독립 lessons.runeBasics 필드에 단계·룬 진행·실수·최소 실수 기록을 저장한다. 전투의 lessonBasic 플래그와 게이지는 저장하지 않는다. 실습 완료/도망은 lessonId에 한해 수업 UI로 돌아가며 기존 스토리/일반 연습 분기는 유지한다.

V19.1 rune-combat는 lessons 뒤에 로드한다. 실제 세 문양 완료 여부를 combat에서 확인한 뒤 기본 마법만 강화하며, 순수 위력 계산은 combat-rules가 lesson-rules 해금 규칙을 사용한다. 기존 세이브에 입력/강화 필드를 추가하지 않는다. 상세 취소/초점 계약은 RUNE_COMBAT.md를 참고한다.
