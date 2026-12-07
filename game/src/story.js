// The Glasshouse at Dusk — every word of the story lives here: the items, the hotspots,
// and the lines each character speaks. world.js decides WHICH lines play from the state;
// this file only holds the text, so the story can be re-read and retuned on its own.

export const ITEMS = {
  letter: { name: 'Folded Letter', blurb: 'From the gardener before me: "Water it with rain, at dusk. Mind the cat."' },
  sardines: { name: 'Tin of Sardines', blurb: 'Still sealed. Smells like the sea and bad decisions.' },
  key: { name: 'Brass Key', blurb: 'Warm from being sat on. Fits the shed door.' },
  canEmpty: { name: 'Watering Can', blurb: 'Copper, dented, and completely dry.' },
  canFull: { name: 'Can of Rainwater', blurb: 'Full of last night\'s rain. The Moonbloom\'s favourite.' },
};

/** The six things in the glasshouse Pippa can walk to and use. x/y/w/h are stage pixels. */
export const HOTSPOTS = [
  { id: 'barrel', name: 'Rain Barrel', x: 96, y: 420, w: 138, h: 142, standX: 258, labelDy: -118 },
  { id: 'sundial', name: 'Stone Sundial', x: 292, y: 462, w: 118, h: 100, standX: 352, labelDy: -108 },
  { id: 'bramble', name: 'Bramble the Cat', x: 428, y: 452, w: 128, h: 96, standX: 528 },
  { id: 'orchid', name: 'Moonbloom Orchid', x: 576, y: 318, w: 158, h: 196, standX: 588 },
  { id: 'bench', name: 'Potting Bench', x: 838, y: 392, w: 238, h: 140, standX: 946 },
  { id: 'shed', name: 'Shed Door', x: 1136, y: 318, w: 126, h: 232, standX: 1092 },
];

export const INTRO_LINES = [
  { who: 'Pippa', text: 'One hour of dusk left. If the Moonbloom doesn\'t drink tonight, it sleeps for another year.' },
  { who: 'Pippa', text: 'The watering can is in the shed, the shed key is missing, and Bramble is sitting exactly where I left it. Of course he is.' },
];

/** Narration and Pippa's lines for looking at or using each hotspot, by state key. */
export const LOOK_LINES = {
  barrel_empty: [{ who: '', text: 'The rain barrel. Last night\'s rain, saved for thirsty plants. It needs a can to carry it.' }],
  barrel_nocan: [{ who: 'Pippa', text: 'I can\'t carry rain in my hands. Well. I could try, but the orchid would write a complaint.' }],
  sundial: [
    { who: '', text: 'The sundial\'s shadow has nearly run out. Carved around the rim: "WHAT THE CAT GUARDS, THE CAT TRADES — IN FISH."' },
    { who: 'Pippa', text: 'Helpful. The gardener before me knew Bramble well.' },
  ],
  orchid_thirsty: [{ who: '', text: 'The Moonbloom\'s bud is shut tight, trembling a little. It opens only for rainwater, and only at dusk.' }],
  orchid_nocan: [{ who: 'Pippa', text: 'It wants rainwater from the barrel. The can is in the shed. The key is under a cat. In that order, problem.' }],
  bench_first: [
    { who: '', text: 'The potting bench: seed trays, twine, a chipped mug — and a tin of sardines left over from someone\'s lunch.' },
    { who: 'Pippa', text: 'Sardines. Bramble\'s one weakness. Don\'t tell him I know.' },
  ],
  bench_again: [{ who: '', text: 'Pots, twine and good intentions. Nothing else worth taking.' }],
  shed_locked: [
    { who: '', text: 'The shed door is locked with a heavy brass padlock.' },
    { who: 'Pippa', text: 'The watering can is in there. I can hear it being dry at me.' },
  ],
  shed_wrong: [{ who: 'Pippa', text: 'That doesn\'t open a padlock. The brass key would. The warm, sat-on brass key.' }],
  generic_use: [{ who: 'Pippa', text: 'That doesn\'t help here.' }],
  can_taken: [
    { who: '', text: 'Inside the shed: tools, twine, and the copper watering can, right where it belongs.' },
    { who: 'Pippa', text: 'Got it. Now — rain barrel, then the Moonbloom, before the light goes.' },
  ],
  can_filled: [{ who: '', text: 'The can fills with cool rainwater. It sloshes, pleased with itself.' }],
  barrel_full: [{ who: 'Pippa', text: 'The can is already full. The orchid is the thirsty one, not me.' }],
  shed_open: [{ who: '', text: 'The shed door stands open: twine, pots, and the smell of rain on warm wood.' }],
  orchid_done: [{ who: '', text: 'The Moonbloom is open, drinking starlight. Your work here is done, keeper.' }],
  orchid_empty_can: [{ who: 'Pippa', text: 'An empty can waters nothing. The rain barrel, first.' }],
  letter_orchid: [{ who: 'Pippa', text: 'The letter says the Moonbloom keeps its side of every bargain. Rain, at dusk. I\'m trying.' }],
  letter_cat: [{ who: 'Bramble', text: 'I knew her handwriting. She paid in sardines too. Good stock, your predecessor.' }],
  bloom: [
    { who: '', text: 'Pippa pours the rainwater slowly. The bud shivers... and opens.' },
    { who: 'Pippa', text: 'Oh. Oh, look at you. A whole year, and you were worth every minute.' },
    { who: 'Bramble', text: 'Mrrow. (You are welcome.)' },
  ],
};

