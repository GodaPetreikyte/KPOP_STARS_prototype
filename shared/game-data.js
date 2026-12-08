// game-data.js — KPOP STARS content tables. One global: GAME_DATA.
// Board: https://claude.ai/artifact/98WbvDLnfUup78CBGjMfZu
// Every name below is a placeholder. Every number is a tuning guess unless a comment says otherwise.
// Classic script on purpose: file:// pages cannot fetch JSON, so the data ships as a script.
//
// Art: the trio, their outfits and the extra clothes come from the Spine rig assets/spine/kpop_char
// (skins luna/*, mina/*, sora/*, dressup/*, hair template). A clothing item's `rig` says which skin
// supplies its attachments and, optionally, which atlas regions replace the template's (`swap`).

const GAME_DATA = {
  version: 3,

  // The trio. name / skins: from the rig's character skins (luna, mina, sora). Role mapping is a guess from their colours.
  // center: the clip she plays in her Center Moment (combo event, faces the camera).
  // miniGame: her hub training game; skill: her passive show skill, powered by her training level
  // (numbers in economy.skills). spot: the hub spot where she trains.
  girls: [
    { id: 'singer', role: 'Singer', name: 'Mina', color: '#ff8fc7', eyes: 'mina/eyes', center: '01 old/poses/finger heart', miniGame: 'sing', spot: 'mic',
      skill: { id: 'golden', name: 'Golden Voice', icon: '🎶', say: 'Golden Voice! More points!' },
      start: { hair: 'hair_mina', top: 'top_mina', bottom: 'bottom_mina_skirt', shoes: 'shoes_mina', accessory: 'acc_mina' } },
    { id: 'dancer', role: 'Dancer', name: 'Sora', color: '#8fb8ff', eyes: 'sora/eyes', center: '01 old/poses/peace sign', miniGame: 'moves', spot: 'mirror',
      skill: { id: 'perfect', name: 'Perfect Step', icon: '💫', say: 'Perfect Step! Everything is perfect!' },
      start: { hair: 'hair_sora', top: 'top_sora', bottom: 'bottom_sora_shorts', shoes: 'shoes_sora', accessory: 'acc_sora' } },
    { id: 'rapper', role: 'Rapper', name: 'Luna', color: '#b98fff', eyes: 'luna/eyes', center: '01 old/poses/hip point', miniGame: 'beatbox', spot: 'beat',
      skill: { id: 'guard', name: 'Rhyme Save', icon: '🛡️', say: 'Rhyme Save! Your combo is safe!' },
      start: { hair: 'hair_luna', top: 'top_luna', bottom: 'bottom_luna_cargo', shoes: 'shoes_luna', accessory: 'acc_luna' } },
  ],

  // Rig clips by mood. Names must match the rig exactly (case-sensitive).
  anims: {
    idle:    ['idles/idle calm', 'idles/idle happy', 'idles/idle look around'],
    dance:   ['kpop dance moves loop/01 pose 1 dance', 'kpop dance moves loop/02 pose 2 dance',
              'kpop dance moves loop/03 pose 3 dance', 'kpop dance moves loop/04 pose 4 dance',
              'kpop dance moves loop/01 pose 3 dance', 'kpop dance moves loop/02 pose 4 dance'],
    sing:    ['01 old/moonlet singing/singing 01', '01 old/moonlet singing/singing 02', '01 old/moonlet singing/singing 04'],
    cheer:   ['01 old/moonlet idles/giggle (social 02)', 'kpop pose one shots/01 pose 1', 'kpop pose one shots/02 pose 3'],
    pose:    ['kpop pose idles/01 pose 1 loop', 'kpop pose idles/02 pose 2 loop', 'kpop pose idles/03 pose 3 loop', 'kpop pose idles/04 pose 4 loop'],
    shy:     ['01 old/moonlet idles/shy (social 09)'],
    // Hub and close-up clips. Stand-ins until the rig has walk / sit / draw / high-five clips (see README asset list).
    heart:   '01 old/poses/finger heart',
    peace:   '01 old/poses/peace sign',
    vcheer:  '01 old/poses/double V cheer',
    poses:   ['01 old/poses/hip point', '01 old/poses/double V cheer', '01 old/poses/hands behind head wink'],
    calm:    '01 old/moonlet idles/calm breathing (solo 00)',
    giggle:  '01 old/moonlet idles/giggle (social 02)',
    think:   '01 old/moonlet idles/hand behind head (social 03)',
    stretch: '01 old/moonlet idles/yawn stretch (solo 01)',
    rap:     '01 old/kpop moves/01 shoulder bounce point',
    moves:   ['kpop dance moves one shots/01 pose 1 dance', 'kpop dance moves one shots/02 pose 2 dance',
              'kpop dance moves one shots/03 pose 3 dance', 'kpop dance moves one shots/04 pose 4 dance'],   // Copy the Move
    blink:   'examples/blink',
  },

  // Songs from the KPD soundtrack (assets/audio). bpm and offset are measured by tools/analyze_beats.py
  // (see shared/song-beats.js); lengthSec is how much of the song a show plays (a tuning guess).
  songs: [
    { id: 'song_shine',   title: 'Three Hearts One Beat', audio: 'assets/audio/song_shine.ogg',   bpm: 132, lengthSec: 75 },
    { id: 'song_rainbow', title: 'Mirror Mirror',         audio: 'assets/audio/song_rainbow.ogg', bpm: 111, lengthSec: 80 },
    { id: 'song_candy',   title: 'Hip Pop',               audio: 'assets/audio/song_candy.ogg',   bpm: 105, lengthSec: 80 },
    { id: 'song_snow',    title: 'K-pop Dance Idol',      audio: 'assets/audio/song_snow.ogg',    bpm: 133, lengthSec: 85 },
  ],

  // Background music per page (assets/audio). The hub plays the training-room loop (133 bpm, measured).
  music: {
    menu:     { audio: 'assets/audio/music_intro.ogg' },
    hub:      { audio: 'assets/audio/music_training.ogg', bpm: 133, offset: 0.395 },
  },

  // Vibe tags: shown to the child as pictures, matched against clothing tags.
  vibes: ['blue', 'pink', 'gold', 'stars', 'hearts', 'sparkly', 'cozy', 'sporty'],

  // Cities = map areas. icon/theme: map picture and palette; gig icon: the picture on its map spot.
  // Gig spots sit on the map at spot positions (x, y in % of the map), in gig order.
  mapSpots: [[24, 58], [50, 34], [76, 58]],

  // Each area has a few gigs; each gig plays one song, and passing it unlocks that song in the hub jukebox.
  // crowd: the Gloom fans at that gig. The area's fan bar fills with the best fans won at each of its gigs; when
  // every gig has passed the area is healed: its fog lifts, the trio gets a trophy, the area's healing reward
  // (Sparkles and a Gold box with a piece of its outfit set) and the next area opens.
  // City 1 is free; the rest need the Full Tour unlock (see packs).
  cities: [
    {
      id: 'city_harbor', name: 'Sunny Harbor', free: true, icon: '⚓', theme: 'harbor',
      gigs: [
        { id: 'harbor_1', icon: '🎪', name: 'Park Bandstand', concept: 'Ocean Dream', color: '#7cc8ff', vibe: ['blue', 'stars'],    crowd: 12, song: 'song_shine' },
        { id: 'harbor_2', icon: '🍦', name: 'Ice Cream Pier', concept: 'Sweet Crush', color: '#ff8fc7', vibe: ['pink', 'hearts'],   crowd: 14, song: 'song_rainbow' },
        { id: 'harbor_3', icon: '🗼', name: 'Lighthouse',     concept: 'Golden Hour', color: '#ffd54a', vibe: ['gold', 'sparkly'],  crowd: 16, song: 'song_snow' },
      ],
      heal: { outfitSet: 'set_harbor_finale', sparkles: 150 },
    },
    {
      id: 'city_candy', name: 'Candy Hills', free: false, pack: 'full_tour', icon: '🍬', theme: 'candy',
      gigs: [
        { id: 'candy_1', icon: '🍭', name: 'Lollipop Lane', concept: 'Sugar Glitter', color: '#ff9ad5', vibe: ['pink', 'sparkly'], crowd: 16, song: 'song_candy' },
        { id: 'candy_2', icon: '☕', name: 'Cocoa Cafe',    concept: 'Cocoa Hug',     color: '#d9a27a', vibe: ['cozy', 'gold'],    crowd: 18, song: 'song_shine' },
        { id: 'candy_3', icon: '🏰', name: 'Cake Castle',   concept: 'Royal Treat',   color: '#ffd54a', vibe: ['gold', 'hearts'],  crowd: 20, song: 'song_rainbow' },
      ],
      heal: { outfitSet: 'set_candy_finale', sparkles: 200 },
    },
    {
      id: 'city_snow', name: 'Snow Lantern Town', free: false, pack: 'full_tour', icon: '❄️', theme: 'snow',
      gigs: [
        { id: 'snow_1', icon: '⛸️', name: 'Frozen Pond',   concept: 'Ice Princess', color: '#a9e1ff', vibe: ['blue', 'sparkly'], crowd: 18, song: 'song_snow' },
        { id: 'snow_2', icon: '🏮', name: 'Lantern Walk',  concept: 'Lantern Glow', color: '#ffb36b', vibe: ['gold', 'cozy'],    crowd: 20, song: 'song_candy' },
        { id: 'snow_3', icon: '🌌', name: 'Aurora Square', concept: 'Aurora',       color: '#9fffd8', vibe: ['sparkly', 'stars'], crowd: 24, song: 'song_rainbow' },
      ],
      heal: { outfitSet: 'set_snow_finale', sparkles: 250 },
    },
  ],

  // Gloom fans: people the Gloom has turned grumpy (little horns, red eyes, dark lightsticks). A show wins them back.
  // Placeholder art: GloomFan in shared/ui.js draws them from these palettes.
  fanLooks: {
    hair:  ['#3a2a4a', '#7a4a3a', '#f2d48a', '#ff9ad5', '#b98fff', '#8fd0ff', '#2a2a3a', '#ffb37a'],   // pastel dyes beside natural shades (placeholder, not from the source)
    shirt: ['#ff8fc7', '#8fb8ff', '#b98fff', '#fff59d', '#9fe3c8', '#ffb36b'],
    skin:  ['#ffe0cc', '#f5c9a8', '#d9a07a', '#a8704a'],
  },

  // Which rig slots each wardrobe slot owns. Wearing an item clears these, then adds the item's attachments.
  rigSlots: {
    hair:      ['hair back', 'hair base', 'hair bangs'],
    top:       ['dressup/top', 'dressup/jacket',
                'arm L upper/sleeve upper L', 'arm L/sleeve lower L', 'arm R upper/sleeve upper R', 'arm R/sleeve lower R',
                'arm L upper top/sleeve upper L top', 'arm L top/sleeve lower L top',
                'arm R upper top/sleeve upper R top', 'arm R top/sleeve lower R top'],
    bottom:    ['dressup/skirt', 'pants', 'leg R/pants R', 'leg L/pants L', 'shorts', 'leg R/shorts R', 'leg L/shorts L'],
    shoes:     ['leg R/shoe R', 'leg L/shoe L'],
    accessory: ['accessories', 'dressup/necklace', 'earring R', 'earring L', 'glasses', 'dressup/belt'],
  },

  // Clothing. source: 'start' (owned at start), 'boutique' (bought with Sparkles), 'box:<city>' (from that city's
  // blind boxes), 'set:<id>' (an area's outfit set: the Gold box when the area is healed), 'pack:<id>' (parent purchase).
  // stars: style power 1..3 (default by source, see Progress.itemStars).
  // rig.skin: the rig skin that supplies the attachments; rig.only: limit to these rig slots;
  // rig.swap: atlas region replacements { templateRegion: newRegion }. icon: atlas region shown in the item grid.
  clothes: [
    { id: 'hair_mina',      slot: 'hair', tags: ['gold'],           source: 'start',    price: 0,  tint: true,  icon: 'mina_hair/hair_base', rig: { skin: 'mina/hair' } },
    { id: 'hair_sora',      slot: 'hair', tags: ['blue'],           source: 'start',    price: 0,  tint: true,  icon: 'sora_hair/hair_back', rig: { skin: 'sora/hair' } },
    { id: 'hair_luna',      slot: 'hair', tags: ['cozy'],           source: 'start',    price: 0,  tint: true,  icon: 'luna_hair/hair_bangs', rig: { skin: 'luna/hair' } },
    { id: 'hair_long_dark', slot: 'hair', tags: ['stars'],          source: 'boutique', price: 50, tint: true,  icon: '01_hair_back', rig: { skin: 'hair template' } },
    { id: 'hair_braids',    slot: 'hair', tags: ['sporty'],         source: 'boutique', price: 60, tint: true,  icon: '34_hair_back',
      rig: { skin: 'hair template', swap: { '01_hair_back': '34_hair_back' } } },
    { id: 'hair_pastel',    slot: 'hair', tags: ['pink', 'sparkly'], source: 'set:set_harbor_finale', price: 0, tint: false, icon: '27_hair_bangs',
      rig: { skin: 'hair template', swap: { '01_hair_bangs': '27_hair_bangs' } } },

    { id: 'top_mina',       slot: 'top', tags: ['pink', 'hearts'],  source: 'start',    price: 0,  tint: true,  icon: 'mina_clothes/jacket', rig: { skin: 'mina/clothes' } },
    { id: 'top_sora',       slot: 'top', tags: ['sporty', 'blue'],  source: 'start',    price: 0,  tint: true,  icon: 'sora_clothes/jacket', rig: { skin: 'sora/clothes' } },
    { id: 'top_luna',       slot: 'top', tags: ['cozy', 'sporty'],  source: 'start',    price: 0,  tint: true,  icon: 'luna_clothes/jacket', rig: { skin: 'luna/clothes' } },
    { id: 'top_gold_zebra', slot: 'top', tags: ['gold', 'sporty'],  source: 'boutique', price: 80, tint: false, icon: 'dressup/zebra_jacket',
      rig: { skin: 'dressup/top', also: ['dressup/jacket', 'dressup/sleeves upper', 'dressup/sleeves lower'] } },
    { id: 'top_gold_tank',  slot: 'top', tags: ['gold', 'stars'],   source: 'boutique', price: 60, tint: false, icon: 'dressup/zebra_top_1', rig: { skin: 'dressup/top' } },
    { id: 'top_holo',       slot: 'top', tags: ['sparkly', 'blue'], source: 'set:set_harbor_finale', price: 0, tint: false, icon: 'dressup/holo_top',
      rig: { skin: 'dressup/top', swap: { 'dressup/zebra_top_1': 'dressup/holo_top' } } },
    { id: 'top_diva',       slot: 'top', tags: ['sparkly', 'stars'], source: 'pack:outfits_galaxy', price: 0, tint: false, icon: 'dressup/diva_top',
      rig: { skin: 'dressup/top', swap: { 'dressup/zebra_top_1': 'dressup/diva_top' } } },

    { id: 'bottom_mina_skirt',  slot: 'bottom', tags: ['pink'],             source: 'start',    price: 0,  tint: true,  icon: 'mina_clothes/skirt_short', rig: { skin: 'mina/clothes' } },
    { id: 'bottom_sora_shorts', slot: 'bottom', tags: ['blue', 'sporty'],   source: 'start',    price: 0,  tint: true,  icon: 'sora_clothes/shorts_base', rig: { skin: 'sora/clothes' } },
    { id: 'bottom_luna_cargo',  slot: 'bottom', tags: ['cozy'],             source: 'start',    price: 0,  tint: true,  icon: 'luna_clothes/pants_base', rig: { skin: 'luna/clothes' } },
    { id: 'bottom_frill_skirt', slot: 'bottom', tags: ['pink', 'hearts'],   source: 'boutique', price: 60, tint: true,  icon: 'dressup/cowgirl_skirt_short', rig: { skin: 'dressup/skirt short' } },
    { id: 'bottom_denim_cargo', slot: 'bottom', tags: ['blue', 'cozy'],     source: 'boutique', price: 50, tint: true,  icon: 'dressup/leopard_pants base', rig: { skin: 'dressup/pants' } },
    { id: 'bottom_mermaid',     slot: 'bottom', tags: ['sparkly', 'stars'], source: 'box:city_harbor', stars: 3, price: 0, tint: false, icon: 'dressup/mermaid_shorts_base', rig: { skin: 'dressup/shorts' } },
    { id: 'bottom_neon_skirt',  slot: 'bottom', tags: ['sporty', 'stars'],  source: 'pack:outfits_galaxy', price: 0, tint: false, icon: 'dressup/neon_skirt_long', rig: { skin: 'dressup/skirt long' } },

    { id: 'shoes_mina',  slot: 'shoes', tags: ['pink', 'cozy'],     source: 'start',    price: 0,  tint: true,  icon: 'mina_clothes/shoe_straight', rig: { skin: 'mina/clothes' } },
    { id: 'shoes_sora',  slot: 'shoes', tags: ['blue'],             source: 'start',    price: 0,  tint: true,  icon: 'sora_clothes/shoe_straight', rig: { skin: 'sora/clothes' } },
    { id: 'shoes_luna',  slot: 'shoes', tags: ['sporty'],           source: 'start',    price: 0,  tint: true,  icon: 'luna_clothes/shoe_straight', rig: { skin: 'luna/clothes' } },
    { id: 'shoes_fairy', slot: 'shoes', tags: ['sparkly', 'pink'],  source: 'box:city_harbor', price: 0, tint: true,  icon: 'dressup/fairy_shoe_straight', rig: { skin: 'dressup/shoes' } },
    { id: 'shoes_diva',  slot: 'shoes', tags: ['sparkly', 'gold'],  source: 'set:set_harbor_finale', price: 0, tint: false, icon: 'dressup/diva_shoe_straight',
      rig: { skin: 'dressup/shoes', swap: { 'dressup/fairy_shoe_side': 'dressup/diva_shoe_side', 'dressup/fairy_shoe_straight': 'dressup/diva_shoe_straight' } } },

    { id: 'acc_mina',          slot: 'accessory', tags: ['hearts', 'pink'],   source: 'start',    price: 0,  tint: true,  icon: 'mina_clothes/necklace', rig: { skin: 'mina/clothes' } },
    { id: 'acc_sora',          slot: 'accessory', tags: ['stars'],            source: 'start',    price: 0,  tint: true,  icon: 'sora_clothes/accessory', rig: { skin: 'sora/clothes' } },
    { id: 'acc_luna',          slot: 'accessory', tags: ['stars', 'cozy'],    source: 'start',    price: 0,  tint: true,  icon: 'luna_clothes/belt', rig: { skin: 'luna/clothes' } },
    { id: 'acc_kitty_ears',    slot: 'accessory', tags: ['cozy', 'hearts'],   source: 'boutique', price: 40, tint: true,  icon: 'dressup/leopard_accessories', rig: { skin: 'dressup/accessories' } },
    { id: 'acc_gold_choker',   slot: 'accessory', tags: ['gold', 'sparkly'],  source: 'boutique', price: 50, tint: false, icon: 'dressup/tiger_necklace', rig: { skin: 'dressup/necklace' } },
    { id: 'acc_butterfly',     slot: 'accessory', tags: ['sparkly', 'blue'],  source: 'box:city_harbor', price: 0, tint: true,  icon: 'dressup/butterfly_earrings', rig: { skin: 'dressup/earrings' } },
    { id: 'acc_charm_belt',    slot: 'accessory', tags: ['blue', 'hearts'],   source: 'box:city_harbor', price: 0, tint: true, icon: 'dressup/denim_skirt_1_belt', rig: { skin: 'dressup/belt' } },
    { id: 'acc_neon_glasses',  slot: 'accessory', tags: ['sporty', 'stars'],  source: 'pack:outfits_galaxy', price: 0, tint: false, icon: 'dressup/neon_glasses', rig: { skin: 'dressup/glasses' } },
  ],

  // Makeup skins every girl wears (the rig's makeup/* template skins). Empty = the base face of skin kpop_star_01.
  makeup: [],

  // Colour swatches for items with tint: true. Multiplies the art, so light colours read best.
  tints: ['#ffffff', '#ffb3d9', '#a9d4ff', '#ffe08a', '#c9b3ff', '#b8f5c8', '#ff9e9e'],

  // Area outfit sets: each healed area's Gold box gives one piece. items: clothes ids with source 'set:<id>'.
  outfitSets: {
    set_harbor_finale: { label: 'Harbor Lights', items: ['hair_pastel', 'top_holo', 'shoes_diva'] },
    set_candy_finale:  { label: 'Candy Crown',   items: [] },
    set_snow_finale:   { label: 'Snow Lantern',  items: [] },
  },

  slots: ['hair', 'top', 'bottom', 'shoes', 'accessory'],

  // Dorm decor. Room themes swap the background; stickers go in fixed slots. source: 'start', 'box:<city>', 'pack:<id>'.
  // Sticker art is emoji placeholder until real art arrives. kinds: which slot kinds a sticker fits.
  decor: [
    { id: 'room_lilac',     kind: 'room', label: 'Lilac Loft',    bg: 'assets/bg/dorm_loft.jpg',         icon: '🏠', stars: 1, source: 'start' },
    { id: 'room_sunset',    kind: 'room', label: 'Sunset Loft',   bg: 'assets/bg/dorm_loft_sunset.jpg',  icon: '🌇', stars: 2, source: 'pack:dorm_decor_1' },
    { id: 'room_mezzanine', kind: 'room', label: 'Blush Loft',    bg: 'assets/bg/loft_mezzanine.jpg',    icon: '🌸', stars: 3, source: 'box:city_harbor' },
    { id: 'room_skyline',   kind: 'room', label: 'Skyline Loft',  bg: 'assets/bg/loft_skyline.jpg',      icon: '🏙️', stars: 3, source: 'box:city_harbor' },
    { id: 'st_poster',   kind: 'sticker', label: 'Trio Poster',   icon: '🖼️', kinds: ['wall'],           stars: 1, source: 'start' },
    { id: 'st_plant',    kind: 'sticker', label: 'Plant',         icon: '🪴', kinds: ['floor', 'shelf'], stars: 1, source: 'start' },
    { id: 'st_heart',    kind: 'sticker', label: 'Neon Heart',    icon: '💖', kinds: ['wall'],           stars: 2, source: 'box:city_harbor' },
    { id: 'st_bunny',    kind: 'sticker', label: 'Bunny Plush',   icon: '🐰', kinds: ['floor', 'shelf'], stars: 2, source: 'box:city_harbor' },
    { id: 'st_bear',     kind: 'sticker', label: 'Bear Plush',    icon: '🧸', kinds: ['floor', 'shelf'], stars: 2, source: 'box:city_harbor' },
    { id: 'st_disco',    kind: 'sticker', label: 'Disco Ball',    icon: '🪩', kinds: ['wall'],           stars: 3, source: 'box:city_harbor' },
    { id: 'st_moonlamp', kind: 'sticker', label: 'Moon Lamp',     icon: '🌙', kinds: ['shelf', 'floor'], stars: 2, source: 'box:city_harbor' },
    { id: 'st_record',   kind: 'sticker', label: 'Gold Record',   icon: '💿', kinds: ['wall'],           stars: 3, source: 'box:city_harbor' },
    { id: 'st_cake',     kind: 'sticker', label: 'Cake',          icon: '🎂', kinds: ['shelf'],          stars: 2, source: 'box:city_candy' },
    { id: 'st_candy',    kind: 'sticker', label: 'Candy Jar',     icon: '🍭', kinds: ['shelf', 'floor'], stars: 2, source: 'box:city_candy' },
    { id: 'st_snowman',  kind: 'sticker', label: 'Snow Plush',    icon: '⛄', kinds: ['floor', 'shelf'], stars: 2, source: 'box:city_snow' },
    { id: 'st_lantern',  kind: 'sticker', label: 'Lantern',       icon: '🏮', kinds: ['wall', 'shelf'],  stars: 2, source: 'box:city_snow' },
  ],
  // Sticker slots in the dorm, as a share of the screen (x, y = the sticker's centre). kind matches decor.kinds.
  decorSlots: [
    { id: 'wallL',  kind: 'wall',  x: 0.08, y: 0.3 },
    { id: 'wallR',  kind: 'wall',  x: 0.62, y: 0.12 },
    { id: 'shelf1', kind: 'shelf', x: 0.88, y: 0.42 },
    { id: 'shelf2', kind: 'shelf', x: 0.79, y: 0.42 },
    { id: 'floorL', kind: 'floor', x: 0.06, y: 0.78 },
    { id: 'floorR', kind: 'floor', x: 0.94, y: 0.8 },
  ],

  // Blind boxes after a passed show. rare: chance of a 3-star gift. The Gold box (an area healed) gives a piece of
  // the city's outfit set first. A box never repeats a gift until the pool is empty; then it gives Sparkles.
  boxes: {
    pink:   { label: 'Pink Box',   color: '#ff9ad5', rare: 0.2 },
    silver: { label: 'Silver Box', color: '#c9d6ff', rare: 0.5 },
    gold:   { label: 'Gold Box',   color: '#ffd54a', rare: 1 },
    emptySparkles: 40,
  },

  // Hub activity spots (dorm), as a share of the screen; feet stand at (x, y). anims: clips she loops there.
  // prop: placeholder sprite for things the background art lacks.
  hubSpots: [
    { id: 'sofa',   x: 0.42, y: 0.8,  anims: ['calm', 'giggle'],             prop: null },
    { id: 'mic',    x: 0.2,  y: 0.86, anims: ['sing'],                       prop: '🎤', train: 'singer' },
    { id: 'easel',  x: 0.7,  y: 0.84, anims: ['think'],                      prop: '🎨' },
    { id: 'mirror', x: 0.55, y: 0.92, anims: ['dance'],                      prop: '🪞', train: 'dancer' },
    { id: 'beat',   x: 0.86, y: 0.9,  anims: ['rap'],                        prop: '🎧', train: 'rapper' },
    { id: 'window', x: 0.12, y: 0.74, anims: ['stretch', 'calm'],            prop: null },
    { id: 'rug',    x: 0.32, y: 0.93, anims: ['pose', 'giggle'],             prop: null },
  ],

  // Parent-only products. Fixed contents, real-money price, sold only on parents.html behind the gate.
  // Nothing here is random and nothing is a currency.
  packs: [
    { id: 'full_tour',      kind: 'unlock',  label: 'Full Tour',        price: 'TBD', unlocks: ['city_candy', 'city_snow'] },
    { id: 'outfits_galaxy', kind: 'outfits', label: 'Galaxy Wardrobe',  price: 'TBD', items: ['top_diva', 'bottom_neon_skirt', 'acc_neon_glasses'] },
    { id: 'dorm_decor_1',   kind: 'decor',   label: 'Sunset Room',      price: 'TBD', decor: ['room_sunset'] },
  ],

  // Tuning guesses: none of these come from a source. Change them after playtests.
  economy: {
    // Timing and points. Score per note = notePoints × grade × (1 + combo bonus) × Formation × style.
    timingWindowsMs: { perfect: 70, great: 150, good: 300 },
    notePoints: 100,
    gradeMult: { perfect: 1, great: 0.7, good: 0.4 },
    comboBonusPer10: 0.02,              // +2% per 10 combo …
    comboBonusCap: 0.2,                 // … up to +20%
    formationBonus: 0.2,                // +20% points during a Formation (combo event)
    formationBeats: 8,
    // Combo events: combo % cycle == at. Killing Part at 50, 100, …
    comboEvents: { cycle: 50, center: 15, formation: 30, killing: 0 },
    // Rank from score / (notes × notePoints). D does not pass. box: blind box tier for that rank.
    ranks: [
      { id: 'S', min: 1.2,  pass: true,  sparkles: 60, box: 'silver' },
      { id: 'A', min: 1.0,  pass: true,  sparkles: 50, box: 'silver' },
      { id: 'B', min: 0.8,  pass: true,  sparkles: 35, box: 'pink' },
      { id: 'C', min: 0.55, pass: true,  sparkles: 25, box: 'pink' },
      { id: 'D', min: 0,    pass: false, sparkles: 0,  box: null },
    ],
    // Style ★ (SuperStar-style theme matching): each worn item scores stars × 2 if it has a theme tag, else × 1;
    // the trio's total reaches ★1..5 at these points. Start looks (15 one-star items) score 15–30.
    styleStarAt: [24, 32, 40, 50, 60],
    styleBonusPerStar: 0.1,             // ×1.0 … ×1.5
    conceptItems: 4,                    // a girl with this many matching items gets the Concept badge
    // Difficulty 1..5 (Progress.gigLevel): target lead time and minimum note gap.
    levels: {
      leadSec: [1.6, 1.5, 1.4, 1.3, 1.2],
      minGap:  [0.8, 0.7, 0.62, 0.55, 0.5],
    },
    // Hub training: a mini-game gives 1..3 practice stars; a girl's level 1..5 is reached at these star totals.
    miniGameSec: 35,
    starsPerMiniGame: [1, 2, 3],
    trainStarThresholds: [0, 0.5, 0.8],  // mini-game result for 1, 2, 3 stars; 1 star is always given
    trainLevels: [3, 7, 12, 18, 25],
    // Passive skills: at each combo event every girl of level ≥ 1 rolls chance[level]. A Killing Part adds
    // killingBonus. Effects by level (index = level).
    skills: {
      chance: [0, 0.25, 0.35, 0.45, 0.55, 0.65],
      killingBonus: 0.2,
      golden:  { sec: 6, mult: [1, 1.2, 1.3, 1.4, 1.5, 1.6] },     // Mina: points × mult for sec
      perfect: { sec: [0, 3, 4, 5, 6, 7] },                         // Sora: every hit is Perfect for sec
      guard:   { saves: [0, 1, 2, 2, 3, 3] },                       // Luna: misses saved as Good, combo kept
    },
    savedLooksPerGirl: 3,
  },
};
