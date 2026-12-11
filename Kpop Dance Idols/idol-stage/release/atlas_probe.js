// atlas_probe.js: lists the atlas regions the concert-only build's girls can draw, for prep_assets.py's atlas_keep.json.
// Run it in the page (idol-stage.html?concertonly&timer, after the scripts): it waits for the first song's looks,
// dresses the group in each of IS_TEST_RUN.sets in turn, and pushes "REGIONS [...]" to window.__log (the headless
// probe page prints __log). Regions of retextured pieces (the looks' own images, UVs 0..1) are left out: they never
// sample the atlas. Re-run it when the sets, the accessories or the rig change, and save the list as atlas_keep.json.
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  while (!(typeof IsTestRun !== 'undefined' && IsTestRun.song > 0 && TlIdols.list[2]?.wc?.skeleton)) await wait(100);
  await wait(500);
  const names = new Set();
  const collect = () => {
    for (const d of TlIdols.list) {
      const sk = d.wc.skeleton;
      const add = (skin) => {
        if (!skin) return;
        for (const e of skin.getAttachments()) {
          const a = e.attachment;
          const regs = a.sequence ? a.sequence.regions : a.region ? [a.region] : [];
          for (const r of regs) if (r && !(r.u === 0 && r.v === 0 && r.u2 === 1 && r.v2 === 1)) names.add(r.name);
        }
      };
      add(sk.skin); add(sk.data.defaultSkin);
    }
  };
  collect();
  for (let k = 0; k < 4; k++) { await IsTestRun.dress(); await wait(300); collect(); }
  __log.push('REGIONS ' + JSON.stringify([...names].sort()));
})();