/** Bramble's conversation. He remembers: whether Pippa asked about the key, fed him, or petted him. */
export const BRAMBLE_GREETINGS = {
  first: [
    { who: 'Bramble', text: 'Mrrp. You walk like someone missing a key, keeper.' },
    { who: 'Pippa', text: 'You\'re sitting on it, aren\'t you.' },
    { who: 'Bramble', text: 'I am sitting on many things. Warmth. Dignity. Perhaps a key.' },
  ],
  asked: [{ who: 'Bramble', text: 'Still no fish, still no key. The sundial explained my rates, I believe.' }],
  fed: [{ who: 'Bramble', text: 'Pippa. Friend. Bringer of sardines. Sit a moment — no? The flower, yes, yes. Hurry, then.' }],
  plain: [{ who: 'Bramble', text: 'Mrrp.' }],
};

export const BRAMBLE_LINES = {
  askKey: [
    { who: 'Pippa', text: 'Bramble. The shed key. The Moonbloom opens tonight or not at all.' },
    { who: 'Bramble', text: 'And I open for sardines, or not at all. We are both rare flowers, you and I.' },
  ],
  giveKey: [
    { who: 'Bramble', text: '...You remembered the good tin. Very well. One key, slightly warm. Spend it on flowers.' },
    { who: '', text: 'Bramble stands, stretches, and reveals the brass key. He pretends it was never about the fish.' },
  ],
  noFish: [{ who: 'Pippa', text: 'I need to find him a fish first. The potting bench usually hides someone\'s lunch.' }],
  pet: [
    { who: '', text: 'Pippa scratches the exact spot behind Bramble\'s ear. The whole glasshouse hears the purring.' },
    { who: 'Bramble', text: 'That spot is not a key either. But... noted, keeper. Noted kindly.' },
  ],
  petAgain: [{ who: 'Bramble', text: 'Yes, yes. I am magnificent. The flower, keeper. The flower is waiting.' }],
  hintAfterKey: [{ who: 'Bramble', text: 'Can in the shed. Rain in the barrel. Flower in the middle. Even a kitten could sequence it.' }],
};

/** The labels on Bramble's dialogue choices, as the state allows them. */
export const BRAMBLE_CHOICES = {
  ask: 'Ask about the shed key',
  offer: 'Offer the tin of sardines',
  pet: 'Scratch behind his ear',
  leave: 'Leave him to his sunbeam',
};

export const END_LINES = [
  { who: '', text: 'The Moonbloom opens to the first stars, and the glasshouse fills with drifting gold spores.' },
  { who: 'Pippa', text: 'Same time next year, then. I\'ll bring the can. Bramble will bring the key. It\'s tradition now.' },
];

export const TITLE_TAGLINE = 'A one-hour dusk, a thirsty Moonbloom, and a cat sitting on the key.';
