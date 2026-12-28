# 04 전투 화면 중간 결과 — 2026-12-09

> **현재 상태: 재작업 필요.** 아래는 당시 구현·검사 기록이다. 이후 사용자는 결과가 단순한 도형과 투사체 중심이고 인공적으로 보여 미술 품질에 불만을 표시했다. 기존 테스트 통과를 품질 승인으로 해석하지 않는다. 후속 작업은 [04 재작업 인계](BATTLE_04_HANDOFF.md)를 따른다.

02의 여섯 전투 이미지 연결과 03의 최신 명조·종이·금테 기준을 확인했다. 기존 마법서와 배경을 유지하고 상태에 어두운 반투명 바탕과 금테를 주어 HP/MP·적 행동 예고의 대비를 높였다. 모바일 마법서의 각 페이지는 독립 스크롤하며 주요 명령·마법·동료·아이템 버튼 높이를 44px로 늘렸다. 360px에서 전투 메시지가 상태판과 겹치지 않도록 위로 옮겼다. 모바일에서는 예약 등 아래쪽 명령에 스크롤이 필요하다.

CSS에서 불꽃을 뾰족한 불꽃, 얼음을 결정과 각진 충격, 대지를 바위와 겹테, 별빛을 별과 점선, 달빛을 초승달과 작은 고리로 구분했다. 문양 기호와 행동명·피해 수치는 기존 실제 UI를 유지한다. 모션 줄이기는 투사체와 충격을 정지된 모습으로 표시한다. 기존 타이밍·전투 수치·저장과 자산 파일은 바꾸지 않았다.

캡처는 Chrome DPR 1, 격리 저장 fixture로 전투를 연 화면이다. 마법과 방어 캡처는 fixture 설정 후 실제 버튼 입력을 포함한다. [PC 전](battle04/pc-before.webp), [PC 후](battle04/pc-after.webp), [390 전](battle04/390-before.webp), [360 후](battle04/360-after.webp), [390 후](battle04/390-after.webp), [얼음 발사](battle04/ice-shot.webp), [명중](battle04/ice-impact.webp), [방어 예고](battle04/guard.webp). PC 후 및 효과 캡처는 마지막 모바일 메시지 위치 수정 이전이며 해당 수정은 모바일에만 적용된다.

검사: `npm run check` 29 모듈, `npm test` 22개, `npm run build` 통과. 전체 `npm run test:e2e` 88개는 첫 배치 변경 후 통과했다. 이후 모바일 버튼 높이를 늘린 뒤 전투·문양 18개, 마지막 메시지 위치 수정 뒤 새 360/390 검사 2개가 통과했다. 새 검사 초기 실패는 행동 준비가 끝나 예약이 즉시 실행된 테스트 경합이었고, 대기 시간을 고정해 재검증했다. 모든 검사는 단독 실행했다.

## 05에 넘길 남은 일

이번 변경은 04의 일부다. 일반 공격과 세 속성 각각의 준비·발사·명중·피격을 전후 프레임으로 비교하고, 별빛·달빛·문양 강화의 개별 시각 연출을 같은 조건으로 평가하는 작업은 아직 필요하다. 360/390에서 실제 터치 입력과 긴 마법 이름, 룬 입력 및 특수 예고가 겹치지 않는 모든 조합의 시각 검토도 남았다. 동료·아이템 높이는 확보했지만 좁은 가로 폭과 스크롤 발견성을 실기기로 검토해야 한다. 실제 휴대기기, Safari, Firefox와 스크린 리더는 확인하지 않았다. 여섯 캐릭터 전원의 전장 시각 비교도 기존 02 기록과 경로 검사에 의존한다. 05의 NPC·지역 작업 전 이 항목들을 이어서 마무리해야 한다.

## 전문가 재검토와 디자인 재구성

전투 시스템·스킬 연출·전투 UI를 각각 독립 검토했다. 공통 우선 문제는 모바일 특수 예고가 상태판을 덮고 방어가 책 스크롤 아래에 숨는 점, 시전 중 캐릭터 중심이 튀는 점, 속성별 회전이 공통 transform 애니메이션에 덮이는 점, 모션 줄이기에서 실제 명중 전 명중 표식이 표시되는 점이었다. 상태 라이브 영역의 매 프레임 재기록도 반복 공지 위험으로 확인했다.

03의 최신 결과에 맞춰 상태·동료·아이템·예고를 크림색 종이와 먹자주 글자, 금테, 청보라 선택 상태로 다시 구성했다. 기존 마법서 이미지의 비율과 HTML 글자를 유지한다. 모바일 방어는 스크롤 영역에서 고정하고 예고를 상태판과 분리했다. 시전자의 중심 이동을 없애고 상태 문구는 값이 달라질 때만 갱신한다. 모션 줄이기 명중 고리는 실제 피해 시점에 나타난다.

