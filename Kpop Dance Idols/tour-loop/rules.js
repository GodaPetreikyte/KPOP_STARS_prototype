// rules.js — the loop's rules, ported from the Unity project so screens read answers instead of deciding:
// ConcertSchedule (city + theme), ConcertReadiness (idol 0-3, theme, routine, concert ready),
// RoutineSlotRules and DanceLessonRules (unlocks by the song's level). (The Live Show's hype is the meter
// in showui.js, from idol-debut.)
// Pure: no DOM. (Dance Practice's drawing and scoring are move-sketch's, loaded by path.)

const TlRules = {
  // --- ConcertSchedule
  // A theme per city, none twice in a tour; the first city avoids the theme the last tour ended on.
  pickThemes(avoidFirst) {
    const ids = Object.keys(TL_THEMES);
    const n = TL_TOUR_CITIES;
    for (let i = 0; i < n; i++) {
      const j = i + Math.floor(Math.random() * (ids.length - i));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    if (ids[0] === avoidFirst && ids.length > n) {
      const j = n + Math.floor(Math.random() * (ids.length - n));
      [ids[0], ids[j]] = [ids[j], ids[0]];
    }
    return ids.slice(0, n);
  },
  concert(save) {
    const i = Math.min(save.tour.done, TL_TOUR_CITIES - 1);
    const tour = TL_TOURS[(save.tour.index || 0) % TL_TOURS.length];
    const themeId = save.tour.themes[i];
    const c = tour.cities[i];
    return { cityIndex: i, tour, city: c.name, banner: `tour-loop/assets/city/${c.banner}.webp`, themeId, theme: TL_THEMES[themeId] };
  },

  // --- wardrobe
  item(cat, id) { return id ? TL_LOOKS[cat].find((it) => it.id === id) || null : null; },
  itemMatches(item, theme) { return !!item && theme.families.some((f) => item.id.startsWith(f + '_')); },
  wearsTheme(save, idolId, theme) {
    const look = save.looks[idolId];
    return ['hair', 'makeup', 'outfit'].some((c) => this.itemMatches(this.item(c, look[c]), theme));
  },

  // --- RoutineSlotRules
  slotCount(save) {
    let n = 0;
    for (const u of TL_SLOT_UNLOCKS) if (save.learned.length >= u.learned) n = u.slots;
    return n;
  },
  nextSlotNeed(save) {
    const u = TL_SLOT_UNLOCKS.find((x) => save.learned.length < x.learned);
    return u || null;
  },

  // --- ConcertReadiness (a snapshot: build it again after a change)
  readiness(save) {
    const { theme } = this.concert(save);
    const idols = TL_IDOLS.map((def) => {
      const s = save.prep.styled[def.id];
      const n = (s.hair ? 1 : 0) + (s.makeup ? 1 : 0) + (s.outfit ? 1 : 0);
      return { ...s, n, ready: n === 3, themed: this.wearsTheme(save, def.id, theme) };
    });
    const slots = this.slotCount(save);
    const filled = save.prep.routine.slice(0, slots).filter((m) => m && save.learned.includes(m)).length;
    const allReady = idols.every((i) => i.ready);
    const routineDone = slots > 0 && filled === slots;
    return {
      idols, slots, filled, allReady, routineDone,
      stageReady: idols.filter((i) => i.ready).length,
      themed: idols.filter((i) => i.themed).length,
      hasMoves: slots > 0,
      concertReady: allReady && routineDone,
    };
  },

  // --- DanceLessonRules
  lessonUnlocked(lesson, level) { return level >= TL_SONGS[lesson.song].level; },
  lessonNew(lesson, save) { return this.lessonUnlocked(lesson, save.level) && !save.seenLessons.includes(lesson.id); },
  hasNewLesson(save) { return TL_LESSONS.some((l) => this.lessonNew(l, save)); },
  songChoices(level) {
    const seen = new Set();
    const out = [];
    for (const l of TL_LESSONS) {
      if (seen.has(l.song)) continue;
      seen.add(l.song);
      out.push({ id: l.song, song: TL_SONGS[l.song], unlocked: level >= TL_SONGS[l.song].level });
    }
    return out;
  },
  // What a level opens, for the level-up popup.
  unlocksAtLevel(level) {
    return TL_LESSONS.filter((l) => TL_SONGS[l.song].level === level).map((l) => ({ lesson: l, song: TL_SONGS[l.song] }));
  },
};
