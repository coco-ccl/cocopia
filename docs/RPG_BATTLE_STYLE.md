# V18.2 RPG 전투 화면

V18.1의 전체 폭 카드와 툴바가 웹 대시보드처럼 보이는 문제를 줄이기 위해 전투 무대와 명령부를 다시 구성했다. 기존 동화풍 배경과 캐릭터를 유지한다.

## 실제 화면

### V18.1

![이전 화면](previews/combat-v18.1.png)

### V18.2 PC

![현재 PC 화면](previews/combat-v18.2.png)

### V18.2 모바일

![현재 모바일 화면](previews/combat-v18.2-mobile.png)

## 표현과 조작

- 배경을 전체 전투 무대로 펼치고 플레이어·적의 이름/HP/행동 게이지를 캐릭터 곁에 띄운다.
- 왼쪽 아래의 열린 마법서에서 공격·시전·방어·예약을 세로로 고른다. 오른쪽 페이지는 습득한 마법과 예상 피해/효과/MP를 표시한다.
- 동료와 아이템은 작은 금색 테두리의 RPG 상태 창에 표시한다. 휴대폰에서는 마법서 위로 배치한다.
- 동행 중인 동료가 실제 무대에 서며 시전·피격·기절 표시를 상태와 동기화한다. 장식용 동료는 접근성 트리에서 숨기고 기존 버튼으로 조작한다.
- 전투 메시지는 무대 위에 띄운다. 숫자 키 1/2/3과 Q/Esc, 터치 버튼, OS 모션 줄이기를 유지한다.

피해·MP·보상·퀘스트·예약·타이밍 방어 규칙은 V18.1과 같다. 저장 키 `starlight-demo-v4`, 스키마 18을 유지하며 전장 장식은 저장하지 않는다.

## 신규 이미지

내장 `image_gen`으로 전용 투명 마법서 배경을 제작했다. `assets/ui/command-grimoire.png`는 1024×379 PNG이며 SHA256과 크기를 `assets/manifest.json`에 등록했다. 원본을 축소해 적용했으며 투명 모서리와 실제 화면의 텍스트 여백을 확인했다. 글자와 버튼은 게임 HTML이 표시하므로 이미지에 굽지 않았다. 오프라인 빌드에도 포함한다.

최종 생성 프롬프트:

```text
Use case: stylized-concept. Asset type: decorative open GRIMOIRE background for an original hand painted fantasy RPG command menu, genuine transparent background. Wide horizontal open spellbook viewed almost straight on from above, nearly flat to camera so both interior pages are completely readable blank writing surfaces. Rich warm ivory parchment with subtle grain, dark plum leather cover peeking around edges, delicate antique gold corner hardware and small violet gemstone clasps. Visible central stitched spine. TWO LARGE EMPTY PAGES with extremely faint edge-only floral celestial ornament. Pages MUST be blank: absolutely no text, no runes, no symbols in the writing area, no drawings on the page centers, no UI buttons. The left page is about 43 percent of the book and the right page 50 percent. Very wide landscape 2.7:1 overall composition, book filling canvas with narrow safe transparent margin, full corners visible, no external ground shadow or props. Cozy storybook Korean fantasy magic-school RPG aesthetic, refined painterly linework, luminous cream, warm gold, plum purple. This is a reusable functional game UI illustration with lots of clean blank space for real menu text. Not a website mockup, no labels, no watermarks, no existing franchise designs.
```

## 검증

`npm run check`, `npm test`, `npm run build`, 전체 Playwright 회귀 검사를 실행했다. 전용 검사는 책 이미지 decode/투명도, 세로 명령, 두 동료의 무대 표시, 기절 동기화와 실제 스킬 MP/피해를 검사한다. PC·360×640/390×844 휴대폰·820×900 태블릿의 명령 표시와 키보드·터치 조작을 확인하고 PC/모바일 캡처를 직접 검토했다.

전체 수치와 검증 한계는 [VALIDATION.md](VALIDATION.md)를 참고한다. 실제 모바일 기기와 Safari/Firefox는 이번 검증에 포함하지 않았다.

## 글꼴 가독성 보완

제목·대화·명령·상태·전투 결과와 Canvas 필드 이름의 명조 계열 지정을 제거하고 한국어 고딕 계열로 통일했다. macOS는 Apple SD Gothic Neo, Windows는 맑은 고딕을 우선 사용하며 외부 다운로드가 필요 없다. 위 캡처는 글꼴 수정 후 화면이다.
