function bgSky(){
  const g = ctx.createLinearGradient(0,0,0,300);
  g.addColorStop(0, '#b7d6f3');
  g.addColorStop(1, '#eef5ff');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,FIELD_W,300);
}

function drawSchoolBackground(){
  bgSky();
  const g = ctx.createLinearGradient(0,250,0,580);
  g.addColorStop(0, '#9bc282');
  g.addColorStop(1, '#638357');
  ctx.fillStyle = g;
  ctx.fillRect(0,250,FIELD_W,330);

  // main castle illustration
  drawBuilding(60,65,320,150,true);
  drawBuilding(580,65,320,150,true);
  drawTower(408,58,144,170);
  ctx.fillStyle = '#d1bf9a'; ctx.fillRect(390,220,180,360);
  ctx.fillRect(0,205,FIELD_W,48);
  ctx.fillRect(420,205,120,360);
  ctx.fillRect(420,418,540,70);

  // fountain
  ctx.fillStyle='#9b8c70'; ellipse(480,212,60,16);
  ctx.fillStyle='#8ac6da'; ellipse(480,206,46,12);
  ctx.strokeStyle='#daf5ff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(480,204); ctx.lineTo(480,176); ctx.stroke();
  ctx.beginPath(); ctx.arc(480,172,4,0,Math.PI*2); ctx.fillStyle='#effbff'; ctx.fill();

  // flowers
  for(let i=0;i<55;i++){
    const x = (i*117+37)%FIELD_W;
    const y = 286 + (i*71)%250;
    if(x>390 && x<570 && y>230) continue;
    ellipse(x,y,3,2,['#f7d1e7','#eed0a3','#d8ceef'][i%3]);
  }
}

function drawBuilding(x,y,w,h,entrance=false){
  ctx.fillStyle='#d9c6a1'; ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#756684';
  ctx.beginPath(); ctx.moveTo(x-18,y); ctx.lineTo(x+w/2,y-56); ctx.lineTo(x+w+18,y); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8d7a96';
  ctx.beginPath(); ctx.moveTo(x-18,y); ctx.lineTo(x+w/2,y-56); ctx.lineTo(x+w/2,y-8); ctx.lineTo(x+8,y+10); ctx.closePath(); ctx.fill();
  for(let wx=x+24; wx<x+w-10; wx+=58){
    ctx.fillStyle='#f1e6c9'; ctx.fillRect(wx,y+36,26,46);
    ctx.fillStyle='#7394a6'; ctx.fillRect(wx+3,y+39,20,40);
    ctx.fillStyle='#ddcfb1'; ctx.fillRect(wx+12,y+39,2,40);
    ctx.fillRect(wx+3,y+58,20,2);
  }
  if(entrance){
    ctx.fillStyle='#8e6f58'; ctx.fillRect(x+w/2-36,y+h-75,72,75);
    ctx.fillStyle='#694d3d'; ctx.fillRect(x+w/2-30,y+h-69,60,69);
    ctx.fillStyle='#d8b47d'; ctx.beginPath(); ctx.arc(x+w/2+18,y+h-35,3,0,Math.PI*2); ctx.fill();
  }
}
function drawTower(x,y,w,h){
  ctx.fillStyle='#d9c6a1'; ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#695d7e'; ctx.beginPath(); ctx.moveTo(x-10,y); ctx.lineTo(x+w/2,y-68); ctx.lineTo(x+w+10,y); ctx.closePath(); ctx.fill();
  for(let i=0;i<3;i++){
    ctx.fillStyle='#efe2c7'; ctx.fillRect(x+24+i*34,y+55,22,48);
    ctx.fillStyle='#7295a6'; ctx.fillRect(x+27+i*34,y+58,16,42);
  }
}

