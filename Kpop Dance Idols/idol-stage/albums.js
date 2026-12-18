// albums.js — the hub's albums shelf (design/ideas/comeback-seasons.md rule 3, creative-showcase GDD rule
// 16): every comeback played, as an album with its cover (the city's banner), best stars and, at 3 stars,
// its trophy; tapping one goes back to its comeback prep to replay it. Under them, My Show's saved shows
// (their covers); tapping one opens it in the builder. Unplayed comebacks are not shown (nothing looks
// locked). The hub's button shows once a concert has been played.

const IsAlbums = {
  init() {
    if ($('hubAlbums')) $('hubAlbums').onclick = () => { TlAudio.sfxTap(); this.open(); };   // no button in the prototype for now
  },
  played() { return IS_CITIES.filter((c) => IsSave.d.cities[c.id]); },
  isOpen() { return this.played().length > 0; },

  open() {
    const albums = this.played();
    const trophies = albums.filter((c) => IsSave.hasAsset(`trophy:${c.id}`)).length;
    const handlers = { alClose: () => TlUI.closePopup() };
    const cards = albums.map((c) => {
      handlers[`al_${c.id}`] = () => { TlUI.closePopup(); IsPrep.enter(c.id); };
      const stars = IsSave.d.cities[c.id].stars;
      const trophy = IsSave.hasAsset(`trophy:${c.id}`);
      return `<button class="alCard ${trophy ? 'gold' : ''}" id="al_${c.id}" style="--c:${TL_THEMES[c.vibe].color}">
        <img src="tour-loop/assets/city/${c.banner}.webp" alt=""><b>${c.name}</b>
        <span class="alStars">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></span>${trophy ? '<span class="alTrophy">🏆</span>' : ''}</button>`;
    }).join('');
    let shows = '';
    if (IsMyShow.isOpen()) {
      const saved = IsSave.d.shows;
      saved.forEach((s, k) => { handlers[`alShow${k}`] = () => IsMyShow.open(s); });
      handlers.alNew = () => IsMyShow.open();
      shows = `<div class="alHead"><b>&#127908;</b>My shows <small>${saved.length}/${IS_MYSHOW.shows}</small></div>
        <div class="msShows">${saved.map((s, k) => `<button class="msShowTile" id="alShow${k}">${IsMyShow.coverHtml(s)}</button>`).join('')}
          ${saved.length < IS_MYSHOW.shows ? '<button class="msShowTile alNew" id="alNew"><b>+</b></button>' : ''}</div>`;
    }
    TlUI.popup(`<div class="title">Our albums</div>
      <div class="alHead"><b>&#128191;</b>Comebacks <small>${albums.length}/${IS_CITIES.length} · 🏆 ${trophies}</small></div>
      <div class="alGrid">${cards}</div>
      ${shows}
      <div class="popBtns"><button class="btn violet" id="alClose">Close</button></div>`, handlers);
  },
};