`src/effects/`의 지팡이·문양·불꽃·얼음·대지·별빛·달빛 CSS는 각각 연출만 담당하며 공통 전투 타이밍과 피해 판정은 기존 시스템에 남긴다. CSS는 배포 HTML에 내장된다. 불꽃은 불씨와 꼬리, 얼음은 결정과 각진 파편, 대지는 돌의 곡선과 파편, 별빛은 회전하는 별, 달빛은 초승달, 문양은 기본 속성에 연결 기호를 추가한다. 새 비트맵 에셋은 없다.

새 브라우저 검사는 격리 fixture에서 360px 터치 에뮬레이션의 화면 좌표로 방어를 탭해 예고/상태판 겹침, 완벽 방어 및 반격을 확인한다. 별도의 다섯 마법 검사는 모션 줄이기에서 550ms 피해 전후의 표시를 비교한다. 자동 입력과 fixture이므로 실기기 직접 플레이는 아니다. 실제 기기, Safari/Firefox, 스크린 리더, 여섯 캐릭터 전체와 모든 속성의 전후 애니메이션 시각 비교는 여전히 남아 있다.

최종 재구성 후 `npm run check`(29 모듈), `npm test`(22개), `npm run build`, 단독 `npm run test:e2e`(92개)가 통과했다. [360 특수 예고와 방어](battle04/360-guard.webp)는 시간과 전투 상태를 fixture로 설정하고 좌표 터치 직전에 캡처한 화면이다. 기존 전후 캡처도 최종 색상으로 갱신했다.

## 정원 HUD 에셋과 모바일 전장 재조정

색상만 유사하게 만든 이전 종이 카드를 보완했다. 03의 `garden-status.png`, `garden-quest.png`, `garden-action-light.png`를 직접 비교·참조해 내장 이미지 생성기로 전투 상태판 `assets/ui/battle-status-04.png` (1774×887), 동료·아이템 `assets/ui/battle-support-04.png` (1983×793), 특수 예고 `assets/ui/battle-warning-04.png` (2172×724)를 별도 제작했다. 실제 글자와 상호작용은 HTML이며 신규 그림에는 글자를 넣지 않았다. 세 이미지의 투명 모서리와 중앙 불투명도, manifest SHA256 및 오프라인 내장을 검사한다. CSS는 이미지의 투명 여백을 고려하여 글자를 별도 레이어에 둔다. 프레임은 화면 비율에 따라 늘어나므로 원본과 비율 차이가 남는다.

제작 프롬프트 요지(내장 image_gen): 정원 HUD의 수채화 종이·가는 입체 금 덩굴·작은 흰 꽃·보랏빛 별 리본을 참조한 원작 없는 독립 게임 UI, 투명 바깥, 글자 없는 넓은 종이 면. 상태판은 초상 구멍 없는 가로 2:1 표찰, 동료 창은 가로 2.5:1 패널, 예고는 가로 3:1 좁은 리본으로 각각 생성했다. 중앙에 글자·아이콘·캐릭터·워터마크를 넣지 않도록 지시했다.

모바일은 마법서 높이를 180px로 줄이고 동료·아이템을 기본적으로 접는다. 44px 버튼으로 열고 닫으며 열린 동안에는 실제 동료 상태와 아이템 버튼을 사용한다. 방어는 여전히 스크롤되는 명령 쪽에 고정되고 특수 예고 시 즉시 터치할 수 있다. 전장과 글자 안전 영역은 360·390 캡처에서 함께 살폈다. 모든 메뉴가 한 번에 보이지 않아 동료·아이템에는 추가 터치가 필요하며, 작은 마법서는 목록을 스크롤해야 한다. 실제 휴대기기와 Safari/Firefox는 확인하지 않았다.

## 명조와 글자 배치 재검토

03 HUD와 같은 `AppleMyungjo`, `Batang`, `Noto Serif CJK KR`, serif 순서를 전투 전반에 명시하고 버튼 굵기를 조정했다. Chrome의 실제 플랫폼 글꼴 검사에서 이 환경의 HUD 이름과 전투 이름·명령·마법 이름에 AppleMyungjo가 사용되는 것을 확인했다. 시스템마다 실제 대체 글꼴은 다를 수 있다. 마법 목록의 기존 flex 줄바꿈 때문에 카드들이 한 위치에 겹치던 문제를 수정하고 스크롤 영역을 한 열로 구성했다. 명령·방어를 별도 영역으로 두어 방어가 다른 명령을 덮지 않는다. PC의 동료 스킬 영역을 넓히고 모바일 아이템 이름은 줄바꿈한다. 360·390·1440에서 글꼴 일치 및 동료·아이템 버튼의 텍스트 넘침을 측정한다. 장식 자체와 모든 긴 이름의 조합은 캡처 및 실제 기기 추가 검토가 필요하다.

### 프레임 안쪽 여백