function drawClassBackground(){
  const g = ctx.createLinearGradient(0,0,0,580); g.addColorStop(0,'#b9afc7'); g.addColorStop(1,'#e8d7b1');
  ctx.fillStyle = g; ctx.fillRect(0,0,FIELD_W,580);
  ctx.fillStyle='#6e627f'; ctx.fillRect(0,0,FIELD_W,72);
  ctx.fillStyle='#415e56'; ctx.fillRect(320,85,320,72);
  outlinedText('✦ 마 법 학 ✦', 480, 132, 28, '#f2e3b8');
  for(let x=0;x<FIELD_W;x+=44){ ctx.fillStyle='#8c786e55'; ctx.fillRect(x,0,1,580); }
  for(let [bx,by,bw,bh] of zones.class.blocks){
    ctx.fillStyle='#78593f'; ctx.fillRect(bx,by,bw,bh);
    ctx.fillStyle='#b88f63'; ctx.fillRect(bx+4,by+4,bw-8,bh-12);
    for(let i=0;i<4;i++){
      ctx.fillStyle=['#8b6272','#b39d6a','#648b84'][i%3]; ctx.fillRect(bx+18+i*32,by+12,18,24);
    }
  }
  // bookshelves
  drawShelf(30,92); drawShelf(828,92); drawShelf(30,278); drawShelf(828,278);
}
function drawShelf(x,y){
  ctx.fillStyle='#725038'; ctx.fillRect(x,y,70,108);
  for(let i=0;i<4;i++) ctx.fillRect(x+6,y+20+i*22,58,3);
  for(let i=0;i<10;i++){
    ctx.fillStyle=['#b87171','#7a95b6','#d3b06f','#7fa07a'][i%4];
    ctx.fillRect(x+10+(i%5)*10, y+2+Math.floor(i/5)*50, 7, 18+((i*7)%8));
  }
}

function drawForestBackground(){
  bgSky();
  const g = ctx.createLinearGradient(0,220,0,580); g.addColorStop(0,'#7eaf77'); g.addColorStop(1,'#53704e');
  ctx.fillStyle = g; ctx.fillRect(0,220,FIELD_W,360);
  for(let i=0;i<7;i++) drawTree(40+i*150,120+(i%2)*10, 1.2);
  for(let i=0;i<7;i++) drawTree(90+i*145,210+(i%3)*10, 1.45);
  ctx.fillStyle='#a29c76'; ctx.fillRect(0,420,FIELD_W,75);
  for(let i=0;i<65;i++){
    const x=(i*113+27)%FIELD_W, y=100+(i*83)%360;
    if(!blocked(x,y) && y<400) ellipse(x,y,3,2,i%2?'#d7d8a2':'#b6c99b');
  }
}

function drawCaveBackground(){
  const g = ctx.createLinearGradient(0,0,0,580); g.addColorStop(0,'#4d5875'); g.addColorStop(1,'#242737');
  ctx.fillStyle = g; ctx.fillRect(0,0,FIELD_W,580);
  for(let i=0;i<18;i++){
    const x=(i*119+40)%FIELD_W, y=36+(i*69)%120;
    ctx.fillStyle='#9cc9de';
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+10,y-34); ctx.lineTo(x+22,y); ctx.fill();
  }
  for(const [bx,by,bw,bh] of zones.cave.blocks){
    ellipse(bx+bw/2, by+bh/2, bw/2, bh/2, '#47495d');
    ellipse(bx+bw/2-10, by+bh/2-12, bw/3, bh/3, '#8a89a0');
  }
  ctx.fillStyle='#59646f'; ctx.fillRect(0,440,FIELD_W,140);
}

function drawTree(x,y,scale=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  ellipse(0, 55, 35, 10, '#21322655');
  ctx.fillStyle='#7c573d'; ctx.fillRect(-8,0,16,55);
  ellipse(0,-18,34,35,'#365d42');
  ellipse(-16,-28,24,26,'#4e7d4f');
  ellipse(14,-36,25,24,'#638f58');
  ctx.restore();
}

function ellipse(x,y,rx,ry,fill){
  ctx.fillStyle=fill||ctx.fillStyle; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
}
function outlinedText(t,x,y,size,color='#fff2d2'){
  ctx.font=`bold ${size}px "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif`; ctx.textAlign='center'; ctx.lineWidth=4; ctx.strokeStyle='#314037'; ctx.strokeText(t,x,y); ctx.fillStyle=color; ctx.fillText(t,x,y);
}

