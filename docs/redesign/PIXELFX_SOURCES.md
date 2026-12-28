# pixelfx 불꽃·얼음 원본과 재생성

선택 원본과 게임에 적용한 시트의 재생성 기록이다. 이 기록 자체가 미술 품질 승인이라는 뜻은 아니다.

- 원본: [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx), 커밋 [`5294518ce7c72e48b6100a744596e0acf57f2826`](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826).
- 불꽃·얼음 원본: [fire/flame-pillar](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/fire/flame-pillar.js)와 [ice/ice-spikes](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/ice/ice-spikes.js). 각각 `fire/_lib.js`, `ice/_lib.js`와 `src/core/index.js`에 의존한다.
- 라이선스: MIT. 원본 저작권과 허가 고지는 `vendor/pixelfx/LICENSE`, 제3자 고지는 `vendor/pixelfx/NOTICE.md`에 보존했다. 두 효과와 `core/sim.js`는 Hugo Duprez의 [Sprite Fusion VFX](https://www.spritefusion.com/pixel-art-vfx)를 개작한 사실을 소스에 명시한다. `core/act.js`의 Hollow Crown 고지도 NOTICE에 남겼다. 갤러리의 별도 라이선스 Patch Pixel 글꼴은 가져오지 않았다.

`vendor/pixelfx/`에는 선택한 효과와 그 `_lib.js`, 원본 core 전체, 렌더러가 사용하는 `tools/lib/fxlib.mjs`와 `png.mjs`를 보관한다. 원본 `core/index.js`가 core 모듈을 폭넓게 재수출하므로 core를 함께 유지한다. 위 커밋의 해당 파일과 내용은 동일하며, `vendor/pixelfx/package.json`은 이 프로젝트에서 ES 모듈로 읽기 위해 추가한 파일이다. 전체 저장소, 갤러리, 갤러리 폰트는 포함하지 않았다. 외부 런타임 npm 패키지는 필요하지 않으며, 렌더러는 Node.js 내장 모듈을 사용한다.

## 오프라인 재생성

저장소 루트에서 Node.js 18 이상으로 다음을 실행한다. 네트워크나 별도 pixelfx 설치는 필요하지 않다.

```sh
node scripts/vfx/render-pixelfx.mjs
node scripts/vfx/render-extra.mjs
```

첫 명령은 `assets/effects/pixelfx/`의 `fire-original.png`, `ice-original.png`, `fire-study.png`, `ice-study.png`를 덮어쓴다. 투명 배경, 배우 없이 원본 비교용은 초당 20프레임 한 행, 게임용은 초당 40프레임을 10열 네 행으로 렌더링한다. `original`은 기본 팔레트이고 `study`는 스크립트의 팔레트를 쓴다. 둘 다 전투 비교를 위해 시간을 재매핑하므로 갤러리 원본과 재생 속도나 전체 길이는 다르다. 불꽃 연구안은 원본과 다른 seed를 이용한 불기둥 3개를 크기와 시간차를 달리해 비대칭으로 합성한다. 얼음 연구안은 서로 마주보는 두 파동으로 구성하고 세로를 1.5배로 늘렸으며 성장 시작을 피해 시점인 550ms에 맞췄다. 고해상도 게임 시트에는 확대용 CSS 흐림을 적용하지 않는다. 원본 프레임 크기·pivot은 불꽃 184×256 / `[92, 232]`, 얼음 264×112 / `[24, 96]`이며 게임용 프레임은 528×512다.

두 번째 명령은 대지 `earth-study.png`, 별빛 `advanced-study.png`, 달빛 `lunar-study.png`, 문양 `rune-study.png`, 일반 공격 `attack-study.png`를 덮어쓴다. 같은 크기 528×512 프레임 40개를 10열 네 행으로 사용하며 색상, seed, 크기, 방향 및 시간차를 스크립트에서 조정한다. 대지·별빛·달빛은 각 효과를 대상 양옆에 두 번, 문양은 크기가 다른 내외 배열로 두 번, 공격은 교차하도록 두 번 합성한다. 실제 전장 배치·표시 크기와 재생 시간은 `src/battle.css`를 따른다.

추가 원본은 모두 위 커밋의 다음 파일이다. 경로의 URL은 해당 커밋으로 고정되어 있다.

- 대지: [nature/earth-spike.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/nature/earth-spike.js)와 `nature/_lib.js`.
- 별빛: [arcane/mana-burst.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/arcane/mana-burst.js).
- 달빛: [arcane/magic-circle-cast.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/arcane/magic-circle-cast.js).
- 문양: [arcane/rune-circle.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/arcane/rune-circle.js). arcane 효과에 필요한 `arcane/_lib.js`도 보관한다.
- 일반 공격: [impacts/hit-spark.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/impacts/hit-spark.js).

원본 비교 시트는 20열 한 행, 게임용 시트는 10열 네 행이다. 프레임 메타데이터 JSON은 생성하지 않는다. 원본 효과의 `meta.size`, `meta.origin`과 각 스크립트의 시간 매핑을 유지한다. 원본 소스 자체는 변경하지 않았으며 발전시킨 합성·팔레트·시간 조정은 생성 스크립트와 전장 CSS에 보관한다. 생성된 PNG만으로는 효과를 편집할 수 없다.


## 2026-12-28 실제 고해상도 렌더링

`scripts/vfx/render-hires.mjs`는 원본 효과의 움직임·좌표를 유지하면서 도형, 광원, 입자를 가로·세로 두 배의 픽셀에 직접 래스터화한다. 단순히 기존 PNG를 확대하는 방식이 아니다. 각 게임용 프레임은 264×256에서 528×512로, 40프레임 시트는 5280×2048로 바뀌었다. 프레임 수와 피해 시점은 유지한다. 원본 도트 스타일과 입자 구성은 남으므로 완전히 새로운 수채화 그림이 되지는 않는다.

원본은 그대로 보관했다. 불꽃의 화면 좌표 디스크 반지름만 고해상도 배율에 맞추기 위해 동일 커밋의 `fire/_lib.js`와 `fire/flame-pillar.js`를 `_hires-lib.js`, `_hires-flame-pillar.js`로 별도 복사하고 두 디스크 함수의 반지름과 라이브러리 import를 변경했다. 나머지 효과는 원본 코드와 새 래스터라이저를 직접 사용한다. 두 생성 스크립트를 위 순서대로 실행해 오프라인 재생성하며, manifest의 해시와 크기를 갱신한다. 고해상도 시트는 메모리를 더 사용하므로 실제 휴대기기 성능은 별도 확인이 필요하다.

## 얼음 1단계 동화풍 변형

`vendor/pixelfx/src/fx/ice/_storybook-flurry.js`는 위 고정 커밋의 [ice-crystal.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/ice/ice-crystal.js)의 무대 크기와 피벗 및 [frost-nova.js](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/src/fx/ice/frost-nova.js)의 눈송이 모티브를 참고하여 새로 작성했다. 결정체의 각진 외곽과 면을 빼고 회전하는 여섯 갈래, 부드러운 냉기와 입자로 바꿨다. 원본은 수정하지 않고 MIT 라이선스와 고지를 그대로 보존한다. `node scripts/vfx/render-tiers.mjs ice-1`로 오프라인에서 재생성한다. 대지 2·3단계의 시각 시점 수정과 선택적 재생성은 [SKILL_PROGRESSION](SKILL_PROGRESSION.md)에 기록했다.
