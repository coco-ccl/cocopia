# 별빛 마법학교 / Starlight Academy — V18

동화풍 2D 마법학교 RPG. 아르피아를 오마주한 독립 프로젝트로, 원작 코드·음원·이미지를 사용하지 않는다.

## 실행

Node.js 22+를 사용한다. 개발 서버도 Node로 실행하므로 Python 설치가 필요 없다. 게임 자체는 외부 라이브러리 없이 실행된다.

```sh
npm ci
npm run dev
# http://localhost:8000
```

클릭 또는 WASD/방향키로 이동하고 E로 상호작용한다. 목표로 이동 버튼은 다음 목표/출입구로 안내한다. 전투에서는 ATB 게이지가 찼을 때 행동할 수 있다. 마법 목록에서 사용할 마법을 고르고 시전한다. 마법책에서 상성과 상태 이상을 확인하고, 안전 지역에서 서리 슬라임 연습을 시작할 수 있다.

## V18 동료 육성

- 펫별 HP·MP, 기절, MP를 쓰는 스킬과 무료 작은 공격.
- 먹이·친밀도, 펫 센터 무료 치료와 소모품 구매.
- Lv.3·친밀도 3·30핀 조건의 직접 진화. 이끼콩→꽃빛콩, 수정돌이→별수정돌이, 서리콩→겨울별콩.
- 입학 시험 완료 후 야생 상대 HP 35% 이하에서 부적을 사용해 포획. 보스·연습·보유 종은 제외.
- 신규 동료 서리콩과 진화 전용 이미지 4개. 기존 동화풍 유지.
- 기존 저장 키와 경험치·진행을 유지하고 새 펫 필드의 기본값 적용.
- 개발 서버 중복 실행 안내, 저장소가 차단된 브라우저에서 신규 게임 실행 보완.

펫 메뉴에서 동료를 관리할 수 있다. 펫 센터는 별빛 마을에 있으며 치료·구매·진화는 센터에서 이용한다. 먹이는 전투 밖에서 사용할 수 있다. 동행은 최대 두 마리다. 자세한 수치와 조건은 [V18 설계](docs/V18_DESIGN.md)를 참고한다.

## V17

- 기본·별빛 폭발·달빛 심판을 각각 선택, MP 비용과 선택 상태 표시.
- 불꽃 → 대지 → 얼음 → 불꽃 상성, 기본 마법의 화상·빙결·중독.
- 몬스터의 세 번째 특수 공격 예고, 방어 시 상태 이상과 마나 흡수 차단.
- 기존 마법 MP 8과 기본 위력·퀘스트·상점·펫·회복·보상 유지.
- 시스템별 소스 분리, 저장 마이그레이션과 전투 규칙 단위 테스트, 실제 Chrome/Chromium Playwright 회귀 테스트.
- 양호실 배경, 보건 선생님 SD/초상화, 연습 몬스터, 지팡이 이미지 신규 생성·적용.

## 검사와 배포용 빌드

```sh
npm run check
npm test
npm run build
npm run test:e2e
```

로컬 테스트는 macOS Google Chrome을 사용한다. 다른 설치 위치는 `CHROME_PATH`를 지정한다. 기본 Playwright Chromium을 사용하려면 아래와 같이 실행한다.

```sh
npx playwright install chromium
PLAYWRIGHT_BUNDLED_CHROMIUM=1 npm run test:e2e
```

`dist/index.html`은 이미지·CSS·JS를 포함한 단일 HTML이며 오프라인으로 열 수 있다. Git에는 원본만 추적하고 빌드는 직접 생성한다. GitHub Actions에서 검사/빌드/브라우저 테스트를 실행하며 결과 이미지를 artifact로 보관한다.

## 저장 호환

기존 키 `starlight-demo-v4`를 그대로 사용한다. 기존 퀘스트·마법·장비·펫·아이템을 유지하며 새 필드는 기본값을 적용한다. 기존 펫은 레벨별 최대 HP/MP로 이전하고, V18에서 저장된 기절·MP·친밀도·진화 상태는 그대로 유지한다. 검증용 V16.3 저장 fixture를 제공한다. 개인 저장 데이터는 원본 ZIP에 없어 직접 검증하지 않았다.

`file://`와 localhost, GitHub Pages는 저장 공간이 서로 다르다. 이전 브라우저에서 `localStorage.getItem('starlight-demo-v4')` 원문을 복사하고, 새 사이트의 같은 키에 저장한 뒤 새로고침하면 이어 할 수 있다. 이전 원문은 별도 백업을 권장한다. 손상된 JSON은 가능하면 `starlight-demo-v4-recovery`에 보관한다.

소스 구조와 테스트 한계는 [ARCHITECTURE](docs/ARCHITECTURE.md), 그래픽 경로와 최종 생성 프롬프트는 [ASSET_GENERATION](docs/ASSET_GENERATION.md), 변경 사항은 [CHANGELOG](CHANGELOG.md)를 참고한다.

이미 8000번에서 같은 게임이 실행 중이면 `npm run dev`가 접속 주소를 안내한다. 다른 프로그램이 포트를 쓰면 `PORT=8001 npm run dev`로 실행할 수 있다. 포트 변경 시 저장 공간도 달라지는 점에 주의한다.

V18 이미지와 최종 프롬프트: [V18_ASSETS](docs/V18_ASSETS.md). 전투 수치 점검: [BALANCE_NOTES](docs/BALANCE_NOTES.md).