// Field labels remain in logical coordinates; their decoration has no hit area.
function fieldPlaque(text,x,y,size=12){
  ctx.save();
  ctx.font=`bold ${size}px "Apple SD Gothic Neo", "Malgun Gothic", system-ui, sans-serif`;
  const width=Math.min(FIELD_W-8,Math.ceil(ctx.measureText(text).width)+18),height=size+8;
  const left=Math.max(4,Math.min(FIELD_W-width-4,x-width/2));
  ctx.beginPath();ctx.roundRect(left,y-height/2,width,height,5);
  ctx.fillStyle='#fff1d5';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#a7824c';ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#4b3c45';ctx.fillText(text,left+width/2,y,width-10);
  ctx.restore();
}

const sdSprites = Object.fromEntries(Object.entries({"fire": "./assets/sprites/fire.webp", "ice": "./assets/sprites/ice.webp", "earth": "./assets/sprites/earth.webp", "principal": "./assets/sprites/principal.webp", "teacher": "./assets/sprites/teacher.webp", "guardian": "./assets/sprites/guardian.webp"}).map(([k,v])=>{const img=new Image();img.src=v;return [k,img]}));
const pixelStudents=Object.fromEntries(Object.entries({fire:'./assets/sprites/fire-pixel.png',ice:'./assets/sprites/ice-pixel.png',earth:'./assets/sprites/earth-pixel.png'}).map(([key,src])=>{const image=new Image();image.src=src;return [key,image];}));
// Opaque foot baselines measured per frame inside each source cell.
const pixelWalkFeet={fire:[[443,443,443],[412,412,412],[413,413,413]],ice:[[447,447,448],[416,416,416],[418,418,418]],earth:[[444,444,444],[412,412,412],[415,415,415]]};
const pixelWalk=Object.fromEntries(Object.entries({fire:'./assets/sprites/fire-pixel-walk.png',ice:'./assets/sprites/ice-pixel-walk.png',earth:'./assets/sprites/earth-pixel-walk.png'}).map(([key,src])=>{const image=new Image();image.src=src;return [key,image];}));
const maleWalk=Object.fromEntries(Object.entries({fire:'./assets/sprites/student-male-fire-walk.png',ice:'./assets/sprites/student-male-ice-walk.png',earth:'./assets/sprites/student-male-earth-walk.png'}).map(([key,src])=>{const image=new Image();image.src=src;return [key,image];}));
const redesignedWalk=Object.fromEntries(Object.entries({
 'fire:male':'./assets/redesign02/fire-male-walk.png','fire:female':'./assets/redesign02/fire-female-walk.png',
 'ice:male':'./assets/redesign02/ice-male-walk.png','ice:female':'./assets/redesign02/ice-female-walk.png',
 'earth:male':'./assets/redesign02/earth-male-walk.png','earth:female':'./assets/redesign02/earth-female-walk.png'
}).map(([key,src])=>{const image=new Image();image.src=src;return [key,image];}));
const walkAtlases={};
walkAtlases.fire=new Image();walkAtlases.fire.src="./assets/sprites/fire_walk.webp";
walkAtlases.ice=new Image();walkAtlases.ice.src="./assets/sprites/ice_walk.webp";
walkAtlases.earth=new Image();walkAtlases.earth.src="./assets/sprites/earth_walk.webp";

