if(!zones[s.zone]||!Number.isFinite(s.px)||!Number.isFinite(s.py)||blocked(s.px,s.py)){s.zone='school';s.px=480;s.py=470;}
updateUI();
hookHudButtons();
$('hudResetBtn').onclick=audioSettings14;
if(!s.started) intro(); else {save(); log(s.quest===7?'에피소드 2를 시작할 수 있습니다.':'저장된 모험을 이어갑니다.');}
requestAnimationFrame(tick);
