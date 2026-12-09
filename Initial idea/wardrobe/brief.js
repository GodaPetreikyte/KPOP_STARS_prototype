// wardrobe/brief.js — ComebackBrief: the card shown when the trio arrives in the wardrobe for a gig. It names the
// comeback (concept), shows its theme chips big, the song and the venue, and asks the child to dress the trio for
// it (Style ★ → bigger score). No reading needed: the voice line says it.

const ComebackBrief = {
  // gig: the gig; onDone: called when the card closes.
  open(gig, onDone) {
    const song = Progress.song(gig.song);
    const box = UI.el('div', 'brief');
    box.style.setProperty('--c', gig.color);
    box.appendChild(UI.el('div', 'brief-tag', { text: 'COMEBACK' }));
    box.appendChild(UI.el('div', 'brief-concept', { text: gig.concept }));
    const chips = UI.el('div', 'brief-chips');
    for (const v of gig.vibe) chips.appendChild(UI.vibeChip(v));
    box.appendChild(chips);
    box.appendChild(UI.el('div', 'brief-info', null,
      UI.el('span', 'brief-venue', { text: gig.icon + ' ' + gig.name }), UI.el('span', 'brief-song', { text: '♪ ' + song.title })));
    box.appendChild(UI.el('div', 'brief-goal', { text: '👗 → ★★★★★' }));
    let pop = null;
    const ok = UI.tap(UI.el('button', 'big-btn green pulse', { 'data-say': 'Let’s get dressed!', 'aria-label': 'OK', text: '✔' }), () => { pop.close(); });
    box.appendChild(ok);
    pop = UI.popup(box, { closable: false, cls: 'popup-brief', onClose: onDone });
    Sfx.fanfare();
    UI.say('New comeback: ' + gig.concept + '! Dress the trio for the theme!');
  },
};
