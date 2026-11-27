# V17 신규 이미지 제작 기록

제작 도구: 내장 image_gen (CLI/API 우회 없음). 2026-11-27 생성. 원작 IP 이미지는 사용하지 않았다. 기존 이미지는 그대로 보존했다. 생성 후 sips로 실제 사용 크기에 축소했으며 alpha를 보존했다. 메타데이터는 assets/manifest.json에 있다. PNG는 신규 생성본, 기존 WebP는 V16.3 원본이다.

## 적용 경로

- `assets/backgrounds/infirmary.png`: 양호실 전용 배경, 960×580. 기존 교실 배경 재사용을 대체한다.
- `assets/sprites/nurse.png`: 보건 선생님 필드 SD, 최대 230px. 필드에서는 82px 높이로 렌더한다.
- `assets/portraits/nurse.png`: 보건 선생님 전용 대화 초상화, 최대 520px.
- `assets/monsters/frostSlime.png`: 서리 슬라임 전투 이미지, 최대 500px. 마법책의 선택형 연습에서 사용한다.
- `assets/items/wand.png`: 별빛 지팡이 상점/장비 이미지, 최대 128px.

## 최종 생성 프롬프트

### 양호실

Use case: illustration-story. Asset type: background for original Korean 2D fantasy RPG Starlight Academy. Create a warm storybook hand painted magic school infirmary interior, soft detailed anime fantasy illustration, oak floor, arched windows, cream curtains, lavender and gold star motifs, cozy beds and medicine shelves confined to LEFT and RIGHT EDGES. Front facing slightly elevated RPG view; broad EMPTY WALKABLE FLOOR across center lower 65 percent; nurse desk at back center near upper third. No people, no text, no watermark. Landscape 960:580 composition. Match warm wood, golden light, violet textiles, painterly enchanted school aesthetic. Original artwork, no existing franchise characters.

### 보건 선생님 SD

Use case: stylized-concept. Asset type: original fantasy RPG NPC full body chibi FIELD SPRITE, single character on genuine transparent background. Gentle magic school nurse, young adult woman with short wavy chestnut hair, round glasses, cream and sage green healer robe with lavender star embroidery, small pointed witch hat, holds a little glowing medicine bottle. Warm storybook anime fantasy, painterly shaded fabric, tidy silhouette, large head about 40 percent of body height, front facing, entire feet and hat visible, centered with tight but safe transparent margin, readable at 82 pixels tall. No shadow backdrop, no ground, no lettering, no watermark. Original character, no franchise imitation.

### 보건 선생님 초상화

Use case: stylized-concept. Asset type: dialogue PORTRAIT for original storybook anime fantasy magic school RPG. Waist up portrait of gentle magic school nurse, young adult woman with short wavy chestnut bob hair and round gold glasses, cream and sage green healer robes with lavender star embroidery, sage pointed witch hat with cream bow and little gold star pendant, holding small glowing lavender medicine bottle. Friendly calm smile, detailed soft painterly anime fantasy style, warm golden highlights and clean delicate linework. Large face, centered square portrait with safe margins, genuine transparent background. No text, no watermark, original character. This is the adult illustrated portrait counterpart of a cute chibi nurse sprite.

### 서리 슬라임

Use case: stylized-concept. Asset type: original 2D fantasy RPG monster battle illustration, single subject, genuine transparent background. A small friendly yet mischievous FROST SLIME, round pale blue translucent jelly body, two bright deep blue eyes, happy mouth, tiny ice crystals like a crown and snowflake sparkles inside jelly, soft white icy rim, hand painted storybook anime fantasy with fine soft outlines and glossy volume, appealing Korean magic school RPG aesthetic. Centered whole creature, tightly framed with clear alpha edges, visible at 55 pixels tall and 200 pixels in battle. No ground, no backdrop, no lettering, no watermark, no existing franchise creature.

### 별빛 지팡이

Use case: stylized-concept. Asset type: inventory ITEM ICON for original magic school fantasy RPG. One single ornate apprentice magic wand, warm walnut wood shaft diagonally oriented, gold fittings, glowing violet star-shaped crystal at tip, small cream ribbon. Hand painted storybook anime fantasy, warm detailed shading matching an enchanted school, readable silhouette at 48 pixels. Genuine transparent background, centered full object with safe transparent margin. No hand, no character, no ground shadow, no text, no watermark, no franchise designs.