명령·방어·동료·아이템 버튼과 상태판의 내용 여백을 늘렸다. 360·390·1440에서 실제 렌더링된 버튼 글자의 사각형을 측정해 좌우 최소 4px, 상하 최소 3px이 버튼 내부에 남는지 검사한다. 이는 PNG 금테의 모든 곡선과 실제 글리프 윤곽을 자동 판정하는 검사는 아니며, 종이 면과 장식의 간섭은 PC·모바일 캡처를 함께 본다. 명령 목록과 마법 목록은 작은 책 안에서 스크롤한다.

최종 여백 조정 뒤 `npm run check` 29개 모듈, `npm test` 22개, `npm run build`가 통과했다. 단독 전체 `npm run test:e2e` 100개 통과 후, 추가한 상태판·특수 예고 텍스트 경계 검사 3개를 별도 실행해 통과했다. 전체 실행 전에는 동료 패널 기본 접힘을 반영하지 않은 구 테스트 1개와, 명조 마법 이름의 선택 문구 잘림 검사 1개가 실패했으며 각각 테스트의 펼침 조작과 표시 자체를 수정했다. 중간 전체 실행은 여백 수정 요청에 따라 중단했다.

### 이미지 생성 최종 지시

- 상태판: “Create one original reusable BATTLE STATUS PANEL asset for the Starlight Academy game. Reference garden-status.png and garden-quest.png for hand-painted watercolor parchment, slender antique gold vine, white blossoms and lavender star ribbon. Single compact horizontal blank plaque, no portrait hole, unobstructed center for real HTML HP/MP labels, corner ornaments, complete outer frame and transparent margin, no text or characters.”
- 동료·아이템: “Create one original wide BATTLE COMPANIONS AND ITEMS support panel matching garden-quest.png: watercolor gold vine, ivory parchment, white blossoms, lavender ribbon, blank writing area for two lines of real UI, small corner flowers, complete frame and transparent exterior, no text or characters.”
- 특수 예고: “Create one original narrow battle warning ribbon matching garden-action-light.png and garden-quest.png: small horizontal parchment plaque, delicate gold edge, tiny violet star and white blossoms at ends, clear pale center for two lines of real HTML text, transparent exterior, no text or characters.”

### 속성별 발사·명중 캡처

Chrome 1440×1000 DPR1, 격리 저장 fixture·연습 골렘을 사용하고 마법 선택·시전은 Playwright 실제 클릭으로 실행했다. 시간은 실시간 대기로 잡은 대표 프레임이며 전 프레임이나 실제 사람의 플레이는 아니다. [불꽃 발사](battle04/fire-shot.webp)·[명중](battle04/fire-impact.webp), [얼음 발사](battle04/ice-shot.webp)·[명중](battle04/ice-impact.webp), [대지 발사](battle04/earth-shot.webp)·[명중](battle04/earth-impact.webp), [별빛 발사](battle04/advanced-shot.webp)·[명중](battle04/advanced-impact.webp), [달빛 발사](battle04/lunar-shot.webp)·[명중](battle04/lunar-impact.webp). 다섯 시각 프레임 생성 검사는 별도 단독 실행해 통과했다. 화면에서는 발사체가 작고 빠르게 지나가므로 작은 모바일 실기기에서 속성별 식별성 검토가 더 필요하다.

## 2026-12-10 스킬 움직임과 재검증 — 진행 중

이전 연출과 테스트를 대조한 결과 예약·자원 재검사, 1.2초 예고와 마지막 0.35초 방어·반격, 문양 중 적 ATB 및 중단, 동료 동기화와 모션 줄이기의 피해 시점 표시는 기존 구현과 회귀 검사로 확인했다. 수치·저장·퀘스트·수업 판정은 변경하지 않았다. 이전 발사 캡처는 식별하기 작았고 일부 명중 캡처는 충격 고리가 끝난 뒤였다.

