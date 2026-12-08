// map/main.js — boots map.html: the current area under the Gloom's purple fog, its gig spots (each passed gig
// clears a circle of fog and shows its best rank), the area's fan bar (fans won back at its gigs; the fog thins as
// it fills and lifts when every gig has passed), the area picker, the trio and the top bar. A gig opens its
// comeback card, then the wardrobe.

const MAP_TRIO_HEIGHT = 0.34;  // trio height as a share of the board height (tuning guess)

const MapPage = {
  city: null,
  board: null,
  fog: null,        // the Gloom layer, null once the area is healed
  fogHoles: [],     // mapSpots [x%, y%] of passed gigs, cleared in the fog by layout()
  bar: null,
  idols: [],

  build() {
    const p = Nav.param('city');
    if (p && Progress.city(p)) Save.setCity(p);
    MapPage.city = Progress.city(Save.data.city) || GAME_DATA.cities[0];
    const scene = document.getElementById('scene');
    const board = UI.el('div', 'map-board');
    scene.appendChild(board);
    MapScene.build(board, MapPage.city);
    board.className = 'map-board theme-' + MapPage.city.theme;
    MapPage.board = board;
    const spots = UI.el('div', 'map-spots');
    document.getElementById('ui').appendChild(spots);
    MapPage.spotsEl = spots;
    MapPage.buildFog(board);
    MapPage.layout();
    window.addEventListener('resize', MapPage.layout);

    MapPage.bar = UI.topBar({ home: true, book: FanBook.open });
    document.getElementById('ui').appendChild(MapPage.bar.el);
    MapPage.buildSpots();
    const bar = UI.areaBar(MapPage.city);
    bar.classList.add('map-area-bar');
    document.getElementById('ui').appendChild(bar);
    MapPage.buildCityPicker();
    MapPage.buildTrio();
    UI.parentCorner();
  },

  // The board keeps the map's 16:10 shape and fits inside the window; spots use % of it. The art itself spills
  // past the board to fill the screen (map/scene.js).
  layout() {
    const w = Math.min(innerWidth, innerHeight * 1.6), h = w / 1.6;
    for (const el of [MapPage.board, MapPage.spotsEl]) {
      el.style.width = w + 'px'; el.style.height = h + 'px';
      el.style.left = (innerWidth - w) / 2 + 'px'; el.style.top = (innerHeight - h) / 2 + 'px';
    }
    MapPage.boardRect = { x: (innerWidth - w) / 2, y: (innerHeight - h) / 2, w, h };
    const r = MapPage.boardRect, fog = MapPage.fog;
    if (fog && MapPage.fogHoles.length) {
      // Clear 0.12 → 0.19 of the board height: the old 9% → 14% of the board's farthest-corner distance, near enough.
      const holes = MapPage.fogHoles.map(([x, y]) => `radial-gradient(circle at ${r.x + r.w * x / 100}px ${r.y + r.h * y / 100}px, transparent 0 ${r.h * 0.12}px, #000 ${r.h * 0.19}px)`).join(',');
      fog.style.maskImage = holes; fog.style.webkitMaskImage = holes;
    }
    for (const [i, idol] of MapPage.idols.entries()) MapPage.placeIdol(idol, i);
  },

  // The Gloom: a purple fog over the city that greys what is under it, with a clear circle around each passed
  // gig, and the whole fog thins as the area's fan bar fills. A healed area (every gig passed) has no fog.
  buildFog(board) {
    const city = MapPage.city;
    if (Save.data.citiesDone.includes(city.id)) return;
    const fog = UI.el('div', 'map-fog');
    fog.style.opacity = (1 - 0.6 * Progress.areaFans(city).share).toFixed(2);
    // Passed gigs' spots; layout() cuts their clear circles, since the fog covers the screen, not just the board.
    MapPage.fogHoles = city.gigs.map((g, i) => Save.data.gigsDone.includes(g.id) ? GAME_DATA.mapSpots[i] : null).filter(Boolean);
    MapPage.fog = fog;
    for (let i = 0; i < 10; i++) {
      const w = UI.el('div', 'gm-wisp');
      w.style.left = (Math.random() * 90) + '%'; w.style.top = (Math.random() * 80) + '%';
      w.style.animationDelay = (-Math.random() * 12) + 's';
      fog.appendChild(w);
    }
    board.appendChild(fog);
  },

  buildSpots() {
    const city = MapPage.city, next = Progress.nextGig(city);
    city.gigs.forEach((gig, i) => {
      const [x, y] = GAME_DATA.mapSpots[i];
      const done = Save.data.gigsDone.includes(gig.id);
      const state = done ? 'done' : (next && next.id === gig.id ? 'next' : 'grey');
      const spot = UI.el('button', 'gig-spot ' + state, { 'data-say': state === 'grey' ? 'Not yet' : gig.name, 'aria-label': gig.name });
      spot.style.left = x + '%'; spot.style.top = y + '%';
      spot.appendChild(UI.el('span', 'gs-icon', { text: gig.icon }));
      if (state !== 'done') { const g = GloomFan.make((i + 3) / 11, { size: 44 }); g.classList.add('gs-gloomy'); spot.appendChild(g); }
      if (done) { const rk = Save.data.bestRanks[gig.id]; spot.appendChild(UI.el('span', 'gs-done' + (rk ? ' rank-' + rk : ''), { text: rk || '★' })); }
      UI.tap(spot, () => {
        if (state === 'grey') { spot.classList.remove('wiggle'); void spot.offsetWidth; spot.classList.add('wiggle'); Sfx.wiggle(); return; }
        MapPage.openGig(gig);
      });
      MapPage.spotsEl.appendChild(spot);
    });

  },

  openGig(gig) {
    const box = UI.el('div', 'gig-pop');
    box.style.setProperty('--c', gig.color);
    box.appendChild(UI.el('div', 'gp-icon', { text: gig.icon }));
    box.appendChild(UI.el('div', 'gp-concept', { text: gig.concept }));
    box.appendChild(UI.el('div', 'gp-venue', { text: gig.name }));
    const chips = UI.el('div', 'gp-vibes');
    for (const v of gig.vibe) chips.appendChild(UI.vibeChip(v));
    box.appendChild(chips);
    // The Gloom fans waiting there (won back if the gig was passed).
    const won = Save.data.gigsDone.includes(gig.id);
    const gl = UI.el('div', 'gp-gloomies');
    for (let i = 0; i < Math.min(gig.crowd, 8); i++) { const f = GloomFan.make((i * 7 + 2) / 31, { size: 44 }); if (won) GloomFan.convert(f); gl.appendChild(f); }
    box.appendChild(gl);
    const rk = Save.data.bestRanks[gig.id];
    if (rk) box.appendChild(UI.el('div', 'gp-rank rank-' + rk, { 'data-say': 'Best rank ' + rk, text: rk }));
    const song = Progress.song(gig.song), known = Save.data.gigsDone.includes(gig.id);
    box.appendChild(UI.el('div', 'gp-song', { 'data-say': known ? song.title : 'Win to unlock this song!', text: '♪ ' + (known ? song.title : '???') }));
    const play = UI.tap(UI.el('button', 'big-btn green pulse', { 'data-say': 'Let\'s go!', 'aria-label': 'Play' }, UI.el('span', '', { text: '▶' })),
      () => Nav.go('wardrobe.html', { gig: gig.id }));
    box.appendChild(play);
    UI.popup(box);
    UI.say(gig.concept + ' at ' + gig.name);
  },

  buildCityPicker() {
    const row = UI.el('div', 'city-picker');
    GAME_DATA.cities.forEach((c, i) => {
      const owned = Progress.cityOwned(c);
      const prevDone = i === 0 || Save.data.citiesDone.includes(GAME_DATA.cities[i - 1].id);
      const open = owned && prevDone;
      const b = UI.el('button', 'city-bubble' + (c.id === MapPage.city.id ? ' on' : '') + (open ? '' : ' locked'), { 'aria-label': c.name });
      b.appendChild(UI.el('span', '', { text: open ? c.icon : '🔒' }));
      if (open) b.dataset.say = c.name;
      UI.tap(b, () => {
        if (!open) { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); Sfx.wiggle(); return; }
        if (c.id !== MapPage.city.id) { Save.setCity(c.id); Nav.go('map.html'); }
      }, { sound: open });
      row.appendChild(b);
    });
    document.getElementById('ui').appendChild(row);
  },

  buildTrio() {
    GAME_DATA.girls.forEach((g, i) => {
      const idol = Rig.makeIdol(g.id, Save.data.currentLooks[g.id], { anim: GAME_DATA.anims.idle[i % GAME_DATA.anims.idle.length] });
      MapPage.idols.push(idol);
      MapPage.placeIdol(idol, i);
    });
    // Tap a girl: she cheers.
    document.getElementById('scene').addEventListener('pointerdown', ev => {
      for (const idol of MapPage.idols) {
        const b = idol.box();
        if (ev.clientX > b.x && ev.clientX < b.x + b.w && ev.clientY > b.y && ev.clientY < b.y + b.h) {
          const cheer = GAME_DATA.anims.cheer;
          idol.oneShot(cheer[Math.floor(Math.random() * cheer.length)]);
          UI.burst(ev.clientX, ev.clientY, { n: 6, chars: ['♥'] });
          UI.say(Progress.girl(idol.girlId).name);
          Sfx.sparkle();
          return;
        }
      }
    });
  },

  placeIdol(idol, i) {
    const r = MapPage.boardRect;
    idol.height = r.h * MAP_TRIO_HEIGHT;
    idol.x = r.x + r.w * (0.06 + i * 0.075);
    idol.y = r.y + r.h * (0.97 - (i % 2) * 0.02);
    idol.z = i % 2 ? 0 : 1;
  },
};

UI.boot('map', () => {
  MapPage.build();
  const next = Progress.nextGig(MapPage.city);
  const fans = Progress.areaFans(MapPage.city);
  console.log(`[map] ready: city ${MapPage.city.id}, next ${next ? next.id : 'healed'}, fans ${fans.won}/${fans.goal}, ${Save.data.gigsDone.length} gigs done`);
});

// Test hook (declared after everything it touches).
window.__game = {
  save: () => Save.data,
  reset: () => { Save.reset(); Save.write(); },
  pause: on => Loop.pause(on),
  step: (dt, n) => Loop.step(dt, n),
  page: MapPage,
};
