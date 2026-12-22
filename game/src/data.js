// MANGO DRIFT GRAND PRIX — 8 fruit karts, 6 tracks, 4 items, 7 AI rivals, 3 laps, drift boost (all original).
export const KARTS = [
  { id:'mango', name:'MANGO', driver:'Mia Mango', color:'#ffb300', dark:'#e65100', skin:'#ffe082', speed:8, grip:7, boost:9, blurb:'Drift queen of the orchard' }, // starter kart, strongest drift boost
  { id:'pine', name:'PINEAPPLE', driver:'Paco Pine', color:'#ffd54f', dark:'#2e7d32', skin:'#fff9c4', speed:9, grip:6, boost:7, blurb:'Spiky top speed, loose tail' },
  { id:'melon', name:'WATERMELON', driver:'Wanda Melon', color:'#ef5350', dark:'#1b5e20', skin:'#ffcdd2', speed:7, grip:9, boost:7, blurb:'Heavy, planted, unshakeable' },
  { id:'orange', name:'ORANGE', driver:'Ollie Orange', color:'#fb8c00', dark:'#bf360c', skin:'#ffe0b2', speed:8, grip:8, boost:8, blurb:'The all-round citrus ace' },
  { id:'kiwi', name:'KIWI', driver:'Kiki Kiwi', color:'#9ccc65', dark:'#33691e', skin:'#dcedc8', speed:7, grip:10, boost:8, blurb:'Tiny kart, impossible grip' },
  { id:'berry', name:'STRAWBERRY', driver:'Stella Berry', color:'#e91e63', dark:'#880e4f', skin:'#f8bbd0', speed:9, grip:7, boost:9, blurb:'Sweet launch, wild boost' },
  { id:'banana', name:'BANANA', driver:'Bibo Banana', color:'#ffee58', dark:'#f9a825', skin:'#fffde7', speed:8, grip:6, boost:10, blurb:'Slippery and proud of it' },
  { id:'grape', name:'GRAPE', driver:'Gigi Grape', color:'#ab47bc', dark:'#4a148c', skin:'#e1bee7', speed:10, grip:6, boost:8, blurb:'Bunch of pure velocity' },
];
export const ITEMS = [
  { id:'banana', name:'BANANA PEEL', icon:'🍌', blurb:'Drop a peel — rivals spin once' },
  { id:'chili', name:'CHILI TURBO', icon:'🌶️', blurb:'Instant fire boost' },
  { id:'leaf', name:'LEAF SHIELD', icon:'🍃', blurb:'Blocks one peel or bump' },
  { id:'star', name:'MANGO STAR', icon:'⭐', blurb:'Speed + invincible sparkle' },
];
// Closed-loop centreline control points (world units), scaled per track.
export const TRACKS = [
  { name:'MANGO BAY GP', sub:'Tropical opener', sky:'#7ee8fa', ground:'#43c465', ground2:'#35a855', road:'#5d6d7e', edge:'#ffffff', kerb:'#ff5252', decor:'palm', width:190,
    pts:[[0,-620],[520,-560],[820,-220],[700,180],[880,520],[420,760],[-80,640],[-560,780],[-860,420],[-640,40],[-880,-320],[-460,-600]] },
  { name:'NIGHT MARKET LOOP', sub:'Lanterns & spice stalls', sky:'#2b1055', ground:'#3d2c6e', ground2:'#32245c', road:'#4a4a72', edge:'#ffd54f', kerb:'#ff4081', decor:'lantern', width:180,
    pts:[[0,-660],[600,-480],[520,-60],[860,300],[520,700],[60,520],[-420,760],[-820,380],[-560,-40],[-860,-420],[-420,-640]] },
  { name:'CORAL BEACH SPRINT', sub:'Sand, surf & shortcuts', sky:'#aee9ff', ground:'#ffe0a3', ground2:'#f7cf82', road:'#8d6e63', edge:'#ffffff', kerb:'#00acc1', decor:'shell', width:200,
    pts:[[0,-600],[700,-520],[900,-80],[560,240],[820,640],[240,820],[-360,620],[-820,700],[-920,180],[-600,-240],[-760,-560],[-320,-700]] },
  { name:'ORCHARD HAIRPINS', sub:'Mango grove switchbacks', sky:'#c8f7c5', ground:'#66bb4a', ground2:'#57a83e', road:'#795548', edge:'#fff8e1', kerb:'#ffb300', decor:'tree', width:170,
    pts:[[0,-680],[420,-620],[760,-300],[420,-60],[760,280],[420,620],[40,420],[-300,700],[-760,520],[-460,120],[-800,-220],[-420,-560]] },
  { name:'VOLCANO RIM RUN', sub:'Lava lakes, brave lines', sky:'#ffccbc', ground:'#6d4c41', ground2:'#5d4037', road:'#37474f', edge:'#ffab40', kerb:'#ff5722', decor:'rock', width:185,
    pts:[[0,-640],[560,-600],[860,-260],[620,120],[900,480],[380,800],[-160,600],[-640,800],[-900,360],[-600,-80],[-840,-440],[-380,-660]] },
  { name:'NEON DUSK FINAL', sub:'Sunset grand finale', sky:'#7b1fa2', ground:'#4527a0', ground2:'#3a2088', road:'#263238', edge:'#69f0ae', kerb:'#ffea00', decor:'neon', width:195,
    pts:[[0,-700],[640,-540],[880,-140],[540,200],[860,580],[300,820],[-300,640],[-860,760],[-940,220],[-620,-200],[-800,-600],[-300,-760]] },
];
export const TROPHIES = ['🥭 Mango Cup','🏮 Lantern Cup','🐚 Coral Cup','🌳 Orchard Cup','🌋 Volcano Cup','🌆 Neon Cup'];
