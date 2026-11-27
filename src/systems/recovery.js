// V16.3 recovery system
zones.school.objects.push(door('infirmary','학교 양호실',650,420,'infirmary',[480,490]));
zones.infirmary={name:'학교 양호실',ground:'#d9c6ae',blocks:[[0,0,960,250],[0,250,240,330],[740,250,220,330]],objects:[{id:'nurse',type:'npc',name:'보건 선생님',x:480,y:315,color:'#a8c9aa',icon:'✚'},door('school','학교 정원',480,535,'school',[650,445])]};
art.infirmary=art.class; sdSprites.nurse=sdSprites.teacher; PORTRAITS.nurse=PORTRAITS.teacher;
const interact162=interactObject;interactObject=function(o){if(o?.id==='nurse'){showDialog('보건 선생님','모험하느라 고생했어요. 이곳에서는 체력과 마나를 무료로 회복할 수 있답니다.\n현재 HP '+s.hp+'/100 · MP '+s.mp+'/50',[['무료 전체 회복',()=>{s.hp=100;s.mp=50;closeDialog();log('체력과 마나가 모두 회복되었습니다.');}],['닫기',closeDialog]],'nurse');return;}return interact162(o);};
const safe162=new Set(['school','class','village','shoproom','petroom','library','infirmary']);
let recoveryElapsed162=0, recoveryZone162='';
function recoveryTick162(dt){if(B||modal||!s.started||!safe162.has(s.zone)||document.hidden){recoveryElapsed162=0;return;}if(recoveryZone162!==s.zone){recoveryZone162=s.zone;recoveryElapsed162=0;}recoveryElapsed162+=dt;if(recoveryElapsed162<5)return;recoveryElapsed162=0;if(s.hp>=100&&s.mp>=50)return;s.hp=Math.min(100,s.hp+3);s.mp=Math.min(50,s.mp+2);updateUI();save();}

