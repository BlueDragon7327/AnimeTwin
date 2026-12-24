/* Progressive enhancements for AnimeTwin */
(() => {
  const mediaCache = new Map();
  const originalBuildCard = buildCard;
  let toastTimer;
  function notify(message) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    el.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 2600);
  }
  buildCard = function(m, opts = {}) {
    const id = Number(m.id || m.anilistId);
    mediaCache.set(id, m);
    const saved = getMyList().some(x => Number(x.id || x.anilistId) === id);
    const html = originalBuildCard(m, opts);
    return html.replace('<article class="cozy-card"', '<article tabindex="0" role="button" class="cozy-card"')
      .replace('<div class="card-play-pill">', `<button class="quick-save ${saved ? 'saved' : ''}" data-save="${id}" title="${saved ? 'Remove from library' : 'Save to Plan to Watch'}" aria-label="${saved ? 'Remove from library' : 'Save to Plan to Watch'}">${saved ? '✓' : '+'}</button><div class="card-play-pill">`);
  };
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-save]');
    if (!btn) return;
    e.stopPropagation();
    e.preventDefault();
    const id = Number(btn.dataset.save);
    const saved = getMyList().some(x => Number(x.id || x.anilistId) === id);
    if (saved) {
      saveMyList(getMyList().filter(x => Number(x.id || x.anilistId) !== id));
    } else {
      const m = mediaCache.get(id);
      if (!m) return;
      setMyListStatus({ ...m, id, cover: m.cover || m.poster }, 'Plan to Watch');
    }
    document.querySelectorAll(`[data-save="${id}"]`).forEach(b => {
      b.classList.toggle('saved', !saved);
      b.textContent = saved ? '+' : '✓';
      b.title = saved ? 'Save to Plan to Watch' : 'Remove from library';
      b.setAttribute('aria-label', b.title);
    });
    notify(saved ? 'Removed from library' : 'Saved to Plan to Watch');
    if (state.mode === 'mylist') refreshStage();
  }, true);
  document.addEventListener('keydown', e => {
    const card = e.target.closest('.cozy-card');
    if (card && e.target === card && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openAnimeDrawer(Number(card.dataset.id));
    }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.querySelector('.theater-backdrop.open')) {
      e.preventDefault();
      document.getElementById('omniSearch').focus();
    }
  });
  document.getElementById('homeBrand').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); }
  });

  // Add scrolling controls to each discovery shelf.
  const stage = document.getElementById('stage');
  let libraryQuery = '', librarySort = 'recent';
  function decorate() {
    stage.querySelectorAll('.shelf').forEach(shelf => {
      const head = shelf.querySelector('.shelf-head');
      const rail = shelf.querySelector('.shelf-rail');
      if (!head || !rail || head.querySelector('.shelf-tools')) return;
      const tools = document.createElement('div');
      tools.className = 'shelf-tools';
      tools.innerHTML = '<button class="rail-arrow" aria-label="Scroll left">‹</button><button class="rail-arrow" aria-label="Scroll right">›</button>';
      tools.children[0].onclick = () => rail.scrollBy({left:-rail.clientWidth * .8, behavior:'smooth'});
      tools.children[1].onclick = () => rail.scrollBy({left:rail.clientWidth * .8, behavior:'smooth'});
      head.append(tools);
    });
    if (state.mode !== 'mylist') return;
    const grid = stage.querySelector('.anime-grid');
    const ribbon = stage.querySelector('.filter-ribbon');
    if (!ribbon || stage.querySelector('.library-tools')) return;
    const tools = document.createElement('div');
    tools.className = 'library-tools';
    tools.innerHTML = '<input aria-label="Filter library" placeholder="Filter your library…"><select aria-label="Sort library"><option value="recent">Recently added</option><option value="title">Title A–Z</option></select>';
    ribbon.after(tools);
    const input = tools.querySelector('input'), select = tools.querySelector('select');
    input.value = libraryQuery;
    select.value = librarySort;
    function apply() {
      libraryQuery = input.value;
      librarySort = select.value;
      if (!grid) return;
      const cards = [...grid.querySelectorAll('.cozy-card')];
      cards.forEach(c => c.hidden = !c.querySelector('.card-title').textContent.toLowerCase().includes(libraryQuery.toLowerCase().trim()));
      if (librarySort === 'title') cards.sort((a,b) => a.querySelector('.card-title').textContent.localeCompare(b.querySelector('.card-title').textContent));
      else cards.sort((a,b) => getMyList().findIndex(x => Number(x.id || x.anilistId) === Number(a.dataset.id)) - getMyList().findIndex(x => Number(x.id || x.anilistId) === Number(b.dataset.id)));
      cards.forEach(c => grid.append(c));
    }
    input.addEventListener('input', apply);
    select.addEventListener('change', apply);
    apply();
  }
  // Observe only direct stage replacements, keeping decoration idempotent.
  new MutationObserver(decorate).observe(stage, {childList:true});
  decorate();

  const popover = document.getElementById('vibePopover');
  const backup = document.createElement('div');
  backup.className = 'vibe-row';
  backup.innerHTML = '<button class="step-btn" id="importBackupBtn">Import backup</button><input type="file" accept=".json,application/json" hidden>';
  popover.append(backup);
  const file = backup.querySelector('input');
  backup.querySelector('button').onclick = () => file.click();
  file.onchange = async () => {
    try {
      const data = JSON.parse(await file.files[0].text());
      if (!Array.isArray(data.myList) || !Array.isArray(data.continueWatching)) throw new Error('Invalid backup');
      const valid = x => x && Number.isSafeInteger(Number(x.id || x.anilistId)) && Number(x.id || x.anilistId) > 0 && typeof x.title === 'string';
      // Merge by ID so importing never discards existing entries.
      const merge = (incoming, existing) => [...new Map([...existing, ...incoming].filter(valid).map(x => [Number(x.id || x.anilistId), x])).values()];
      saveMyList(merge(data.myList, getMyList()));
      saveContinue(merge(data.continueWatching, getContinue()));
      if (data.annotations && typeof data.annotations === 'object' && !Array.isArray(data.annotations)) {
        const current = JSON.parse(localStorage.getItem('hugo_annotations') || '{}');
        for (const [id, entry] of Object.entries(data.annotations)) {
          if (/^[0-9]+$/.test(id) && entry && typeof entry.notes === 'string') current[id] = {notes:entry.notes, rating:String(entry.rating || '')};
        }
        localStorage.setItem('hugo_annotations', JSON.stringify(current));
      }
      popover.classList.remove('open');
      refreshStage();
      notify('Backup imported');
    } catch { notify('Could not import that backup'); }
    file.value = '';
  };
  document.getElementById('clearHistoryBtn').addEventListener('click', () => notify('Watch history cleared'));
  document.querySelectorAll('.theme-dot').forEach(d => d.classList.toggle('active', d.dataset.theme === state.theme));
  document.querySelectorAll('[data-dlang]').forEach(b => b.classList.toggle('active', b.dataset.dlang === state.language));
})();

