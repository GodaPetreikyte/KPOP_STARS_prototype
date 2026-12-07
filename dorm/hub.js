// dorm/hub.js — DormHub: the dorm as home. A big poster is the next thing to do (the next comeback or the tour map);
// the bar reaches everything else (tour map, wardrobe, practice, collection, decorate, music: songs unlocked by gigs);
// placeholder props stand at the activity spots the background art lacks. No timers, no needs.

const HUB_PROP_PX = 70;   // placeholder prop size (tuning guess)

const DormHub = {
  // The next step of the loop: { kind: 'gig' | 'map', icon, vibe?, color?, say, go() }.
  nextAction() {
    let city = Progress.city(Save.data.city);
    if (!city || !Progress.cityOwned(city)) city = GAME_DATA.cities[0];
    const gig = Progress.nextGig(city);
    if (gig) return { kind: 'gig', icon: gig.icon, vibe: gig.vibe, color: gig.color, say: 'Next comeback: ' + gig.concept, go: () => Nav.go('wardrobe.html', { gig: gig.id }) };
    return { kind: 'map', icon: '🗺', say: 'Tour map', go: () => Nav.go('map.html') };
  },

  // Props for spots the room art has no furniture for (mic stand, easel, mirror, DJ pad). A training prop is a
  // button: tapping it starts that girl's practice.
  buildProps(room) {
    const layer = UI.el('div', 'prop-layer');
    for (const s of GAME_DATA.hubSpots) {
      if (!s.prop) continue;
      const p = UI.el('div', 'hub-prop prop-' + s.id + (s.train ? ' trainable' : ''), { text: s.prop });
      p.style.left = (s.x * 100) + '%'; p.style.top = (s.y * 100) + '%';
      p.style.fontSize = HUB_PROP_PX + 'px';
      if (s.train) {
        p.dataset.say = 'Practice with ' + Progress.girl(s.train).name;
        p.addEventListener('pointerdown', ev => {
          if (DormCloseup.idol || DormDecor.on || DormTraining.active) return;
          ev.stopPropagation(); Sfx.tap(); DormTraining.start(s.train);
        });
      }
      layer.appendChild(p);
    }
    room.appendChild(layer);
  },

  // The big poster: the next thing to do.
  buildPoster(ui) {
    const a = DormHub.nextAction();
    const p = UI.el('button', 'next-poster kind-' + a.kind + ' pulse', { 'data-say': a.say, 'aria-label': a.say });
    if (a.color) p.style.setProperty('--c', a.color);
    p.appendChild(UI.el('div', 'np-icon', { text: a.icon }));
    if (a.vibe) { const v = UI.el('div', 'np-vibe'); for (const t of a.vibe) v.appendChild(UI.el('span', '', { text: UI.ICONS[t] })); p.appendChild(v); }
    p.appendChild(UI.el('div', 'np-play', { text: '▶' }));
    UI.tap(p, a.go);
    ui.appendChild(p);
    DormHub.poster = p;
    DormHub.action = a;
  },

  buildBar(ui) {
    const bar = UI.el('div', 'hub-bar');
    const btn = (icon, say, fn) => { const b = UI.el('button', 'hub-btn', { 'data-say': say, 'aria-label': say, text: icon }); UI.tap(b, fn); bar.appendChild(b); return b; };
    DormHub.buttons = {
      map: btn('🗺', 'Tour map', () => Nav.go('map.html')),
      dress: btn('👗', 'Wardrobe', () => Nav.go('wardrobe.html', { from: 'dorm' })),
      train: btn('💪', 'Practice', () => DormTraining.open()),
      book: btn('🎁', 'My collection', () => FanBook.open()),
      decor: btn('🏠', 'Decorate', () => DormDecor.open()),
      music: btn('🎵', 'Music', DormPage.jukebox),
    };
    ui.appendChild(bar);
  },

  // Coming home from a show: a little welcome. A newly unlocked song makes the music button glow.
  arrival(from, songId) {
    if (from !== 'show' && from !== 'healed') return;
    setTimeout(() => {
      GAME_DATA.girls.forEach((g, i) => DormPage.idols[g.id].oneShot(GAME_DATA.anims.cheer[i % GAME_DATA.anims.cheer.length]));
      UI.shout(from === 'healed' ? '🏆' : '♥', { life: 1400 });
      Sfx.fanfare();
      const r = DormHub.poster.getBoundingClientRect();
      UI.burst(r.left + r.width / 2, r.top + r.height / 2, { n: 14, spread: 140 });
      const song = songId && Progress.song(songId);
      if (song) { DormHub.buttons.music.classList.add('new-song'); DormHub.highlight(DormHub.buttons.music); }
      UI.say(from === 'healed' ? 'We did it! The whole area is shining again!' : (song ? 'A new song: ' + song.title + '! Let\'s play it!' : 'Home sweet home! More fans every day!'));
    }, 600);
  },

  // Point at something (a suggestion from a girl's thought bubble).
  highlight(el) {
    if (!el) return;
    el.classList.remove('hint'); void el.offsetWidth; el.classList.add('hint');
    setTimeout(() => el.classList.remove('hint'), 2400);
  },
};
