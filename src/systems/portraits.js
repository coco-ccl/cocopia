const PORTRAITS = {
  player_fire: `./assets/portraits/player_fire.webp`,
  player_ice: `./assets/portraits/player_ice.webp`,
  player_earth: `./assets/portraits/player_earth.webp`,
  principal: `./assets/portraits/principal.webp`,
  teacher: `./assets/portraits/teacher.webp`,
  guardian: `./assets/portraits/guardian.webp`
};

function portraitAsset(kind='player'){
  if(kind==='player'){
    return (s.appearance==='male'?{fire:'./assets/redesign02/fire-male-portrait.png',ice:'./assets/redesign02/ice-male-portrait.png',earth:'./assets/redesign02/earth-male-portrait.png'}:{fire:'./assets/redesign02/fire-female-portrait.png',ice:'./assets/redesign02/ice-female-portrait.png',earth:'./assets/redesign02/earth-female-portrait.png'})[s.element];
  }
  return PORTRAITS[kind] || PORTRAITS.player_fire;
}

function portraitSvg(kind='player'){
  if(kind==='slime'||kind==='golem'||kind==='archiveBoss'||kind==='frostSlime') return `<img src="${monsterArt[kind]}" alt="${kind==='slime'?'이끼 슬라임':kind==='frostSlime'?'서리 슬라임':kind==='archiveBoss'?'달빛 파수꾼':'그림자 골렘'}">`;
  return `<img src="${portraitAsset(kind)}" alt="portrait">`;
}

function battlePortrait(kind, color){
  if(kind==='slime'){
    return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="gs" cx="50%" cy="30%"><stop offset="0" stop-color="#dff3a8"/><stop offset="1" stop-color="#7db85b"/></radialGradient></defs><ellipse cx="90" cy="156" rx="48" ry="10" fill="#1c2d2766"/><path d="M42 118 Q28 82 50 58 Q63 28 90 28 Q121 26 134 58 Q154 83 138 118 Q90 146 42 118Z" fill="url(#gs)" stroke="#44684a" stroke-width="4"/><ellipse cx="71" cy="84" rx="6" ry="9" fill="#394d43"/><ellipse cx="108" cy="84" rx="6" ry="9" fill="#394d43"/><path d="M78 102 Q90 114 102 102" fill="none" stroke="#394d43" stroke-width="4" stroke-linecap="round"/><ellipse cx="63" cy="63" rx="12" ry="6" fill="#f0f7c7" opacity=".8"/></svg>`;
  }
  if(kind==='golem'){
    return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><ellipse cx="90" cy="158" rx="55" ry="12" fill="#1d203566"/><path d="M42 144 L34 106 L58 78 L70 46 L112 46 L124 77 L148 106 L140 144 L111 138 L102 100 L78 100 L69 138Z" fill="#78738a" stroke="#403b50" stroke-width="5"/><path d="M64 42 L72 18 L108 18 L118 42 L108 68 L70 68Z" fill="#9e97aa" stroke="#403b50" stroke-width="4"/><path d="M74 44 L83 48 M97 48 L106 44" stroke="#ff9cad" stroke-width="6" stroke-linecap="round"/><path d="M82 80 L98 96 L82 112 L66 96Z" fill="#c490ea"/></svg>`;
  }
  return wizardSvg(color);
}

function wizardSvg(color){
  return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><ellipse cx="90" cy="158" rx="42" ry="10" fill="#1d203066"/><path d="M78 84 L102 84 L112 146 L96 146 L90 112 L84 146 L68 146Z" fill="#59495c"/><path d="M56 86 Q90 50 124 86 L112 144 L68 144Z" fill="${color}" stroke="#4b3d52" stroke-width="4"/><circle cx="90" cy="60" r="20" fill="#efd1aa" stroke="#4b3d52" stroke-width="3"/><path d="M67 58 Q90 10 113 58" fill="#5d4c3f"/><path d="M62 46 L90 8 L118 46 Z" fill="${color}" stroke="#4b3d52" stroke-width="4"/><path d="M78 60 H84 M96 60 H102" stroke="#4a403b" stroke-width="4" stroke-linecap="round"/><path d="M84 72 Q90 76 96 72" fill="none" stroke="#b86c6c" stroke-width="3"/><path d="M48 96 L70 106 M132 96 L110 106" stroke="#4b3d52" stroke-width="6" stroke-linecap="round"/></svg>`;
}