let sdPrevX=null,sdPrevY=null,sdPrevZone=null,sdFacing='down',sdStep=0;
function drawSD(o){
 const player=o.type==='player';
 const img=o.id==='librarian'&&fieldSprites163.librarian.naturalWidth?fieldSprites163.librarian:sdSprites[player?s.element:o.id];
 if(player){
  let dx=0,dy=0;
  if(sdPrevZone===s.zone && sdPrevX!==null){dx=o.x-sdPrevX;dy=o.y-sdPrevY;}
  sdPrevX=o.x;sdPrevY=o.y;sdPrevZone=s.zone;
  const distance=Math.hypot(dx,dy), moving=distance>.05&&distance<35;
  if(moving){
   const ax=Math.abs(dx),ay=Math.abs(dy);
   if(ax>ay*2.414)sdFacing=dx<0?'left':'right';
   else if(ay>ax*2.414)sdFacing=dy<0?'up':'down';
   else sdFacing=(dy<0?'up-':'down-')+(dx<0?'left':'right');
   sdStep+=distance;
  }else sdStep=0;
  const redesigned=redesignedWalk[`${s.element}:${s.appearance}`];
  const sheet=redesigned?.complete&&redesigned.naturalWidth?redesigned:(s.appearance==='male'?maleWalk[s.element]:pixelWalk[s.element]);
  if(sheet?.complete&&sheet.naturalWidth){
   const diagonal=sdFacing.includes('-'),mirror=sdFacing==='right'||sdFacing.endsWith('-right');
   const row=sheet===redesigned?(diagonal?(sdFacing.startsWith('up')?4:3):sdFacing==='up'?2:sdFacing==='down'?0:1):(sdFacing.startsWith('up')?2:sdFacing.startsWith('down')?0:1);
   const col=moving?[1,0,2,0][Math.floor(sdStep/13)%4]:0;
   const sw=sheet.naturalWidth/3,sh=sheet.naturalHeight/(sheet===redesigned?5:3),h=112,w=h*sw/sh;
   ellipse(o.x,o.y+2,20,5,'#23302855');
   ctx.save();ctx.translate(o.x,o.y);if(mirror)ctx.scale(-1,1);
   ctx.imageSmoothingEnabled=false;
   const foot=sheet===redesigned?230:s.appearance==='male'?[[372,374,374],[358,358,358],[360,360,362]][row][col]*sh/(1261/3):pixelWalkFeet[s.element][row][col];
   // The male side row overlaps the top of the back-row hats near its bottom.
   // Crop only that unused transparent tail; keep the source-to-screen scale
   // and foot anchor unchanged, including for the mirrored direction.
   const sourceHeight=sheet!==redesigned&&s.appearance==='male'&&row===1?380*sh/(1261/3):sh;
   ctx.drawImage(sheet,col*sw,row*sh,sw,sourceHeight,-w/2,-h*foot/sh,w,h*sourceHeight/sh);
   ctx.restore();return true;
  }
  const atlas=walkAtlases[s.element];
  if(atlas?.complete&&atlas.naturalWidth){
   const row=sdFacing.startsWith('up')?2:sdFacing.startsWith('down')?0:1;
   const col=moving?[1,0,2,0][Math.floor(sdStep/13)%4]:0;
   const h=88; ellipse(o.x,o.y+2,22,5,'#23302855');
   ctx.save();ctx.translate(o.x,o.y);if(sdFacing==='right'||sdFacing.endsWith('-right'))ctx.scale(-1,1);
   ctx.drawImage(atlas,col*160,row*160,160,160,-h/2,-h,h,h);ctx.restore();return true;
  }
 }
 if(!img||!img.complete||!img.naturalWidth)return false;
 const h=player?78:82,w=h*img.naturalWidth/img.naturalHeight;
 ellipse(o.x,o.y+2,w*.31,5,'#23302855');ctx.drawImage(img,o.x-w/2,o.y-h,w,h);return true;
}
function drawCharacter(x,y,color,icon,isPlayer=false){
  const bob = isPlayer && moveTarget ? Math.sin(walkTick*14)*2 : 0;
  ctx.save(); ctx.translate(x, y+bob);
  ellipse(0,6,18,6,'#23302866');
  ctx.fillStyle='#55495a'; ctx.fillRect(-10,-14,7,17); ctx.fillRect(3,-14,7,17);
  ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(-20,-48); ctx.lineTo(0,-74); ctx.lineTo(18,-48); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16,-39); ctx.lineTo(16,-39); ctx.lineTo(22,-10); ctx.lineTo(-22,-10); ctx.closePath(); ctx.fill();
  ellipse(0,-42,13,13,'#efd3ab');
  ctx.fillStyle='#5e4e41'; ctx.beginPath(); ctx.moveTo(-13,-49); ctx.quadraticCurveTo(0,-67,13,-49); ctx.fill();
  ctx.fillStyle='#433937'; ctx.beginPath(); ctx.arc(-4,-42,2,0,Math.PI*2); ctx.arc(4,-42,2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#b76b70'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-35,4,0,Math.PI); ctx.stroke();
  outlinedText(icon,0,-24,13,'#fff4cf');
  ctx.restore();
}

