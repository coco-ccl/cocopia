// V16.3 field-only sprites; portraits and battle art retain their original assets.
const fieldSprites163={librarian:new Image(),archiveBoss:new Image()};
fieldSprites163.librarian.src="./assets/sprites/librarian.png";
fieldSprites163.archiveBoss.src="./assets/sprites/archiveBoss.png";


// V17 generated assets, kept separate for each display purpose.
art.infirmary=new Image(); art.infirmary.src='./assets/backgrounds/infirmary.png';
sdSprites.nurse=new Image(); sdSprites.nurse.src='./assets/sprites/nurse.png';
PORTRAITS.nurse='./assets/portraits/nurse.png';
monsterArt.frostSlime='./assets/monsters/frostSlime.png';
monsterImages.frostSlime=new Image(); monsterImages.frostSlime.src=monsterArt.frostSlime;
const itemArt={wand:'./assets/items/wand.png'};

const petArt={frostSlime:'./assets/pets/frostSlime.png',frostSlimeEvolved:'./assets/pets/frostSlime-evolved.png',slimeEvolved:'./assets/pets/slime-evolved.png',golemEvolved:'./assets/pets/golem-evolved.png'};
const petImages={};

for(const [id,path]of Object.entries(petArt)){petImages[id]=new Image();petImages[id].src=path;}

const combatArtwork={class:'./assets/backgrounds/class.webp',forest:'./assets/backgrounds/forest-battle.png',cave:'./assets/backgrounds/cave.webp',archive:'./assets/backgrounds/archive.webp'};

const commandArtwork={book:'./assets/ui/command-grimoire.png'};
