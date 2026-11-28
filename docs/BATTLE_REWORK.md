# V18.1 전투 경험 개편

전투를 상태창과 버튼의 나열에서 지역 배경 위의 무대로 바꾼다. 기존 저장 스키마 18, 마법 비용·기본 위력·몬스터 HP·퀘스트 보상은 유지한다. 변경한 부분은 표시·입력·반응 시간이다.

## 화면과 피드백

- 플레이어와 몬스터를 크게 배치하고 HP/MP는 무대 위쪽에 모은다. 숲은 신규 전투 전용 배경, 동굴과 서고는 해당 지역 그림을 사용한다.
- 하단 마법책에 마법별 예상 피해·상태 효과·MP를 표시한다. 공격/마법/방어를 주 행동으로, 물약/포획/도망과 동료 스킬을 보조 행동으로 구분한다.
- 물리 타격의 섬광, 화염/빙결/바위/별빛/달빛의 서로 다른 투사체와 충격, 캐릭터의 준비/피격 동작, 작은 화면 충격과 효과음을 연결한다.
- 승리 직후 실제 증가한 핀·경험치·드롭·회복을 요약한다. 결과는 비차단 방식으로 표시하며 다음 대화나 전투를 열면 사라진다. 연습과 포획은 처치 보상을 지급하지 않는다.
- 360×640, 390×844 휴대폰과 태블릿을 포함해 배치를 검사한다. OS의 모션 줄이기 설정에서는 큰 움직임을 생략한다.

## 행동 예약

`1` 공격, `2` 마법, `3` 방어. 게이지가 준비되었으면 바로 행동하고, 준비 중이면 해당 행동을 예약한다. 마법을 선택한 뒤 예약 버튼 또는 `Q`를 눌러도 된다. `Q`를 다시 누르거나 `Esc`를 누르면 예약을 취소한다.

예약은 비용을 선차감하지 않는다. 실제 실행 시 습득 여부·MP·빙결·현재 전투를 다시 검사한다. 마나가 부족하면 예약을 해제하고 안내한다. 수동 명령은 예약을 대체하며, 예약은 저장하지 않는다.

안전 지역의 마법책에는 타이밍 방어 연습도 제공한다. 이 연습 상대만 HP 120으로 설정하고 곧바로 큰 공격을 준비하게 한다. 스토리 적의 HP/공격/보상은 바꾸지 않는다. 연습의 자원은 실제로 소모되며 보상은 없다.

## 큰 공격과 타이밍 방어

몬스터의 세 번째 특수 공격에 1.2초 준비 구간을 추가했다. 준비 이름·남은 빛·방어 안내를 보여 준다. 이때는 플레이어 게이지가 가득 차지 않아도 방어할 수 있으며, 진행 중인 플레이어 게이지를 사용한다. 기존 선제 방어도 유효하다.

마지막 0.35초에 방어하면 완벽한 방어다. 피해 감소는 기존 1/3 그대로이며 상태 이상·MP 흡수도 막는다. 추가 보상은 공격을 받은 직후 플레이어 게이지를 100으로 만들어 바로 반격할 기회를 주는 것이다. 준비 구간 동안 적이 빙결되면 해당 준비 시간도 멈춘다. 이미 방어 중이면 중복 입력으로 판정을 바꾸지 못한다.

이 반응 구간과 행동 예약 때문에 실제 전투 템포는 V18과 달라진다. 플레이어/적의 기본 피해나 보상 수치를 바꾼 것은 아니다. 체감 재미는 실제 플레이 피드백이 더 필요하다.

## 실제 Chrome 화면

이전 화면과 새 화면은 테스트용 저장 데이터를 사용한 실제 브라우저 캡처다.

| V18 | V18.1 |
| --- | --- |
| ![기존 전투](previews/combat-v18.png) | ![개편한 전투](previews/combat-v18.1.png) |

[모바일 전투 화면](previews/combat-v18.1-mobile.png)

## 소스와 검증

전투 진행은 combat.js, 표시/입력/결과는 combat-presentation.js, 전투 스타일은 src/battle.css에 있다. 마법·상성·타이밍 판정의 순수 규칙은 combat-rules.js다. 단일 HTML 빌드는 두 스타일시트를 모두 내장한다.

기존 26개 브라우저 시나리오를 기준선으로 확인했다. 새 검사는 행동 예약/취소/MP 재검증, 방어 타이밍과 반격, 보상 요약, 작은 화면/태블릿과 모션 줄이기를 확인한다. 최종 통과 수는 VALIDATION.md에 기록한다.

## 신규 이미지와 최종 프롬프트

내장 image_gen으로 제작했다. 기존 에셋은 보존했다. `assets/backgrounds/forest-battle.png` (1280×720, image/png)에 저장하고 manifest에 크기·MIME·SHA256을 갱신했다. 지역/전투 코드는 이 경로를 사용하며 오프라인 빌드에서는 data URI로 내장된다.

Use case: illustration-story. Asset type: wide 2D turn-based RPG BATTLE BACKGROUND for original Starlight Academy magic school game. Enchanted woodland clearing at blue hour with warm golden sunbeams, distant mossy ruins and little blue fireflies, deep layered trees framing the LEFT and RIGHT edges, soft magical lavender mist. A broad smooth moss-and-stone battle ground occupies the lower half. Clear empty space at left quarter and right three quarters for character sprites. Eye level side view slightly above ground, lateral RPG battle stage, 16:9 landscape composition. Exquisite warm storybook anime fantasy hand painted illustration, delicate foliage details, restrained pastel emerald, midnight teal, antique gold and lavender palette. Bright enough to read small characters, soft natural depth. No characters, no creatures, no UI, no lettering, no watermark, no foreground objects that obstruct fighters. Original artwork, do not copy any existing game.

