// Portrait view crops the existing logical canvas; movement and hit tests stay in world coordinates.
const portraitCamera = window.matchMedia('(max-width: 760px) and (orientation: portrait)');
const fieldViewport = $('fieldViewport');
function updateFieldCamera(){
  if(!portraitCamera.matches) return;
  const viewW=fieldViewport.clientWidth, viewH=fieldViewport.clientHeight;
  const fieldW=canvas.offsetWidth, fieldH=canvas.offsetHeight;
  if(!viewW || !viewH || !fieldW || !fieldH) return;
  const x=Math.min(0,Math.max(viewW-fieldW,viewW/2-s.px/FIELD_W*fieldW));
  const y=Math.min(0,Math.max(viewH-fieldH,viewH/2-s.py/FIELD_H*fieldH));
  canvas.style.setProperty('--camera-x',`${x}px`);
  canvas.style.setProperty('--camera-y',`${y}px`);
}

function tick(now){
  const dt = Math.max(0, Math.min(0.05, (now-last)/1000));
  last = now;
  walkTick += dt;
  recoveryTick162(dt);

  if(B && !B.resolving){
    advanceBattle(dt);
  } else if(!B && !modal && s.started){
    const dx = (keys.has('arrowright')||keys.has('d')?1:0) - (keys.has('arrowleft')||keys.has('a')?1:0);
    const dy = (keys.has('arrowdown')||keys.has('s')?1:0) - (keys.has('arrowup')||keys.has('w')?1:0);

    if(dx || dy){
      moveTarget = null; moveQueue = []; pending = null;
      const l = Math.hypot(dx,dy);
      const nx = s.px + (dx/l)*190*dt;
      const ny = s.py + (dy/l)*190*dt;
      if(!blocked(nx,s.py)) s.px = nx;
      if(!blocked(s.px,ny)) s.py = ny;
    } else if(moveTarget){
      const vx = moveTarget[0]-s.px;
      const vy = moveTarget[1]-s.py;
      const d = Math.hypot(vx,vy);
      const step = 200*dt;
      if(d <= step){
        [s.px, s.py] = moveTarget;
        moveTarget = moveQueue.shift() || null;
        if(!moveTarget && pending){
          const obj = pending; pending = null;
          if(Math.hypot(obj.x-s.px, obj.y-s.py) < 72) interactObject(obj);
        }
      } else {
        const nx = s.px + (vx/d)*step;
        const ny = s.py + (vy/d)*step;
        if(!blocked(nx,s.py)) s.px = nx;
        if(!blocked(s.px,ny)) s.py = ny;
      }
    }
  }

  updatePetTrail(dt);
  updateFieldCamera();
  drawScene();
  requestAnimationFrame(tick);
}

