// shared/nav.js — Nav.go(page, params): the only way to change page.
// Carries the save in the hash because Firefox gives each file:// page its own storage.
const Nav = {
  leaving: false,
  go(page, params) {
    if (Nav.leaving) return;
    Nav.leaving = true;
    Save.write();
    const kept = {};   // null / undefined params are left out
    if (params) for (const k of Object.keys(params)) if (params[k] !== null && params[k] !== undefined) kept[k] = params[k];
    const qs = Object.keys(kept).length ? '?' + new URLSearchParams(kept).toString() : '';
    const hash = '#save=' + encodeURIComponent(JSON.stringify(Save.data));
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = page + qs + hash; }, 220); // short fade, a tuning guess
  },
  param(name) { return new URLSearchParams(location.search).get(name); },
};