/* Personal notes and ratings */
(() => {
  const key = 'hugo_annotations';
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
  const write = value => localStorage.setItem(key, JSON.stringify(value));
  const originalPopulate = populateTheaterDrawer;
  populateTheaterDrawer = function(media) {
    originalPopulate(media);
    const parent = document.querySelector('.theater-info-card > div');
    document.getElementById('personalNotes')?.remove();
    const box = document.createElement('section');
    box.id = 'personalNotes';
    box.className = 'personal-notes';
    box.innerHTML = '<h3>Personal notes</h3><label>Your rating <select aria-label="Your rating"><option value="">Unrated</option></select></label><textarea aria-label="Private notes" placeholder="Add a reminder or thoughts about this title…" rows="3"></textarea><small>Saved on this device</small>';
    const rating = box.querySelector('select'), notes = box.querySelector('textarea');
    for (let n=1; n<=10; n++) rating.add(new Option(n + ' / 10', String(n)));
    const entry = read()[media.id] || {};
    rating.value = entry.rating || '';
    notes.value = entry.notes || '';
    function save() {
      const all = read();
      all[media.id] = { rating:rating.value, notes:notes.value };
      write(all);
    }
    rating.addEventListener('change', save);
    notes.addEventListener('input', save);
    parent.append(box);
  };
  const originalSpotlight = renderSpotlight;
  renderSpotlight = function(media) {
    originalSpotlight(media);
    const actions = document.querySelector('.spotlight-actions');
    if (!actions) return;
    const button = document.createElement('button');
    button.className = 'btn-big btn-soft';
    function update() {
      const saved = getMyList().some(x => Number(x.id || x.anilistId) === Number(media.id));
      button.textContent = saved ? '✓ In library' : '+ Add to library';
      button.setAttribute('aria-pressed', String(saved));
    }
    update();
    button.onclick = () => {
      const saved = getMyList().some(x => Number(x.id || x.anilistId) === Number(media.id));
      if (saved) saveMyList(getMyList().filter(x => Number(x.id || x.anilistId) !== Number(media.id)));
      else setMyListStatus(media, 'Plan to Watch');
      update();
    };
    actions.append(button);
  };
})();


document.addEventListener('keydown', e => {
  const modal = document.querySelector('.theater-backdrop.open .theater-sheet');
  if (!modal || e.key !== 'Tab') return;
  const items = [...modal.querySelectorAll('button:not(:disabled),select,textarea,input,a[href],iframe,[tabindex="0"]')].filter(el => el.getClientRects().length);
  if (!items.length) return;
  if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
});