불꽃·얼음·대지·별빛·달빛의 투명 발사체를 각각 독립 제작하고, 준비 고리·가속과 궤적·지연 잔상·속성별 입자·550ms 피해 시점의 충격을 조합했다. 문양 강화는 기본 속성의 연출에 연결 기호를 더한다. 모션 줄이기는 잔상을 감추고 피해 전 발사체, 피해 후 명중과 피해 메시지를 보여 준다. [Unity 트레일](https://docs.unity3d.com/kr/2018.3/Manual/PartSysTrailsModule.html)과 [발생·충돌에 연결되는 보조 방출](https://docs.unity3d.com/kr/current/ScriptReference/ParticleSystem-subEmitters.html)을 참고했으며 원작 게임 에셋을 사용하지 않았다. 이미지 생성 공통 지시: 독립 동화풍 마법학교 RPG, 수채화와 금색 선, 오른쪽 방향, 작은 크기에 읽히는 형태, 투명 배경, 글자·인물·워터마크·기존 IP 없음. 개별 소재는 불꽃과 불씨, 얼음 결정 창, 이끼 바위, 네 갈래 별, 은보라 초승달이다. 다섯 PNG의 크기·MIME·SHA256은 manifest에 기록하고 오프라인 빌드에 내장했다. 이미지 외곽 알파는 최대 2/255 이하(얼음 1/255)이며 눈에 보이는 불투명 테두리는 아니다.

모바일 두 책 페이지의 스크롤 표시를 명시하고 문양 이름을 키워 단축키보다 우선했다. 긴 시전 자막은 상단으로 옮겼다. 360·390 Chrome 터치 에뮬레이션에서 긴 달빛 이름 선택과 룬 세 단계 좌표 터치를 수행하고 표시 경계와 자막의 캐릭터·상태판 겹침을 검사했다. [360 마법](battle04/audit/audit-360-lunar.webp) · [360 룬](battle04/audit/audit-360-runes.webp) · [360 강화](battle04/audit/audit-360-empowered.webp) · [390 마법](battle04/audit/audit-390-lunar.webp) · [390 룬](battle04/audit/audit-390-runes.webp) · [390 강화](battle04/audit/audit-390-empowered.webp). 이전 화면은 위의 PC·모바일 전 캡처를 참조한다.

다음은 격리 저장과 준비된 ATB를 fixture로 설정한 뒤 실제 클릭 또는 문양 키보드 입력을 사용한 Chrome 1440×1000 캡처다. 가상 시간과 CSS 애니메이션 위치를 고정해 준비 60ms, 발사 260ms, 피해 80ms 후를 포착했다(지팡이는 60/180/360ms). HP 감소·피격 동작·충격 노드도 검사했다. 시간 고정 프레임이므로 실제 사람의 플레이나 전체 애니메이션 재생을 대신하지 않는다.

| 행동 | 준비 | 발사/휘두름 | 명중·피격 |
| --- | --- | --- | --- |
| 지팡이 | [준비](battle04/audit/frame-attack-prepare.webp) | [휘두름](battle04/audit/frame-attack-swing.webp) | [명중](battle04/audit/frame-attack-impact.webp) |
| 불꽃 | [준비](battle04/audit/frame-fire-prepare.webp) | [발사](battle04/audit/frame-fire-shot.webp) | [명중](battle04/audit/frame-fire-impact.webp) |
| 얼음 | [준비](battle04/audit/frame-ice-prepare.webp) | [발사](battle04/audit/frame-ice-shot.webp) | [명중](battle04/audit/frame-ice-impact.webp) |
| 대지 | [준비](battle04/audit/frame-earth-prepare.webp) | [발사](battle04/audit/frame-earth-shot.webp) | [명중](battle04/audit/frame-earth-impact.webp) |
| 별빛 | [준비](battle04/audit/frame-advanced-prepare.webp) | [발사](battle04/audit/frame-advanced-shot.webp) | [명중](battle04/audit/frame-advanced-impact.webp) |
| 달빛 | [준비](battle04/audit/frame-lunar-prepare.webp) | [발사](battle04/audit/frame-lunar-shot.webp) | [명중](battle04/audit/frame-lunar-impact.webp) |
| 문양 불꽃 | [준비](battle04/audit/frame-rune-fire-prepare.webp) | [발사](battle04/audit/frame-rune-fire-shot.webp) | [명중](battle04/audit/frame-rune-fire-impact.webp) |

여섯 외형의 동일 전장 fixture: [불꽃 여](battle04/audit/audit-fire-female.webp) · [불꽃 남](battle04/audit/audit-fire-male.webp) · [얼음 여](battle04/audit/audit-ice-female.webp) · [얼음 남](battle04/audit/audit-ice-male.webp) · [대지 여](battle04/audit/audit-earth-female.webp) · [대지 남](battle04/audit/audit-earth-male.webp). 초상·필드 대응 경로와 여섯 전투 이미지 경로는 기존 02 검사와 새 화면 검사에서 확인했다.

남은 검증: 실제 휴대기기와 Safari/Firefox, 스크린 리더, 모든 속성의 연속 재생과 모든 터치 조합에서의 직접 플레이 및 체감 가독성은 확인하지 않았다. PC와 모바일의 모든 효과 단계에서 상태와 예고를 가리지 않는지 완전한 시각 조합 검사도 남는다. 따라서 04 전체는 완료로 표시하지 않는다.

독립 시각 재검토에서는 PC의 다섯 발사체 형태와 문양 기호, HP 변화·피격 자세가 구분되었다. 다만 별빛·달빛은 밝은 바닥에서 옅고 대지는 배경과 비슷하며, 대지·별빛·달빛 충격 고리는 피격 섬광에 묻힌다. 60ms 준비 단계는 주로 행동명에 의존한다. 360px 보조 설명과 룬 진행 글자도 작다. 이들은 실제 크기의 연속 재생과 모바일 기기에서 확인하고 보강할 후속 과제다. 여섯 전장 캡처는 발선과 배치를 보여 주지만 초상화·필드와의 동일 인물 여부를 직접 나란히 평가한 증거는 아니다.

위 시각 재검토 뒤 대지·별빛·달빛에 어두운 외곽을 추가하고 해당 명중 고리의 안팎에 대비선을 넣었으며 준비 고리는 즉시 나타나도록 보강했다. 표의 프레임은 이 보강 이후 다시 캡처했다. 정지 프레임에서 준비 고리와 피해·피격 표시는 확인했으나 작은 화면의 연속 재생에 대한 실기기 체감은 여전히 검증하지 않았다.

최종 보강 뒤 순차 검사: `npm run check` 29 모듈, `npm test` 22개, `npm run build`, `npm run test:e2e` 112개 통과. 중간에 투명 가장자리의 정확한 0 검사에서 얼음 알파 1이 검출되어 최대 2/255 허용으로 수정했고 재검사했다. 새 잔상 노드가 기존 주 투사체 선택자에 함께 잡히는 문제는 기존 검사의 선택자를 주 투사체로 한정했다. 검사는 동시에 실행하지 않았다.

## 전체 화면 스킬 재구성 — 2026-12-10

전체 화면에서 연출이 작고 마법이 투사체와 잔상으로 비슷하다는 피드백을 반영했다. [파이널 판타지 XIV 흑마도사의 단일 대상·폭발 계열](https://eu.finalfantasyxiv.com/jobguide/blackmage/), [Riot의 시각 효과 명확성 원칙](https://www.riotgames.com/en/artedu/visual-effects), [Epic의 지면·회전·방사 레이어 VFX](https://dev.epicgames.com/community/learning/tutorials/OPylV/ultimate-guide-to-unreal-engine-niagara-vfx)를 조사해 공간과 연출의 원리를 참고했다. 다른 게임의 에셋이나 고유 스킬을 복제하지 않았다.

기본 불꽃은 명중 지점의 불꽃, 얼음은 결정의 수렴, 대지는 지면에서 솟는 암석으로 구분했다. 별빛은 상대 주변 별의 집결과 방사, 달빛은 상대 양옆에서 내려오는 빛으로 바꾸어 고급 마법의 가로 투사체를 없앴다. 목표 주변 무대는 대상 높이와 화면 폭에 제한하고 중앙을 투명 처리해 대상과 정보판을 보호한다. 마스크 미지원 브라우저에서는 대상 뒤로 내려간다. 모션 줄이기에서도 정적인 준비·명중 표식과 행동명·피해 메시지를 제공한다. 신규 비트맵은 없으며 기존 효과 에셋을 재사용하고 CSS로 구성했다. 피해 적용은 기존 550ms 콜백과 동일하며 전투 규칙·저장 스키마·자원은 변경하지 않았다.

다음 움직이는 WebP는 격리 저장·준비 게이지와 특수 예고를 fixture로 설정한 뒤 Chrome에서 PC 실제 클릭 및 모바일 터치 에뮬레이션으로 시전할 때 CDP가 실제 시간 순서로 수집한 프레임을 기록한 것이다. 프레임 간 실제 수신 간격을 사용했으며 대략 60~116ms 간격으로 누락 프레임이 있을 수 있다. 실기기 녹화나 사람의 직접 플레이는 아니다. 1440×1000, 360×640, 390×844의 상태판·경고·명령 영역이 신규 무대 사각형과 겹치지 않음, 포인터 입력 통과, 무대 크기, 550ms 전후 피해 및 모션 줄이기를 자동 검사했다. 불꽃과 대지의 모바일 명중은 짧아 실제 기기에서 체감 검토가 필요하다.

| 화면 | 불꽃 | 얼음 | 대지 | 별빛 | 달빛 |
| --- | --- | --- | --- | --- | --- |
| PC | [재생](battle04/vfx-motion/1440-fire.webp) | [재생](battle04/vfx-motion/1440-ice.webp) | [재생](battle04/vfx-motion/1440-earth.webp) | [재생](battle04/vfx-motion/1440-advanced.webp) | [재생](battle04/vfx-motion/1440-lunar.webp) |
| 360 | [재생](battle04/vfx-motion/360-fire.webp) | [재생](battle04/vfx-motion/360-ice.webp) | [재생](battle04/vfx-motion/360-earth.webp) | [재생](battle04/vfx-motion/360-advanced.webp) | [재생](battle04/vfx-motion/360-lunar.webp) |
| 390 | [재생](battle04/vfx-motion/390-fire.webp) | [재생](battle04/vfx-motion/390-ice.webp) | [재생](battle04/vfx-motion/390-earth.webp) | [재생](battle04/vfx-motion/390-advanced.webp) | [재생](battle04/vfx-motion/390-lunar.webp) |

동일 조건의 고정 시점 PC 명중: [불꽃](battle04/vfx-motion/frame-fire-impact.webp) · [얼음](battle04/vfx-motion/frame-ice-impact.webp) · [대지](battle04/vfx-motion/frame-earth-impact.webp) · [별빛](battle04/vfx-motion/frame-advanced-impact.webp) · [달빛](battle04/vfx-motion/frame-lunar-impact.webp). 사전/발사 프레임도 같은 폴더에 보존했다. 고정 캡처는 브라우저 가상 시간과 CSS 애니메이션 위치를 지정했으며, 명중 무대는 피해 후 80ms 위치로 별도 지정한다. 실시간 자료와 구별한다.

최종 순차 검증: `npm run check` 29 모듈, `npm test` 22개, `npm run build`, `npm run test:e2e` 116개 통과. 독립 검토에서 1차 결과의 달빛이 캐릭터 뒤에 묻히고 기본 속성 도형이 평평한 문제를 발견해 폭·양옆 광선·표면 질감·모션 줄이기 정지 표식을 보강한 뒤 다시 검사했다. 최종 캡처에서 주요 상태와 경고는 보였고 명중 위치의 속성별 형태가 구분되었다. 실제 휴대기기, Safari/Firefox, 스크린 리더, 전 조합과 프레임의 가독성 및 플레이어의 미적 선호는 미검증이다. 따라서 04 전체는 계속 진행 중이다.


## 2026-12-10 pixelfx 재작업 — 미완료

사용자 요청에 따라 새 효과를 일반 전투의 기본으로 적용했다. 불꽃·얼음은 각각 기둥과 가시를 비대칭으로 합성하고 대지·별빛·달빛·문양·지팡이는 별도 원본을 재구성했다. 전투 규칙 및 마법 피해 550ms는 변경하지 않았다. 선택 원본, 고지와 오프라인 재생성은 [출처 기록](PIXELFX_SOURCES.md)에 있다.

기존 → pixelfx 원본 → 수정안을 같은 화면에서 연속 재생: [PC 불꽃](battle04/comparison/1440-fire-comparison.webp) · [PC 얼음](battle04/comparison/1440-ice-comparison.webp) · [360 불꽃](battle04/comparison/360-fire-comparison.webp) · [360 얼음](battle04/comparison/360-ice-comparison.webp) · [390 불꽃](battle04/comparison/390-fire-comparison.webp) · [390 얼음](battle04/comparison/390-ice-comparison.webp). Chrome DPR1의 격리 저장·ATB·예고 fixture에서 PC 클릭 및 모바일 터치 에뮬레이션을 기록했다. 원본은 전투 시간에 맞게 재매핑했으므로 갤러리 원속도와 다르다. 재녹화 중 일부 CDP 첫 프레임은 시전 요청 후 최대 298ms에 수신돼 준비 초반이 누락됐다. 실기기 녹화가 아니다. `scripts/vfx/record-comparison.cjs`로 재현한다.

독립 검토에서 PC 불꽃은 흰 직선 기둥과 검은 바닥 픽셀로, 얼음은 낮고 균일한 픽셀 울타리로 보여 수채 배경과 어울리지 않았다. 추가 다섯 효과는 최초 시안에서 모바일 식별성 부족이 확인되어 크기와 위치를 보정했다. 보정 후 PC·360·390에서 각각 녹화하고 대표 정지 프레임을 독립 검토했다. 달빛은 적 양옆의 마법진, 문양은 시전자 발밑의 문양으로 구분되지만 대지·별빛은 얇은 흔적이나 작은 점으로 약하고 지팡이 타격은 피격 섬광에 묻힌다. 모든 단계와 자연스러운 전체 움직임은 아직 검토하지 못했다. 실제 모바일·Safari·Firefox·스크린 리더도 확인하지 않았다. 미술 품질과 검증이 끝나지 않아 **04는 미완료**다. `scripts/vfx/record-expanded.cjs`는 후속 재녹화 도구다.

검사: 최종 코드에서 `npm run check` 29개 모듈, `npm test` 22개, `npm run build`, `npm run test:e2e` Chromium 116개를 순차 실행해 통과했다. 이전 중간 실행은 변경을 반영하기 위해 77개 통과 후 중단했다. 테스트는 자동 입력과 fixture를 포함하며 수동 실기기 플레이나 미술 승인이 아니다. 오프라인 생성 스크립트 두 개를 실행해 생성 PNG의 SHA256이 저장된 결과와 일치함을 확인했다.

보정 후 추가 효과 영상: 각 해상도 `1440`, `360`, `390`과 `earth`, `starlight`, `moonlight`, `rune`, `attack` 조합의 [비교 폴더](battle04/comparison/)에 보관했다. Chrome DPR1 격리 저장·게이지·예고 fixture로 일반 시전은 PC 클릭·모바일 터치 에뮬레이션, 문양은 세 화면 모두 J/K/L 키보드 입력을 사용했다. 녹화 간격과 첫 수신 지연 때문에 준비 초반이 누락될 수 있다. 표본에서는 중요 UI가 가려지지 않았으나 실제 휴대기기와 터치 문양은 확인하지 않았다.

사용자 피드백 후 구 준비·명중 테두리를 새 기본 연출에서 감추고 준비 빛으로 교체했으며 PC 무대를 전장 크기와 정보 영역에 맞춰 확대했다. PC 클릭 및 360 터치 에뮬레이션의 얼음 시전에서 기존 마름모가 사라진 것을 확인했다. 대표 화면에서 상태판과 명령창은 겹치지 않았으나 특수 예고 활성 조합의 직접 시각 검토는 별도로 남았다. 재녹화 일부는 준비 초반이 빠졌으므로 전체 움직임 검증 근거가 아니다.

마지막 크기 보정에서는 시트의 가로·세로 비율을 유지하고 캐릭터 보호 마스크를 조정했다. 비교 영상은 이 보정을 반영해 손실 압축으로 다시 기록했다.

최종 종횡비 보정 후 PC·360·390 독립 표본에서는 상태판·예고·명령 가림과 구 시전 사각 테두리가 보이지 않았다. 390 대지·별빛은 피격 섬광과 작은 바닥 입자에 묻히고 360 달빛은 발치의 작은 문양에 주로 의존했다. 표본은 전체 움직임과 확대 최고점의 미술 완성도를 보증하지 않는다. 첫 수신은 시전 요청 후 약 49~298ms다.

최종 도형 제거·비율 확대 후에도 `npm run check`, `npm test` 22개, `npm run build`, `npm run test:e2e` Chromium 116개를 순차 실행해 통과했다.

## 캐릭터 비례 크기 보정

대상 마법 무대 높이는 상대 캐릭터 높이의 PC 3.2배·모바일 2.25배로 한다. 문양과 일반 타격은 시트의 투명 여백을 고려해 각각 시전자·피격 대상의 크기에 비례해 확대한다. 효과는 캐릭터 앞에 표시하되 중앙을 마스킹하고 상태판은 그 위에 둔다. 게임용 시트는 원본 코드에서 40프레임으로 재생성하고, 확대 가장자리에는 약한 흐림을 적용한다. 550ms 피해 판정과 저장은 변경하지 않았다.

Chrome 격리 저장·게이지·예고 fixture에서 PC 클릭과 360 터치 에뮬레이션으로 캡처했다. [PC 불꽃](battle04/actor-scale/fire-1440.jpg), [PC 얼음](battle04/actor-scale/ice-1440.jpg), [360 얼음](battle04/actor-scale/ice-360.jpg). 실제 프레임에서 PC 불꽃은 골렘 양옆, 얼음은 앞과 양옆에 보이고 정보판이 위에 남았다. 360 화면에서는 우측 전장 가장자리에서 효과 일부가 화면 경계에 잘릴 수 있고 얼음이 동료와 겹치는 구간도 있다. 원본이 저해상도 도트여서 프레임 증가와 흐림만으로 세부 묘사가 생기지는 않는다. 이는 자동 입력의 표본이며 실제 휴대기기 검증이 아니다. 기존 도트 질감과 04 미술 검토의 미완료 상태는 유지한다.

2026-12-28 검증: `npm run check`, `npm test` 22개, `npm run build`, `npm run test:e2e` Chromium 117개를 순차 통과했다. [PC 불꽃 연속 캡처](battle04/actor-scale/fire-1440.webp)와 [PC 얼음 연속 캡처](battle04/actor-scale/ice-1440.webp)는 격리 fixture 후 실제 클릭으로 시전한 CDP 수신 프레임과 수신 간격을 합친 자료다. 약 60ms 이상 간격의 표본이므로 40fps의 모든 프레임이나 움직임의 완성도를 증명하지 않는다. 모션 줄이기와 550ms 피해 시점도 검사했다.

## 2026-12-28 고해상도와 독립 파일 배경

게임용 일곱 효과를 픽셀을 늘려 붙이는 대신 원본의 도형·빛을 가로·세로 2배 해상도에서 다시 그렸다. 528×512 프레임 40개는 10열 네 행으로 보관하고, 550ms 피해 판정과 기존 재생 시간은 유지한다. [원본·생성 기록](PIXELFX_SOURCES.md). PC 불꽃·얼음과 360px 얼음은 실제 Chrome 클릭·터치 에뮬레이션 프레임을 비교했다. 작은 도트와 어두운 파편, 수채화와의 미술적 차이는 남으며 04는 미완료다.

`dist/index.html`을 `file://`로 직접 열 때 내장 전투 배경의 긴 data URL을 CSS가 받지 못해 배경이 사라지는 문제를 수정했다. 내장 배경을 로컬 메모리의 짧은 blob URL로 변환하며 외부 서버는 사용하지 않는다. Chrome에서 독립 파일로 숲·동굴·서고·교실과 마법서를 확인했고, 일곱 효과의 실제 시트도 비어 있지 않은지 검사했다. 고해상도 시트의 GPU 메모리 부담과 실기기·Safari·Firefox는 미검증이다.

확인용 화면: [파일로 직접 연 전투 배경](battle04/hires/offline-file.png), [고해상도 불꽃](battle04/hires/fire-1440.jpg), [고해상도 얼음 PC](battle04/hires/ice-1440.jpg), [고해상도 얼음 360px](battle04/hires/ice-360.jpg). 독립 파일은 격리 상태 fixture, 효과 화면은 격리 fixture 후 PC 클릭·모바일 터치 에뮬레이션의 Chrome 프레임이다.

검사: `npm run check`, 단위 테스트 23개, `npm run build`를 순차 통과했다. Chrome에서 파일 직접 열기 배경·마법서와 일곱 시트, 고해상도 래스터화, 40프레임·피해 시점, PC/360/390 연속 프레임 관련 검사를 각각 통과했다. 전체 e2e는 사용자 요청에 따라 19개 통과 후 중단했으며 전체 통과로 간주하지 않는다.


## 2026-12-28 속성 단계 후속 검토 — 진행 중

15개 단계 마법을 1440×1000, 360×640, 390×844 Chrome 화면에서 격리 저장·행동 게이지 fixture 후 자동 클릭 또는 터치 에뮬레이션으로 기록했다. [보정 전 재생 목록](battle04/motion-baseline/index.html)은 커밋 `d97bd6c` 기준이며 [보정 전후 비교](battle04/motion-after/index.html)는 얼음 1·대지 2·3단계다. 얼음 1과 대지 2는 마지막 합성 변경 후 다시 녹화했지만 이 최종 영상은 직접 시각 검토하지 못했다. `scripts/vfx/record-all-motion.cjs`로 재현한다. 실기기나 사람의 직접 플레이가 아니다. 독립 검토자는 PC와 360px 각 15종의 추출 프레임 세 시점을 직접 비교했으나 연속 재생 전체와 390px·특수 효과는 직접 시각 검토하지 못했다. 보정 전 PC는 8–17프레임, 최대 간격 99–223ms, 첫 프레임 클릭 지시 후 81–278ms였고 360px은 15–19프레임, 최대 간격 112–178ms, 첫 프레임 58–210ms, 390px은 13–19프레임, 최대 간격 115–186ms, 첫 프레임 60–167ms였다. 일부 PC 녹화 중 별도 브라우저 검사가 실행되었을 수 있다. 따라서 이 자료는 프레임 누락 없는 동작이나 부드러움의 증거가 아니다.

얼음 1단계의 마름모 인상을 눈송이와 서리 입자로 바꾸고 대지 2·3단계의 시각 성장 시점을 보정했다. 생성 원본·라이선스와 변경점은 [원본 기록](PIXELFX_SOURCES.md), [단계 기록](SKILL_PROGRESSION.md)에 보관한다. 보정 후 표본에서 대지 3의 덩굴이 드러났으나 모든 상태 조합에서 캐릭터 가림과 최종 미적 품질을 확인하지 못했다. 일반 공격·별빛·달빛·문양의 새 연속 재생, 실제 전체 화면 PC와 실기기·Safari·Firefox·스크린 리더, 키보드·터치·모션 줄이기·저장의 전체 조합은 이번 후속 검토에서 재확인하지 않았다. **04는 미완료**다.

단계 위력 검토에서는 새 2단계가 같은 속성의 기존 중급 마법보다 피해가 낮고 MP는 더 사용하며 상태 효과도 없어 경쟁력이 없음을 발견했다. 기존 전투 수치 유지 계약 때문에 수치는 바꾸지 않았다. 별도 밸런스 결정이 필요하다. 숲 시험 완료가 특수한 기존 저장의 레벨 3 이상을 2로 낮추던 문제는 현재 레벨을 보존하도록 수정했다.

검증: 최종 에셋에서 `npm run check` 30개 모듈, `npm test` 26개, `npm run build`가 순차 통과했고, PC·360 투사체 기준점 2개와 고레벨 저장 전투·재접속 1개가 통과했다. 에셋 수정 전 같은 전투 코드에서 15종의 실제 클릭·MP·550ms 피해 검사도 통과했다. 변경된 3개 PNG를 보관된 생성기로 각각 다시 생성해 SHA256 일치를 확인했다. 전체 `npm run test:e2e`는 이번 후속 작업에서 반복하지 않았다.
