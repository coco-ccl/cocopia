// Original procedural soundtrack; no external audio assets.
const sound14=(()=>{
 let cfg={music:0.35,sfx:0.55,mute:false};try{Object.assign(cfg,JSON.parse(localStorage.getItem('starlight-audio-v14')||'{}'))}catch{};
 let ac,mg,sg,timer,step=0,next=0,track='',voices=new Set();
 const tracks={school:[.38,[60,64,67,72,69,67,64,62],[48,45,41,43]],class:[.46,[67,72,76,74,72,67,69,64],[48,45,53,43]],forest:[.42,[62,65,69,72,69,65,67,64],[50,46,48,45]],cave:[.55,[57,60,64,63,57,55,60,52],[45,41,43,40]],village:[.32,[60,64,67,69,67,64,62,67],[48,53,45,43]],shoproom:[.4,[64,67,72,76,74,72,67,69],[48,45,53,43]],petroom:[.29,[72,76,79,76,74,77,81,77],[48,53,50,43]],battle:[.19,[57,57,60,64,55,55,59,62],[45,41,48,43]]};
 function tone(note,t,d,amp,type,bus){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(note-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.03);}
 function levels(){if(ac){mg.gain.setTargetAtTime(cfg.mute?0:cfg.music,ac.currentTime,.04);sg.gain.setTargetAtTime(cfg.mute?0:cfg.sfx,ac.currentTime,.03)}}
 function pump(){if(!ac||ac.state!=='running'||document.hidden)return;const wanted=B?'battle':s.zone;if(wanted!==track){track=wanted;step=0;next=ac.currentTime+.05;}const [beat,mel,bass]=tracks[track]||tracks.school;if(next<ac.currentTime)next=ac.currentTime+.03;while(next<ac.currentTime+.13){let i=step%mel.length;tone(mel[i],next,beat*1.65,.12,'sine',mg);tone(mel[i]+12,next,beat*.65,.025,'triangle',mg);if(step%4===0){let b=bass[Math.floor(step/4)%bass.length];tone(b,next,beat*3.7,.11,'triangle',mg);tone(b+7,next+.06,beat*3,.045,'sine',mg);}if(track==='battle'&&step%2===0)tone(36,next,.12,.10,'sine',mg);step++;next+=beat;}}
 function init(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mg=ac.createGain();sg=ac.createGain();mg.connect(ac.destination);sg.connect(ac.destination);levels();timer=setInterval(pump,70);}if(ac.state==='suspended')ac.resume().catch(()=>{});pump()}catch(e){console.warn('Audio unavailable',e)}}
 function effect(k){if(!ac||ac.state!=='running'||cfg.mute)return;const notes={click:[76],door:[60,67,72],attack:[48,40],hit:[43,35],fire:[52,64,76],ice:[79,84,88],earth:[40,47,52],advanced:[60,64,67,72,84],potion:[60,64,72],guard:[48,55,60],win:[60,64,67,72,76],lose:[64,60,55],pet:[72,79,84]}[k]||[72];notes.forEach((n,i)=>tone(n,ac.currentTime+i*.075,.19,k==='click'?.055:.13,['attack','hit','earth'].includes(k)?'triangle':'sine',sg));}
 function set(k,v){cfg[k]=v;levels();try{localStorage.setItem('starlight-audio-v14',JSON.stringify(cfg))}catch{}}
 document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})}});
 return {init,effect,set,cfg};
})();
document.addEventListener('pointerdown',()=>sound14.init(),{capture:true});document.addEventListener('keydown',()=>sound14.init(),{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))sound14.effect('click')},true);
const zone14=setZone;setZone=function(...a){zone14(...a);sound14.effect('door')};
const end14=endBattle;endBattle=function(win){end14(win);sound14.effect(win?'win':'lose')};
const hit14=hitAt;hitAt=function(...a){hit14(...a);sound14.effect('hit')};
const pet14=petAttack;petAttack=function(...a){sound14.effect('pet');return pet14(...a)};
function audioSettings14(){if(B||modal)return;showDialog('설정','사운드와 게임 저장을 관리합니다.',[['저장',()=>{closeDialog();log('저장했습니다.')}],['새 게임',()=>{closeDialog();$('reset').click()}],['닫기',closeDialog]]);const box=document.createElement('div');box.className='audio14';for(const [k,label] of [['music','배경 음악'],['sfx','효과음']]){const row=document.createElement('label');row.textContent=label+' ';const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=Math.round(sound14.cfg[k]*100);const value=document.createElement('span');value.textContent=range.value+'%';range.oninput=()=>{sound14.set(k,+range.value/100);value.textContent=range.value+'%'};range.onchange=()=>sound14.effect('click');row.append(range,value);box.append(row);}const mute=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=sound14.cfg.mute;check.onchange=()=>sound14.set('mute',check.checked);mute.append(check,' 전체 음소거');box.append(mute);$('md').after(box);}
const dialog14=showDialog;showDialog=function(...a){document.querySelectorAll('.audio14').forEach(n=>n.remove());return dialog14(...a)};


