// Episode 02: data and state transitions.
missions.push('도서관의 사서 세라에게 말을 걸어 사건을 조사하세요.','도서관에 흩어진 세 가지 단서를 조사하세요.','봉인의 문에서 단서의 순서를 맞히세요.','비밀 서고의 달빛 파수꾼을 물리치세요.','사서 세라에게 마법서를 돌려주세요.','에피소드 2 완료! 달빛 심판을 배웠습니다.');
const clues15=[['clueStar','별의 기록',260,350,'첫 번째는 밤하늘을 밝히는 별.'],['clueMoon','달의 기록',700,350,'두 번째는 별을 따라 뜨는 달.'],['clueSun','태양의 기록',480,450,'마지막은 어둠을 물리치는 태양.']];
zones.school.objects.push(door('library','마법 도서관',105,420,'library',[480,510]));
zones.library={name:'마법 도서관',ground:'#ad947b',blocks:[[0,0,960,200],[0,200,120,380],[840,200,120,380]],objects:[{id:'librarian',type:'npc',name:'사서 세라',x:480,y:245,color:'#8b77a9',icon:'☾'},...clues15.map(([id,name,x,y])=>({id,name,x,y,type:'npc',color:'#c4a05c',icon:'✦'})),{id:'seal',type:'npc',name:'봉인의 문',x:760,y:230,color:'#8273bc',icon:'☾'},door('school','학교 정원',480,540,'school',[105,380]),door('archive','비밀 서고',760,465,'archive',[480,510])]};
zones.archive={name:'비밀 서고',ground:'#484359',blocks:[[0,0,960,180],[0,180,140,400],[820,180,140,400]],objects:[{id:'archiveBoss',type:'enemy',name:'달빛 파수꾼',x:480,y:245,boss:true},door('library','도서관',480,540,'library',[760,420])]};
const episodeArt16={"library": "./assets/backgrounds/library.webp", "archive": "./assets/backgrounds/archive.webp", "librarian": "./assets/legacy/librarian.webp", "archiveBoss": "./assets/legacy/archiveBoss.webp"};
for(const k of ["library","archive"]){art[k]=new Image();art[k].src=episodeArt16[k];}
sdSprites.librarian=new Image();sdSprites.librarian.src=episodeArt16.librarian; PORTRAITS.librarian=episodeArt16.librarian;
monsterArt.archiveBoss=episodeArt16.archiveBoss; monsterImages.archiveBoss=new Image();monsterImages.archiveBoss.src=monsterArt.archiveBoss;

// V16.1 asset fix: replace Librarian Sera and Moonlight Guardian with cleaner transparent assets
const episodeAssetFix16 = { librarian: `./assets/portraits/librarian.webp`, archiveBoss: `./assets/monsters/archiveBoss.webp` };
episodeArt16.librarian = episodeAssetFix16.librarian;
episodeArt16.archiveBoss = episodeAssetFix16.archiveBoss;
sdSprites.librarian = new Image();
sdSprites.librarian.src = episodeArt16.librarian;
PORTRAITS.librarian = episodeArt16.librarian;
monsterArt.archiveBoss = episodeArt16.archiveBoss;
monsterImages.archiveBoss = new Image();
monsterImages.archiveBoss.src = monsterArt.archiveBoss;

const visible15=visibleObjects;visibleObjects=function(){return visible15().filter(o=>!(o.id==='archiveBoss'&&s.quest>=12)&&!(o.id.startsWith('clue')&&s.quest!==9)&&!(o.id==='seal'&&s.quest!==10));};
const unlocked15=unlocked13;unlocked13=function(z){if(z==='library')return s.quest>=8;if(z==='archive')return s.quest>=11;return unlocked15(z);};
const door15=handleDoor;handleDoor=function(o){if(!unlocked13(o.to)){log('먼저 현재 미션을 완료하세요.');return;}return door15(o);};
const interact15=interactObject;interactObject=function(o){if(!o)return;
 if(o.id==='principal'&&s.quest===7){showDialog('교장 루멘','도서관의 마법서가 사라졌단다. 사서 세라를 찾아가 사건을 조사해 주겠니?',[['새 임무 수락',()=>{s.quest=8;closeDialog();}],['나중에',closeDialog]],'principal');return;}
 if(o.id==='librarian'){if(s.quest===8){showDialog('사서 세라','책장 사이에 남은 별, 달, 태양의 기록을 찾아주세요. 세 기록은 봉인을 여는 열쇠랍니다.',[['조사 시작',()=>{s.quest=9;s.clues15=[];closeDialog();}]],'librarian');}else if(s.quest===12){showDialog('사서 세라','마법서를 되찾았군요! 감사의 뜻으로 달빛 심판을 가르쳐 드릴게요.',[['마법 배우고 완료',()=>{if(!s.spells.includes('lunar'))s.spells.push('lunar');s.quest=13;s.pin+=70;s.good+=30;closeDialog();}]],'librarian');}else showDialog('사서 세라',s.quest===13?'덕분에 도서관이 평화를 되찾았어요.':'기록을 조사하고 봉인을 풀어주세요.',[['닫기',closeDialog]],'librarian');return;}
 const clue=clues15.find(c=>c[0]===o.id);if(clue&&s.quest===9){showDialog(clue[1],clue[4],[['기록하기',()=>{s.clues15=Array.from(new Set([...(s.clues15||[]),o.id]));if(s.clues15.length===3)s.quest=10;closeDialog();}]]);return;}
 if(o.id==='seal'&&s.quest===10){showDialog('봉인의 문','세 기록이 가리키는 올바른 순서를 선택하세요.',[['달 → 별 → 태양',()=>{closeDialog();log('봉인이 풀리지 않았습니다.');}],['별 → 달 → 태양',()=>{s.quest=11;closeDialog();log('비밀 서고의 봉인이 풀렸습니다!');}],['태양 → 달 → 별',()=>{closeDialog();log('봉인이 풀리지 않았습니다.');}]]);return;}
 return interact15(o);};
const guide15=guideTarget;guideTarget=function(){if(B||modal)return;if(s.quest<7)return guide15();if(s.quest===13)return;const dest={7:'school',8:'library',9:'library',10:'library',11:'archive',12:'library'}[s.quest];if(s.zone!==dest)return guideTo13(dest);const id={7:'principal',8:'librarian',9:clues15.find(c=>!(s.clues15||[]).includes(c[0]))?.[0],10:'seal',11:'archiveBoss',12:'librarian'}[s.quest];const o=visibleObjects().find(o=>o.id===id);if(o)clickMove(o.x,o.y,o);};$('guide').onclick=guideTarget;
const ui15=updateUI;updateUI=function(){ui15();if(s.quest===9)$('hudQuestProgress').textContent='단서 '+(s.clues15||[]).length+'/3';const el=document.querySelector('header small');if(el)el.textContent=s.quest>=7?'EPISODE 02 · 사라진 마법서의 비밀 · V18.1':'EPISODE 01 · 신입 마법사의 입학 시험 · V18.1';};

