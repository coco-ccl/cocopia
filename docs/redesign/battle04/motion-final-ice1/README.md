# 최종 얼음 1단계 녹화

최종 발사 위치 보정 후 PC 1440×1000, 모바일 360×640에서 녹화했다. 레벨 5, 전투 준비·ATB는 fixture이고 PC 클릭·모바일 에뮬레이션 터치로 시전했다. 보정 전과 중간 녹화는 보존했으며 `../motion-after/index.html`에서 비교할 수 있다.

PC는 20프레임, 최대 간격 107ms였고 첫 프레임은 클릭 지시 19ms 전이다. 모바일은 17프레임, 최대 간격 114ms, 첫 프레임은 클릭 지시 후 87ms였다. 최종 녹화를 직접 시각 확인하지 못했고 프레임 누락으로 실제 재생의 부드러움을 증명할 수 없다. 재현: `VFX_QUICK=1 VFX_CASE=ice-1 VFX_OUT=docs/redesign/battle04/motion-final-ice1 node scripts/vfx/record-all-motion.cjs`.
