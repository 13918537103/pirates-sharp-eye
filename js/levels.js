// levels.js — level metadata + pirate dialogue (Captain Redbeard, painted mascot)
"use strict";

const LEVEL_META = [
  { title: "The Pirate Deck",    time: 90,  intro: "Ahoy! Welcome aboard the Salty Wench. Someone's been litterin' the deck with future junk. Arrr! Find it all!" },
  { title: "Tropical Beach",     time: 90,  intro: "A nice sandy beach... but these tourists left gear from 300 years ahead. Root it out, matey!" },
  { title: "Smuggler's Cove",    time: 85,  intro: "Shhh! Me secret cove! But some scallywag stashed modern contraband among me gold. Arrr!" },
  { title: "Port Tavern",        time: 85,  intro: "The Groggy Parrot tavern! Fine rum, fine cards... and fine FUTURE GADGETS? Not on me watch!" },
  { title: "The Crow's Nest",    time: 80,  intro: "Best view in the Caribbean! But that nest is full of gizmos that don't belong. Sharp eyes, sailor!" },
  { title: "Treasure Island",    time: 80,  intro: "X marks the spot! But some digger brought modern tools. Find every last one, arrr!" },
  { title: "Naval Battle",       time: 75,  intro: "Cannons roarin'! But someone smuggled future tech into the fight. Spot it before we sink!" },
  { title: "The Ghost Ship",     time: 75,  intro: "Brrr... the Flyin' Dutchman! Even ghosts got modern junk aboard. Spooky AND wrong, arrr!" },
  { title: "Under the Sea",      time: 75,  intro: "Davin' Jones' locker! The sea swallows everything... even things from the future. Fish 'em out!" },
  { title: "Captain's Quarters", time: 70,  intro: "The Captain's own cabin! Charts, rum, gold... and a laptop?! The Captain will NOT be pleased!" },
  { title: "Jungle Ruins",       time: 70,  intro: "Ancient temple, ancient gold... and ancient SMARTPHONES? Someone's been time-travelin', matey!" },
  { title: "Mermaid Lagoon",     time: 70,  intro: "The mermaids sing here! But even they got hooked on modern gadgets. Rescue the lagoon, arrr!" },
  { title: "The Brig",           time: 65,  intro: "The prisoners smuggled contraband into the cells! Future contraband! Search every corner!" },
  { title: "Storm at Sea",       time: 65,  intro: "Hold fast! The storm's bad enough without future junk flyin' about. Grab it quick!" },
  { title: "Port Royal Market",  time: 65,  intro: "Market day in Port Royal! Fresh fish, fresh fruit... and fresh FAST FOOD? Confiscate it!" },
  { title: "The Lighthouse",     time: 60,  intro: "The keeper guides ships by flame, not by LED! Find the modern fixin's, sharp eyes!" },
  { title: "Volcano Isle",       time: 60,  intro: "The mountain's angry! And someone left kitchen appliances on a VOLCANO. Arrr! Madness!" },
  { title: "The Fort",           time: 60,  intro: "The Royal Fort! Cannons and muskets, that's proper soldierin'. These gadgets ain't!" },
  { title: "Shipwreck Graveyard",time: 55,  intro: "Where ships come to die... and where the future comes to litter. Clean it up, matey!" },
  { title: "The Victory Feast",  time: 55,  intro: "We won the war, arrr! But the feast table's full of future food and gadgets. Last hunt, sailor!" },
];

const LINES = {
  good: [
    "Arrr! Sharp eye, matey!",
    "Arrr, that ain't from 1715!",
    "Yo ho ho! Well spotted!",
    "Shiver me timbers, ye got it!",
    "That's the stuff, sailor!",
    "Blimey! Right in the spyglass!",
  ],
  bad: [
    "Avast! That belongs here, ye landlubber!",
    "Belay that! That's proper pirate gear!",
    "Easy there! Ye'll scare the kraken!",
    "Nay! That's older than me granddad!",
  ],
  win: [
    "All junk found! Ye be the sharpest eye on the seven seas!",
    "Yo ho ho! The Golden Age is safe again! Grog for everyone!",
  ],
  loseTime: [
    "Time's up! The tide waits for no sailor. Try again, arrr!",
    "Blast! Too slow! Even a barnacle moves faster!",
  ],
  loseLives: [
    "Three strikes! Ye click like a drunk monkey. Steady yer hand!",
    "Blast ye! That's enough wrong clicks to sink a galleon!",
  ],
  hint: "Let me lend ye me spyglass, matey...",
  tick: "Hurry! The tide's turnin'!",
  idle: [
    "Take yer time... but not TOO much time, matey.",
    "Me spyglass says there's more hidin' in plain sight.",
    "A sharp pirate checks every barrel and every plank.",
    "The future don't belong in the Golden Age. Find it!",
    "Psst... check the corners, matey. Junk loves corners.",
  ],
  tutorial: "Click the things that DON'T belong in the Golden Age of Piracy! Modern gadgets = points. Wrong clicks cost a heart. Find them all before time runs out!",
};

// build LEVELS: merge scene + meta
const LEVELS = SCENES.map((sc, i) => ({
  id: i + 1,
  title: LEVEL_META[i].title,
  time: LEVEL_META[i].time,
  intro: LEVEL_META[i].intro,
  scene: sc,
  spots: sc.spots.map(sp => ({
    name: ITEMS[sp.item].name,
    x: (sp.x / W) * 100,
    y: (sp.y / H) * 100,
    r: (sp.r / W) * 100 * 1.6, // radius in % width, generous
    px: sp.x, py: sp.y, pr: sp.r,
  })),
}));