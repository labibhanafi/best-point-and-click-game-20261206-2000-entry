// The Glasshouse at Dusk — layout, palette and type for the whole game, in one place.
// The canvas is a fixed 1280x800 stage; main.js scales it to the window, so every number
// below is in stage pixels and the screenshots are exactly this frame.

export const VIEW = { width: 1280, height: 800 };

/** Vertical bands of the stage: painted scene, dialogue bar, inventory strip. */
export const BAND = {
  sceneTop: 0,
  sceneBottom: 624,
  floorY: 548, // the line Pippa's feet walk along
  dialogueTop: 624,
  dialogueBottom: 716,
  inventoryTop: 716,
  inventoryBottom: 800,
};

/** Pippa walks only inside this stretch of the floor. */
export const WALK = { minX: 70, maxX: 1210, speed: 340 };

export const PALETTE = {
  // dusk sky through the glass
  skyHigh: '#f7b267',
  skyMid: '#e76f51',
  skyLow: '#7a4a6e',
  moon: '#f6ead2',
  // glasshouse iron and glass
  iron: '#22382f',
  ironLight: '#33503f',
  glassTint: 'rgba(190, 226, 205, 0.16)',
  // floor
  tileA: '#b5654a',
  tileB: '#a5573f',
  tileLine: '#7e3f2d',
  // plants
  leafDeep: '#1e4633',
  leaf: '#2e6b45',
  leafLight: '#57a773',
  bloomClosed: '#8e6bbf',
  bloomOpen: '#f4e3ff',
  bloomGlow: '#ffd98e',
  // Pippa (silhouette first: dark plum coat, coral scarf, straw hat)
  coat: '#3d2c4e',
  coatLight: '#57406e',
  scarf: '#ff7f51',
  hat: '#e9c46a',
  skin: '#f2c29b',
  hair: '#5b3a29',
  // Bramble the cat
  cat: '#4a4a55',
  catLight: '#6b6b7a',
  catEye: '#ffd166',
  // furniture
  wood: '#7a4a2b',
  woodDark: '#5d3720',
  brass: '#d9a441',
  stone: '#8d99ae',
  stoneDark: '#6c7a8d',
  // interface
  barFace: '#1d2b26',
  barEdge: '#0f1713',
  paper: '#fdf6e3',
  ink: '#20302a',
  accent: '#ffb703',
  goodGreen: '#8ac926',
};

/** Font stacks: system faces only, so the game loads nothing over the network. */
export const FONT = {
  dialogue: '30px Georgia, "Times New Roman", serif',
  speaker: 'bold 23px Georgia, "Times New Roman", serif',
  choice: '24px Georgia, "Times New Roman", serif',
  itemName: '19px Verdana, Geneva, sans-serif',
  hotspot: 'bold 21px Verdana, Geneva, sans-serif',
  title: 'bold 74px Georgia, "Times New Roman", serif',
  subtitle: '26px Georgia, "Times New Roman", serif',
  hint: '20px Verdana, Geneva, sans-serif',
};