function drawEnemy(o){
 const img=o.id==='archiveBoss'&&fieldSprites163.archiveBoss.naturalWidth?fieldSprites163.archiveBoss:monsterImages[o.id==='frostSlime'?'frostSlime':o.id==='archiveBoss'?'archiveBoss':o.boss?'golem':'slime'];
 if(img?.complete&&img.naturalWidth){const h=o.id==='archiveBoss'?140:o.boss?112:53,w=h*img.naturalWidth/img.naturalHeight,bob=Math.sin(walkTick*2.8+o.x)*2;ellipse(o.x,o.y,w*.32,6,'#1d2e2855');ctx.drawImage(img,o.x-w/2,o.y-h+bob,w,h);outlinedText(o.name,o.x,o.y+24,13,'#fff0ca');return;}

  ellipse(o.x,o.y,25,8,'#1d2e2860');
  if(o.boss){
    ctx.fillStyle='#4e4861'; ctx.fillRect(o.x-28,o.y-56,56,50);
    ellipse(o.x,o.y-60,22,20,'#655d77');
    ellipse(o.x-9,o.y-62,4,4,'#f1a1b2');
    ellipse(o.x+9,o.y-62,4,4,'#f1a1b2');
    ctx.fillStyle='#d28ef3'; ctx.beginPath(); ctx.moveTo(o.x,o.y-36); ctx.lineTo(o.x+14,o.y-20); ctx.lineTo(o.x,o.y-4); ctx.lineTo(o.x-14,o.y-20); ctx.closePath(); ctx.fill();
  } else {
    ellipse(o.x,o.y-16,24,20,'#95c06b');
    ellipse(o.x-8,o.y-20,3,4,'#384b3a'); ellipse(o.x+8,o.y-20,3,4,'#384b3a');
    ctx.strokeStyle='#384b3a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(o.x,o.y-12,8,0,Math.PI); ctx.stroke();
    ellipse(o.x-10,o.y-27,7,3,'#e2f3bf');
  }
  outlinedText(o.name,o.x,o.y+24,13,'#fff0ca');
}

function drawDoor(o){
  ctx.save();
  ellipse(o.x,o.y,29,14,'#b4905a');
  ellipse(o.x,o.y-1,26,11,'#fff0ce');
  ctx.font='bold 19px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#5a4955';ctx.fillText('➜',o.x,o.y);
  ctx.restore();
  fieldPlaque(o.name,o.x,o.y+31,11);
}

const art = {}; for(const [k,v] of Object.entries({"school": "./assets/backgrounds/school.webp", "class": "./assets/backgrounds/class.webp", "forest": "./assets/backgrounds/forest.webp", "cave": "./assets/backgrounds/cave.webp"})){const img=new Image();img.src=v;art[k]=img;}
function drawScene(){
  if(art[s.zone]?.complete && art[s.zone].naturalWidth) ctx.drawImage(art[s.zone],0,0,FIELD_W,FIELD_H);
  else if(s.zone==='school') drawSchoolBackground();
  else if(s.zone==='class') drawClassBackground();
  else if(s.zone==='forest') drawForestBackground();
  else drawCaveBackground();

  fieldPlaque(zones[s.zone].name, FIELD_W/2, 17, 12);

  const list = [...visibleObjects(), ...petTrail.map((p,i)=>({type:'pet',x:p.x,y:p.y,pet:activePets()[i]})).filter(o=>o.pet), {type:'player', x:s.px, y:s.py, name:s.name}].sort((a,b)=>a.y-b.y);
  for(const o of list){
    if(o.type==='player'){
      if(!drawSD(o)) drawCharacter(o.x,o.y,elements[s.element].color,'★',true);
      fieldPlaque(s.name,o.x,o.y+24,11);
    } else if(o.type==='npc'){
      if(!drawSD(o)) drawCharacter(o.x,o.y,o.color,o.icon,false);
      fieldPlaque(o.name,o.x,o.y+26,11);
      if((o.id==='principal'&&[0,5].includes(s.quest)) || (o.id==='teacher'&&s.quest===1) || (o.id==='guardian'&&s.quest===3)){
        outlinedText('!',o.x,o.y-88,24,'#ffe48e');
      }
    } else if(o.type==='pet') drawFieldPet(o);
    else if(o.type==='door') drawDoor(o);
    else drawEnemy(o);
  }
  if(moveTarget){ ellipse(moveTarget[0], moveTarget[1], 6, 3, '#fff3b1'); }
}

