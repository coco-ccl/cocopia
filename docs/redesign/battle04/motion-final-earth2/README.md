# 최종 대지 2단계 녹화

최종 대지 2단계를 PC 1440×1000과 모바일 360×640에서 각각 실제 클릭·에뮬레이션 터치로 녹화했다. 레벨 5, 전투 준비·ATB는 fixture다. 이전 영상은 `../motion-after/`에 보존했고 비교 페이지는 최종 영상을 가리킨다.

최종 투명도 수정 후 PC는 15프레임, 가장 긴 프레임 간격 168ms, 첫 프레임은 클릭 지시 후 48ms였다. 모바일은 14프레임, 가장 긴 간격 138ms, 첫 프레임은 클릭 지시 후 207ms였다. 최종 투명도 수정 전 표본에서 뿌리가 대상 양옆에 보이는 것을 확인했으나 최종 영상을 직접 시각 확인하지는 못했다. 녹화 프레임이 누락되어 연속 움직임의 부드러움은 확인하지 못했다.

재현: `VFX_QUICK=1 VFX_CASE=earth-2 VFX_OUT=docs/redesign/battle04/motion-final-earth2 node scripts/vfx/record-all-motion.cjs`.
