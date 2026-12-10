// save.js — the one owner of saved progress (localStorage). Everything the player made and how far the
// onboarding got: every write goes through IdbSave.set(), which stores at once. ?reset clears it at boot.
// Storage can be missing (private mode, blocked site data): the page then plays without saving.

const IdbSave = {
  data: null,

  fresh() {
    return {
      v: 1,
      screen: 'create',       // where the onboarding is (IDB_FLOW); 'home' once it is done
      me: { name: IDB_NAMES[0], ...IDB_START_LOOK, ...IDB_START_LIKES },
      members: [],            // IDB_CANDIDATES ids, the two picked
      group: { ...IDB_START_GROUP },
      logo: { ...IDB_START_LOGO },
      mascot: { ...IDB_START_MASCOT },
      tries: 0,               // audition tries (shown in the README's checks only)
      seenGroup: false,       // the home's group badge shows NEW until its drawer is opened once
      owned: [...IDB_MASCOT_START_OWNED],   // mascots the player has (the rest come from fan gifts)
      newMascots: [],         // won, not yet looked at in the mascot picker (NEW tags)
      mascotHint: false,      // a mascot was won: GROUP and the drawer's Mascot row call out until the maker opens
      extras: [],             // IDB_EXTRAS_LOCKED extras won from capsules
      newExtras: [],          // won, not yet seen on Restyle's Extras tab (NEW tags, Restyle's hint)
      capsules: [],           // sealed fan gift capsules, their styles (IDB_CAPSULE_STYLES)
      shows: 0,               // shows played (the first gives IDB_GIFTS_FIRST_SHOW capsules)
      lastDance: '',          // the last audition routine (arms.body.legs clip ids): the next one differs
    };
  },

  load(reset) {
    this.data = this.fresh();
    try {
      if (reset) localStorage.removeItem(IDB_SAVE_KEY);
      const raw = localStorage.getItem(IDB_SAVE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        // one level deep, so a save from before a field existed (likes, a newer list) still gets it
        if (d && d.v === 1) for (const [k, v] of Object.entries(d)) this.data[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...this.data[k], ...v } : v;
        // ids a newer list no longer has fall back to the first look
        const f = this.fresh();
        if (!IDB_CHARMS.some((c) => c.id === this.data.logo.charm)) this.data.logo.charm = f.logo.charm;
        if (!IDB_FONTS.some((c) => c.id === this.data.logo.font)) this.data.logo.font = f.logo.font;
        if (!IDB_MASCOT_ACCS.some((c) => c.id === this.data.mascot.acc)) this.data.mascot.acc = f.mascot.acc;
        // plushies taken out of the list (Axolotl, Tutti Frutti, Space Blob) leave the save; a starter's
        // replacement is owned instead
        const known = (id) => IDB_MASCOTS.some((m) => m.id === id);
        this.data.owned = [...new Set([...IDB_MASCOT_START_OWNED, ...this.data.owned.filter(known)])];
        this.data.newMascots = this.data.newMascots.filter(known);
        if (!known(this.data.mascot.kind)) this.data.mascot.kind = f.mascot.kind;
      }
    } catch (e) {
      console.warn('[idol-debut] no saved data', e);
    }
    return this.data;
  },

  // Merges `patch` into the save (one level deep for the nested looks) and stores it.
  set(patch) {
    for (const [k, v] of Object.entries(patch)) {
      this.data[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...this.data[k], ...v } : v;
    }
    try {
      localStorage.setItem(IDB_SAVE_KEY, JSON.stringify(this.data));
    } catch (e) { /* storage blocked: play on unsaved */ }
  },

  // Start over: everything back to the first screen.
  clear() {
    const last = this.data.lastDance;
    this.data = this.fresh();
    this.set({ lastDance: last });   // Start over still dances a different audition routine
  },
};
