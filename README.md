# 별빛 마법학교 / Starlight Academy — V16.3

독립 제작 2D 마법학교 RPG. 원작 아르피아에 대한 오마주이며 원작 코드·음원·이미지는 사용하지 않는 방향이다.

## 실행
Node.js 22+ 및 Python 3 권장. 의존성 설치 없이 `npm run dev` 후 http://localhost:8000 접속. `npm run check`, `npm test`, `npm run build`로 문법, 에셋 검사, 단일 HTML 빌드. `dist/index.html`은 오프라인 배포용.

## Codex 이전
압축 해제 후 이 루트 폴더를 Codex에서 열고 AGENTS.md, GAME_DESIGN.md, ROADMAP.md를 읽도록 요청한다. Git 초기화는 선택: `git init && git add . && git commit -m "Import V16.3"`. 이미지 생성 기능은 사용 중인 환경에 따라 다르며, 불가능하면 에셋 요청 명세를 남긴다.

## 주의
기존 V16.3의 JS 로직을 그대로 유지한 분리본이며 시스템별 모듈화는 아직 하지 않았다. localStorage 키는 유지되지만 file://와 localhost는 저장 공간이 다를 수 있다. 기존 저장 데이터는 자동 이전되지 않는다. 이전 브라우저 콘솔에서 `localStorage.getItem('starlight-demo-v4')`를 복사해 새 사이트의 동일 키에 저장한 후 새로고침할 수 있다. 개인 저장 데이터는 ZIP에 없다.
