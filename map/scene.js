// map/scene.js — MapScene: the city illustration (inline SVG, placeholder art) behind the gig spots. The sky, land
// and sea reach past the 1600×1000 view box (overflow visible), so any screen shape is filled, not letterboxed.

const MAP_THEMES = {
  harbor: { sky: ['#8fd3ff', '#ffd6f0'], hill: ['#9be38f', '#5fc27a'], far: '#b9a8ff', sea: ['#4fb6ff', '#2f7fe0'], sun: '#fff1a8' },
  candy:  { sky: ['#ffc4e6', '#ffe9c4'], hill: ['#ff9fd0', '#e86fb0'], far: '#ffd0a8', sea: ['#c69bff', '#9b6bff'], sun: '#fff1a8' },
  snow:   { sky: ['#2a2f7a', '#7b6fd8'], hill: ['#f4fbff', '#c9dcff'], far: '#8fa0e8', sea: ['#9fd0ff', '#6f9fe8'], sun: '#fffbe0' },
};

const MapScene = {
  build(scene, city) {
    const t = MAP_THEMES[city.theme] || MAP_THEMES.harbor;
    scene.className = 'map-scene theme-' + city.theme;
    scene.innerHTML = `
<svg class="map-svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient>
    <linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="760" x2="0" y2="1000"><stop offset="0" stop-color="${t.sea[0]}"/><stop offset="1" stop-color="${t.sea[1]}"/></linearGradient>
    <linearGradient id="hill" gradientUnits="userSpaceOnUse" x1="0" y1="420" x2="0" y2="1000"><stop offset="0" stop-color="${t.hill[0]}"/><stop offset="1" stop-color="${t.hill[1]}"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${t.sun}"/><stop offset="1" stop-color="${t.sun}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="-3200" y="-3000" width="8000" height="7000" fill="url(#sky)"/>
  <circle cx="1320" cy="150" r="150" fill="url(#sun)"/>
  <g class="clouds" fill="#fff" opacity=".85">
    <g class="cloud c1"><ellipse cx="260" cy="150" rx="90" ry="34"/><ellipse cx="320" cy="130" rx="60" ry="40"/><ellipse cx="210" cy="140" rx="50" ry="30"/></g>
    <g class="cloud c2"><ellipse cx="900" cy="110" rx="80" ry="28"/><ellipse cx="950" cy="95" rx="50" ry="32"/></g>
  </g>
  <g id="land"><path d="M0 430 Q200 300 420 400 T860 380 T1300 360 T1600 400 V4000 H0Z" fill="${t.far}" opacity=".75"/>
  <path d="M0 520 Q300 420 620 500 T1200 470 T1600 520 V4000 H0Z" fill="url(#hill)"/>
  <path d="M0 760 Q400 700 800 760 T1600 750 V4000 H0Z" fill="url(#sea)"/>
  <g class="waves" stroke="#fff" stroke-width="6" fill="none" opacity=".6" stroke-linecap="round">
    <path d="M80 840 q30 -18 60 0 t60 0"/><path d="M520 900 q30 -18 60 0 t60 0"/><path d="M1000 830 q30 -18 60 0 t60 0"/><path d="M1380 910 q30 -18 60 0 t60 0"/>
  </g>
  ${city.theme === 'snow' ? '<g fill="#fff" opacity=".9" class="flakes"><circle cx="200" cy="300" r="5"/><circle cx="700" cy="200" r="4"/><circle cx="1100" cy="320" r="6"/><circle cx="1450" cy="250" r="4"/><circle cx="400" cy="120" r="5"/></g>' : ''}
  <g class="pier"><rect x="-10" y="905" width="560" height="40" rx="10" fill="#c98b5a"/><rect x="-10" y="905" width="560" height="12" rx="6" fill="#e3a978"/>
    <rect x="40" y="940" width="22" height="70" fill="#8a5a36"/><rect x="250" y="940" width="22" height="70" fill="#8a5a36"/><rect x="470" y="940" width="22" height="70" fill="#8a5a36"/></g></g>
  <!-- The board keeps 16:10; mirrored copies of the land fill the screen past its left and right edges -->
  <use href="#land" transform="scale(-1 1)"/><use href="#land" transform="translate(3200 0) scale(-1 1)"/>
  <path class="road" d="${MapScene.roadPath()}" fill="none" stroke="#fff" stroke-width="22" stroke-dasharray="2 34" stroke-linecap="round" opacity=".85"/>
</svg>`;
  },

  // Dotted road through the gig spots (spot coordinates are % of the map).
  roadPath() {
    const pts = GAME_DATA.mapSpots.map(([x, y]) => [x * 16, y * 10]);
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      d += ` C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
    }
    return d;
  },
};
