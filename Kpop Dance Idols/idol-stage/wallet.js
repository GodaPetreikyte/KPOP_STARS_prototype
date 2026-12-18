// wallet.js — coins on screen: the coin pills (hub, map, wardrobe), what they are for (a tap opens a picture
// explainer: a show wins fans, new fans bring coins, coins buy clothes; the fans stay in the fan club,
// fandom.js), counting up what a concert earned when the pills next show, and the hint when a piece costs
// more coins than there are. A pill is a .wallet button; [data-w=coins] (and the hub's fan club card's
// [data-w=fans]) hold the numbers that count up.

const IS_WALLET = {
  countSec: 1.2,      // a count-up's length
  hintSec: 3,         // the "not enough coins" hint's time on screen
  heart: 'live-show/assets/emotes/heart.png',
  coin: 'tour-loop/assets/ui/coin.webp',
  show: 'live-show/assets/emotes/mic.png',
  clothes: 'tour-loop/assets/ui/looks.webp',
};

function isFmt(n) { return Math.round(n).toLocaleString('en'); }

const IsWallet = {
  gained: null,       // { fans, coins } from the last concert, not yet counted up on a pill

  init() {
    for (const b of document.querySelectorAll('.wallet')) b.onclick = (e) => { e.stopPropagation(); TlAudio.sfxTap(); this.explain(); };
  },

  // A concert's earnings: the pills count them up the next time they render.
  gain(fans, coins) {
    const g = this.gained || { fans: 0, coins: 0 };
    this.gained = { fans: g.fans + fans, coins: g.coins + coins };
  },

  // Every pill's numbers; with something gained, those in `root` count up to them with a "+N" tag.
  render(root) {
    const d = IsSave.d;
    const g = this.gained;
    const els = [...document.querySelectorAll('[data-w]')];
    const live = g && root ? [...root.querySelectorAll('[data-w]')] : [];
    for (const el of els) {
      const to = d[el.dataset.w];
      if (!live.includes(el)) { el.textContent = isFmt(to); continue; }
      const add = g[el.dataset.w];
      this.countUp(el, to - add, to);
      if (add > 0) this.plusTag(el, `+${isFmt(add)}`);
    }
    if (live.length) {
      this.gained = null;
      setTimeout(() => TlAudio.sfxCoin(), 250);
    }
  },

  countUp(el, from, to, sec = IS_WALLET.countSec, prefix = '') {
    // performance.now() each frame: a frame's own timestamp can be from before t0
    const t0 = performance.now();
    const step = () => {
      if (!el.isConnected) return;
      const k = Math.min(1, Math.max(0, (performance.now() - t0) / (sec * 1000)));
      el.textContent = prefix + isFmt(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = prefix + isFmt(from);
    requestAnimationFrame(step);
    // the end number for sure, if frames stall (a hidden tab)
    setTimeout(() => { if (el.isConnected) el.textContent = prefix + isFmt(to); }, sec * 1000 + 100);
  },
  plusTag(el, text) {
    const tag = document.createElement('b');
    tag.className = 'walletPlus';
    tag.textContent = text;
    el.parentElement.append(tag);
    tag.style.left = `${el.offsetLeft + el.offsetWidth / 2}px`;
    tag.addEventListener('animationend', () => tag.remove(), { once: true });
  },

  // The picture explainer: what the player has, and how a show turns into clothes.
  explain() {
    const d = IsSave.d;
    const W = IS_WALLET;
    TlUI.popup(`<div class="title">Coins</div>
      <div class="wlHave">
        <div class="wlBig"><img src="${W.coin}" alt=""><b>${isFmt(d.coins)}</b><small>coins</small></div>
      </div>
      <div class="wlChain">
        <div class="wlStep"><img src="${W.show}" alt=""><small>Dance a show</small></div><i>&#10140;</i>
        <div class="wlStep"><img src="${W.heart}" alt=""><small>Win fans</small></div><i>&#10140;</i>
        <div class="wlStep"><img src="${W.coin}" alt=""><small>Get coins</small></div><i>&#10140;</i>
        <div class="wlStep"><img src="${W.clothes}" alt=""><small>Buy clothes</small></div>
      </div>
      <div class="wlRate"><img src="${W.show}" alt="">= <img src="${W.coin}" alt="">${IS_ECON.showFee}+ &middot; <img src="${W.heart}" alt="">100 = <img src="${W.coin}" alt="">${IS_ECON.per100} &middot; &#9733; = <img src="${W.coin}" alt="">${IS_ECON.newStar}</div>
      <p class="wlKeep">Fans are never spent: they stay in your fan club!</p>
      <div class="popBtns"><button class="btn" id="wlOk">OK!</button></div>`, { wlOk: () => TlUI.closePopup() });
  },

  // A piece costs more than there is: a bubble under the coin pill says where coins come from.
  poor(pill, price) {
    pill.querySelector('.walletHint')?.remove();
    const hint = document.createElement('div');
    hint.className = 'walletHint';
    hint.innerHTML = `Need <img src="${IS_WALLET.coin}" alt="">${isFmt(price - IsSave.d.coins)} more!<small>Win <img src="${IS_WALLET.heart}" alt=""> fans at concerts</small>`;
    pill.append(hint);
    setTimeout(() => hint.remove(), IS_WALLET.hintSec * 1000);
  },
};
