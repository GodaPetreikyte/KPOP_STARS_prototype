// rewards.js — what the tour gives, as pictures (design/gdd/creative-showcase.md "Assets"). A concert's
// best stars in a city grant its assets (isAssetIds, comebacks.js; granted in IsSave.completeConcert):
// ★ its song (once per song) and stage, ★★ its effect and ending pose, ★★★ its trophy. They are for
// My Show (myshow.js) and the albums (albums.js); they are never spent or lost. The positions
// (IS_ROLE_REWARDS): each part its own (Vocal the stage, Rap the effect, Dance the pose, at 3 stars; Mix
// the trophy and an outfit piece, which goes into the closet), the song for any part's first clear.
// Shown as chips: the results' "new" row, the map card's tiers, the builder's tiles.

const IS_ASSET_LOOK = {
  pose: { icon: '💃', label: 'Pose' },
  trophy: { icon: '🏆', label: 'Trophy' },
  outfit: { icon: '👗', label: 'Outfit' },
};

const IsRewards = {
  // An asset id -> { id, kind, city (a comeback, or null for a song), song (TL_SONGS entry, songs only) }
  info(id) {
    const [kind, key] = id.split(':');
    if (kind === 'song') return { id, kind, key, city: null, song: TL_SONGS[key] };
    return { id, kind, key, city: isPlace(key) };   // a city, or a shop show pack (shop.js)
  },
  // The asset's picture (HTML): a song's note in its colour, a stage's room (its backdrop), an effect's icon, ...
  pic(id) {
    const a = this.info(id);
    if (a.kind === 'song') return `<i class="asPic asSong" style="--c:${a.song?.color || '#ff5fa8'}">&#9835;</i>`;
    if (a.kind === 'stage') return `<img class="asPic asStage" src="${isBackdrop(a.city)}" style="filter:${a.city?.tint || 'none'}" alt="">`;
    if (a.kind === 'effect') return `<i class="asPic">${a.city?.effect.icon || '✨'}</i>`;
    if (a.kind === 'outfit') { const it = a.city && isGiftItem(a.city); if (it && IsCloset.icon(it)) return `<img class="asPic asOutfit" src="${IsCloset.icon(it)}" alt="">`; }
    return `<i class="asPic">${IS_ASSET_LOOK[a.kind]?.icon || '★'}</i>`;
  },
  label(id) {
    const a = this.info(id);
    if (a.kind === 'song') return a.song?.name || a.key;
    if (a.kind === 'stage') return `${a.city?.name} stage`;
    if (a.kind === 'effect') return a.city?.effect.name;
    if (a.kind === 'outfit') return a.city && isGiftItem(a.city)?.name || 'Outfit';
    return `${a.city?.name} ${IS_ASSET_LOOK[a.kind]?.label.toLowerCase()}`;
  },
  // A chip: the picture with its name under it. opts: { owned (a check), small (no name), delay (s) }
  chip(id, opts = {}) {
    const cls = ['asChip', opts.owned ? 'owned' : '', opts.small ? 'small' : '', opts.fresh ? 'fresh' : ''].join(' ');
    const delay = opts.delay != null ? ` style="animation-delay:${opts.delay}s"` : '';
    return `<span class="${cls}"${delay} title="${this.label(id)}">${this.pic(id)}${opts.small ? '' : `<small>${this.label(id)}</small>`}</span>`;
  },

  // The map card: what each star tier there gives, owned ones ticked. A song owned from another city is
  // ticked from the start (it is owned once).
  tiersHtml(city) {
    if (IS_RANKED) return '';   // the positions: the song is on the card's parts line, each part's own reward on its tile
    const rows = [1, 2, 3].map((t) => {
      const ids = isAssetIds(city, t).filter((id) => IS_ASSET_TIERS[id.split(':')[0]] === t);
      return `<span class="mcTier"><span class="mcTierStars">${'★'.repeat(t)}</span>${ids.map((id) => this.chip(id, { small: true, owned: IsSave.hasAsset(id) })).join('')}</span>`;
    });
    return `<div class="mcTiers">${rows.join('')}</div>`;
  },

  // A part's own reward on the map card's tile: its stars ➜ its chips, ticked once owned.
  roleHtml(city, pos) {
    const r = isRoleReward(city, pos);
    return `<span class="mcGift"><span class="mcTierStars">${'★'.repeat(r.stars)}</span>${r.ids.map((id) => this.chip(id, { small: true, owned: IsSave.hasAsset(id) })).join('')}</span>`;
  },

  // The results: the show's new assets, popping in one by one (nothing when none are new).
  newHtml(ids) {
    if (!ids?.length) return '';
    const first = IsSave.d.assets.length === ids.length;   // the very first: My Show opens now
    return `<div class="rwAssets"><span class="rwAssetsHead">${first ? '&#127908; My Show is open! New for your show:' : ids.some((id) => /^(outfit|trophy):/.test(id)) ? 'New rewards!' : 'New for My Show!'}</span>
      <span class="rwAssetsRow">${ids.map((id, k) => this.chip(id, { fresh: true, delay: 0.5 + k * 0.25 })).join('')}</span></div>`;
  },

  // A practice game's popup rewards (Melody Keys, a Training lesson, Studio): XP and coins for new stars,
  // the PERFECT medal of a 3-star run ("NEW" when it beats the best). `got`: { xp, coins, newStars,
  // medal, medalBefore }. The coins also count up on the next wallet pill (IsWallet.gain).
  practiceHtml(got) {
    const out = [];
    const why = got.newStars ? `${got.newStars} new star${got.newStars > 1 ? 's' : ''}` : '';
    if (got.xp) out.push(`<div class="reward"><img class="rwIco" src="tour-loop/assets/ui/level.webp" alt="XP">+${got.xp}<small>${why}</small></div>`);
    if (got.coins) out.push(`<div class="reward"><img class="rwIco" src="${IS_WALLET.coin}" alt="Coins">+${got.coins}</div>`);
    if (got.medal) out.push(`<div class="reward rwMedal m${got.medal}"><span class="medal">${IS_MEDAL.icons[got.medal]}</span>${got.medal > (got.medalBefore || 0) ? '<small>NEW</small>' : ''}</div>`);
    if (got.coins) IsWallet.gain(0, got.coins);
    return out.length ? `<div class="rewards">${out.join('')}</div>` : '';
  },
  // A card's medal (the best for `key`), or nothing.
  medal(key) {
    const m = IsSave.medalOf(key);
    return m ? `<span class="cardMedal" title="${IS_MEDAL.names[m]}">${IS_MEDAL.icons[m]}</span>` : '';
  },

  // Owned asset ids of one kind, in tour order.
  owned(kind) {
    const all = kind === 'song' ? [...new Set(IS_CITIES.map((c) => `song:${c.song}`))] : IS_CITIES.map((c) => `${kind}:${c.id}`);
    return all.filter((id) => IsSave.hasAsset(id));
  },
};
