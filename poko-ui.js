'use strict';

const strokes = {
  home: '<path d="m3 11 9-7 9 7M5 10v10h14V10m-9 10v-6h4v6"/>',
  pokemon: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h6m5 0h6"/><circle cx="12" cy="12" r="2.5"/>',
  habitat: '<path d="M12 21v-7M12 16C6 16 3 12 3 6c6 0 9 4 9 8m0 0c0-6 4-10 9-10 0 6-3 10-9 10"/>',
  accessory: '<path d="M12 3c1.2 5.3 3.7 7.8 9 9-5.3 1.2-7.8 3.7-9 9-1.2-5.3-3.7-7.8-9-9 5.3-1.2 7.8-3.7 9-9Z"/>',
  material: '<path d="M4 10h16l-1.5 10h-13L4 10Zm3-1c0-3 2-5 5-5s5 2 5 5M3 10h18m-12 4v2m6-2v2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  settings: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="var(--icon-fill, #fffdf5)"/><circle cx="15" cy="12" r="2" fill="var(--icon-fill, #fffdf5)"/><circle cx="10" cy="17" r="2" fill="var(--icon-fill, #fffdf5)"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.3 5.7L8 16l2.3-5.7L16 8Z" fill="currentColor" stroke-width="1.2"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  morning: '<path d="M3 17h18M7 14a5 5 0 0 1 10 0m-5-9V3M5 7l2 2m12-2-2 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  evening: '<path d="M3 17h18M7 14a5 5 0 0 1 10 0m-5-11v4M5 8l2 2m12-2-2 2M6 21h12"/>',
  moon: '<path d="M20.5 15A8.7 8.7 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z"/>',
  cloud: '<path d="M6 18a4 4 0 1 1 1-7.9 5.5 5.5 0 0 1 10.5.9 3.5 3.5 0 1 1 0 7H6Z"/>',
  rain: '<path d="M5 14a3.5 3.5 0 1 1 1-6.9A5.2 5.2 0 0 1 16 8a3 3 0 1 1 1 6H5Zm3 3-1 3m6-3-1 3m6-3-1 3"/>',
  snow: '<path d="M12 3v18m-8-4L20 7M4 7l16 10M9 4l3 3 3-3m-6 16 3-3 3 3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2m0 3h.01"/>',
  flag: '<path d="M5 21V4m0 1c5-4 8 4 14 0v10c-6 4-9-4-14 0"/>',
  link: '<path d="M13 5h6v6m0-6-8 8m6 1v5H5V7h5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/>',
  upload: '<path d="M12 15V3m-5 5 5-5 5 5M5 16v4h14v-4"/>',
};

function icon(name, extra = '') {
  return `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${strokes[name]}</svg>`;
}

const number = new Intl.NumberFormat('ja-JP');
const external = (url, label = '攻略') => `<a class="text-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('link')}</a>`;
const catalogLabel = c => c === 'material' ? 'アイテム' : cat[c].name;
const bar = p => `<div class="bar" aria-hidden="true"><i style="width:${p}%"></i></div>`;
const empty = message => `<p class="empty">${esc(message)}</p>`;

function art(x, eager = false) {
  const remote = externalImage(x);
  const local = state.photos[x.id];
  const usePhoto = !(['pokemon', 'habitat'].includes(x.c) && remote) &&
    /^data:image\/(jpeg|png|webp);base64,/.test(local);
  const url = usePhoto ? local : remote;
  const model = x.c === 'pokemon' && pokemonMeta.get(x.name);
  const alternate = model && !String(model[2]).startsWith('female/') ? pokeArtRoot + 'other/home/' + model[2] + '.png' : '';
  return (url ? `<img src="${esc(url)}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" data-fallback="${esc(alternate)}">` : '') +
    `<span class="art-fallback" ${url ? 'hidden' : ''}>${icon(x.c)}</span>`;
}

function picture(url, category) {
  return (url ? `<img src="${esc(url)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback="">` : '') +
    `<span class="art-fallback" ${url ? 'hidden' : ''}>${icon(category)}</span>`;
}

function sectionHead(title, action = '') {
  return `<div class="sectionhead"><h2>${title}</h2>${action}</div>`;
}

function renderNav() {
  const nav = $('nav');
  if (!nav.children.length) {
    nav.innerHTML = ['home', ...Object.keys(cat)].map(c => `
      <button data-nav="${c}"><span class="nav-mark">${icon(c)}</span><span>${c === 'home' ? 'ホーム' : catalogLabel(c)}</span></button>`).join('');
  }
  for (const button of nav.children) {
    if (button.dataset.nav === tab) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

const views = new Map();

function navigate(next, mode) {
  const previous = tab;
  const y = window.scrollY;
  if (tab === 'pokemon') advancedFilters = Boolean(document.querySelector('.advanced-filters')?.open);
  views.set(tab, { filter, query, y });
  tab = next;
  const saved = views.get(next);
  filter = mode ?? saved?.filter ?? 'all';
  query = mode ? '' : saved?.query ?? '';
  bulk = false;
  selected.clear();
  render();
  window.scrollTo(0, mode ? 0 : saved?.y ?? 0);
  if (previous !== next) animateView($('screen'));
}

function animateView(element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate([{ opacity: 0.55, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
    { duration: 190, easing: 'ease-out' });
}

function stampProgress(total) {
  return `<div class="trail-meter" role="progressbar" aria-label="ポケモンコンプリート率" aria-valuenow="${total.p}">
    ${Array.from({ length: 20 }, (_, i) => `<span><i style="width:${Math.min(100, Math.max(0, (total.p - i * 5) * 20))}%"></i></span>`).join('')}
  </div>`;
}

function home() {
  const total = progress(scopedPokemon());
  const ranks = ranking();
  const next = { registered: 0, ready: 0, needed: 0, unknown: 0 };
  for (const p of missingPokemon()) next[classify(p)]++;
  const targets = targetPokemon();
  const list = shopping();
  const statuses = [
    ['registered', 'pin', '登録済み生息地'],
    ['ready', 'check', '必要品準備済み'],
    ['needed', 'material', '準備が必要'],
    ['unknown', 'help', '特殊・未確認'],
  ];
  return `
    <section class="hero">
      <div class="hero-copy">
        <h2>ポケモンコンプリート</h2>
        <div class="hero-value"><span id="heroPercent">${total.p}</span><small>%</small></div>
        ${stampProgress(total)}
        <p><b>${total.n}</b> / ${total.t} 匹発見 <span>・</span> 残り ${total.t - total.n} 匹</p>
      </div>
    </section>
    <section class="home-next">
      ${sectionHead('次に出会うポケモン', `<button class="quiet" data-jump="missing">未発見一覧${icon('chevron')}</button>`)}
      <div class="status-grid">${statuses.map(([k, i, label]) => `<button class="status-tile ${k}" data-jump="${k}">
        <span class="status-icon">${icon(i)}</span><span class="status-label">${label}</span>
        <strong>${next[k]}<small> 匹</small></strong>${icon('chevron', 'status-arrow')}
      </button>`).join('')}</div>
    </section>
    <button class="optcard" data-optimize="1">
      <span class="compass-mark">${icon('compass')}</span>
      <span><b>コンプリート最適化</b><small>出現条件と手持ちから探索順を決める</small></span>${icon('chevron')}
    </button>
    <p class="notice home-note">所持数未入力は準備未確認です。出現条件と生息地の空きは個別に確認できます。</p>
    <div class="home-body">
      <section class="recommend">
        ${sectionHead('おすすめ生息地', `<button class="quiet" data-jump="rank">全件${icon('chevron')}</button>`)}
        <div class="ranklist">${ranks.length ? ranks.slice(0, 6).map(r => rankCard(r)).join('') : empty('未発見対象の生息地はありません')}</div>
      </section>
      <div class="home-aside">
        <section>
          ${sectionHead('次の目標', `<button class="quiet" data-jump="target">一覧${icon('chevron')}</button>`)}
          <div class="ledger">${targets.length ? targets.slice(0, 8).map(p => monButton(p, false)).join('') : empty('ポケモンの詳細から目標を登録できます')}</div>
        </section>
        <button class="shopcard" data-shop="1">
          <span class="status-icon">${icon('material')}</span><span><b>作成・買い物リスト</b><small>不足・未入力 ${list.items.filter(x => x.need > 0).length} 種類</small></span>
          <strong>${Object.values(state.plan).filter(Boolean).length} 件</strong>${icon('chevron')}
        </button>
        <section>
          ${sectionHead('図鑑の達成率')}
          <div class="ledger catalog-ledger">${Object.keys(cat).map(c => {
            const p = progress(c === 'pokemon' ? scopedPokemon() : rows(c));
            return `<button data-nav="${c}" class="catalog-progress tint-${c}">
              <span class="status-icon">${icon(c)}</span><span><b>${catalogLabel(c)}</b><small>${p.n} / ${p.t}</small>${bar(p.p)}</span><strong>${p.p}%</strong>
            </button>`;
          }).join('')}</div>
        </section>
      </div>
    </div>
    <p class="notice home-foot">275種類の生息地の出現候補・条件を収録しています。</p>`;
}

function rankCard(r, step) {
  const m = habitatMeta.get(r.name);
  const status = step
    ? (r.registered ? '登録済み候補（空き要確認）' : '追加不足 ' + r.delta + '個 / 配置条件 ' + r.conditionsCount + '種') +
      (r.verified < r.mons.length ? ' ・ 条件未確認あり' : '')
    : r.registered ? '生息地登録済み' : r.ready ? '必要品準備済み' : r.missing.length + '種の不足・未入力 / 条件 ' + r.conditions.length;
  return `<article class="rank ${step ? 'route-step' : ''}">
    ${step ? `<span class="step-number" aria-label="優先順位 ${step}">${step}</span>` : ''}
    <button class="rankmain" data-recipe="${esc(r.name)}">
      <span class="thumb rankimg">${picture(m?.image, 'habitat')}</span>
      <span class="ranktext"><strong>${esc(r.name)}</strong><small>${esc(status)}</small>${step ? `<small class="rank-preview">${esc(r.mons.join('・'))}</small>` : ''}</span>
      <span class="gain">+${r.mons.length}<small> 匹</small></span>
    </button>
    ${step ? `<details class="step-mons" data-disclosure="route-step:${esc(r.name)}"><summary>出会えるポケモン ${r.mons.length} 匹</summary><div>${r.mons.map(name => `<button class="chip" data-pokemon="${esc(name)}">${esc(name)}</button>`).join('')}</div></details>` :
      `<p class="rank-mons">${esc(r.mons.join('・'))}</p>`}
    ${planButton(r.name)}
  </article>`;
}

function planButton(name) {
  const planned = Boolean(state.plan[name]);
  return `<button class="secondary planbtn ${planned ? 'chosen' : ''}" data-plan="${esc(name)}" aria-pressed="${planned}">
    ${icon(planned ? 'check' : 'plus')}${planned ? 'リスト追加済み' : '作成リストへ'}
  </button>`;
}

function filtersFor(c) {
  if (c === 'pokemon') return [
    ['all', 'すべて'], ['done', '発見済み'], ['missing', '未発見'],
    ['registered', '生息地登録済み'], ['ready', '準備済み'],
    ['needed', '準備が必要'], ['unknown', '特殊・未確認'], ['target', '目標'],
  ];
  return [['all', 'すべて'], ['done', cat[c].verb + '済み'], ['missing', '未' + cat[c].verb]];
}

let advancedFilters = false;

function filterButton([k, label]) {
  return `<button data-filter="${k}" aria-pressed="${filter === k}">${label}</button>`;
}

function collection() {
  if (tab === 'habitat' && filter === 'rank') return `
    ${sectionHead('おすすめ生息地', '<button class="secondary" data-filter="all">図鑑へ</button>')}
    <div class="ranklist ranked-page">${ranking().map(r => rankCard(r)).join('')}</div>`;
  const c = tab;
  return `<section class="catalog-head tint-${c}">
      <div class="sectionhead"><h2>${icon(c)}${catalogLabel(c)}図鑑</h2><button class="secondary" id="addBtn">${icon('plus')}追加</button></div>
      <div id="collectionProgress"></div>
    </section>
    <div class="controls">
      <label class="searchbox">${icon('search')}<input id="search" type="search" placeholder="名前・種類で検索" aria-label="図鑑検索" autocomplete="off" enterkeyhint="search" value="${esc(query)}"></label>
      <div class="collection-filter-row">
        <div class="filters" aria-label="表示する項目">${filtersFor(c).slice(0, 3).map(filterButton).join('')}</div>
        ${c === 'pokemon' ? `<button class="secondary" data-bulk="1" aria-pressed="${bulk}">${icon('check')}一括チェック</button>` : ''}
      </div>
      ${c === 'pokemon' ? `<details class="advanced-filters" ${advancedFilters || filtersFor(c).slice(3).some(([k]) => filter === k) ? 'open' : ''}>
        <summary>${icon('settings')}絞り込み・収録範囲</summary>
        <div class="filters" aria-label="出現条件で絞り込む">${filtersFor(c).slice(3).map(filterButton).join('')}</div>
        <fieldset class="scopebar"><legend>収録範囲</legend>${Object.entries(state.groups).map(([g, on]) => `<label><input type="checkbox" data-group="${esc(g)}" ${on ? 'checked' : ''}>${esc(g)}</label>`).join('')}</fieldset>
      </details>` : ''}
    </div>
    ${c === 'pokemon' ? '<div id="bulkActions" class="bulk-actions" hidden></div>' : ''}
    <p id="resultCount" class="result-count" aria-live="polite"></p>
    <div id="tiles" class="tiles tiles-${c}"></div>
    <div class="catalog-foot">
      ${c === 'material' ? '<p class="notice">275種類の生息地から必要品と配置条件を収録。チェックで入手・準備を記録できます。</p>' : ''}
      ${external(cat[c].source, '攻略・参考データ')}
    </div>`;
}

function updateCollectionProgress() {
  const target = $('collectionProgress');
  if (!target) return;
  const p = progress(tab === 'pokemon' ? scopedPokemon() : rows(tab));
  if (!target.children.length) {
    target.innerHTML = `<div class="collection-count"><span></span><strong></strong></div>${bar(p.p)}`;
  }
  target.querySelector('.collection-count > span').innerHTML = `${cat[tab].verb}済み <b>${p.n}</b> / ${p.t}`;
  target.querySelector('.collection-count > strong').textContent = p.p + '%';
  target.querySelector('.bar i').style.width = p.p + '%';
}

function matchesTile(x) {
  const done = isDone(x);
  const matched = filter === 'all' ||
    (filter === 'done' ? done : filter === 'missing' ? !done :
      filter === 'target' ? !done && state.targets[x.name] : !done && classify(x) === filter);
  if (!matched) return false;
  const searchable = (x.name + ' ' + x.sub).normalize('NFKC').toLowerCase();
  return searchable.includes(query.normalize('NFKC').toLowerCase().trim()) ||
    searchNorm(searchable).includes(searchNorm(query));
}

function stockInput(m) {
  return `<input class="stockinput" type="number" inputmode="numeric" min="0" max="99999" step="1" placeholder="未入力" aria-label="${esc(m.name)}の所持数" data-stock="${esc(m.key)}" value="${qtyOf(m.key) ?? ''}">`;
}

function tile(x) {
  const c = x.c;
  const done = isDone(x);
  const batch = bulk && c === 'pokemon';
  const pressed = batch ? selected.has(x.id) : done;
  const model = c === 'pokemon' ? pokemonMeta.get(x.name) : c === 'habitat' ? habitatMeta.get(x.name) : null;
  const num = c === 'pokemon' ? model?.[4] : model?.num;
  const group = c === 'pokemon' ? model?.[3] : model?.group;
  const m = c === 'material' ? materialMeta.get(x.name) : null;
  const auto = ['pokemon', 'habitat'].includes(c) && externalImage(x);
  const imgButton = auto ? '' : `<button class="icon-button" data-image="${esc(x.id)}" aria-label="${esc(x.name)}の画像を${state.photos[x.id] ? '変更' : '追加'}" title="${state.photos[x.id] ? '画像変更' : '画像を追加'}">${icon(state.photos[x.id] ? 'settings' : 'plus')}</button>`;
  const mainContent = `<span class="tile-art">${art(x)}${model ? `<span class="catalog-number">${esc(group)} · ${String(num).padStart(3, '0')}</span>` : ''}</span>
      <span class="tile-label"><strong>${esc(x.name)}</strong>${x.sub ? `<small>${esc(model ? x.sub.replace(/^[^#]+#\d+\s*(?:·\s*)?/, '') : x.sub)}</small>` : ''}</span>`;
  return `<article class="tile tint-${c} ${done ? 'done' : ''}" data-tile="${esc(x.id)}">
    <button class="tile-main" ${batch ? 'data-select' : 'data-entry'}="${esc(x.id)}" ${batch ? `aria-pressed="${pressed}"` : ''}>${mainContent}</button>
    <button class="tile-check" ${batch ? 'data-select' : 'data-toggle'}="${esc(x.id)}" aria-pressed="${pressed}" aria-label="${esc(x.name)}を${batch ? '一括選択' : cat[c].verb + '済みにする'}"><span>${icon('check')}</span></button>
    <div class="tile-tools">
      ${m && !m.condition ? `<label class="stocklabel">所持数${stockInput(m)}</label>` : ''}
      ${imgButton}${external(x.source)}
    </div>
  </article>`;
}

function tiles() {
  const element = $('tiles');
  if (!element) return;
  const items = (tab === 'pokemon' ? scopedPokemon() : rows(tab)).filter(matchesTile);
  $('resultCount').textContent = number.format(items.length) + ' 件';
  element.classList.toggle('is-bulk', bulk);
  element.innerHTML = items.length ? items.map(tile).join('') : empty('該当する項目がありません');
  updateBulk();
}

function updateBulk() {
  const holder = $('bulkActions');
  if (!holder) return;
  holder.hidden = !bulk;
  holder.innerHTML = bulk ? `<button class="quiet" data-bulk="1">終了</button>
    <button class="primary" data-applybulk="1" ${selected.size ? '' : 'disabled'}>${selected.size} 件を発見済みに</button>` : '';
}

let lastHomePercent;

function render() {
  renderNav();
  $('screen').innerHTML = tab === 'home' ? home() : collection();
  updateCollectionProgress();
  tiles();
  if (tab === 'home') animateHomeProgress();
}

function animateHomeProgress() {
  const label = $('heroPercent');
  const current = Number(label.textContent);
  const previous = lastHomePercent ?? current;
  lastHomePercent = current;
  if (current === previous || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const duration = 310;
  const start = performance.now();
  const frame = now => {
    if (!label.isConnected) return;
    const elapsed = Math.min(1, (now - start) / duration);
    label.textContent = Math.round(previous + (current - previous) * (1 - (1 - elapsed) ** 2));
    if (elapsed < 1) requestAnimationFrame(frame);
  };
  label.textContent = previous;
  requestAnimationFrame(frame);
  document.querySelectorAll('.trail-meter i').forEach((segment, i) => {
    segment.animate([{ width: Math.min(100, Math.max(0, (previous - i * 5) * 20)) + '%' },
      { width: segment.style.width }], { duration, easing: 'ease-out' });
  });
}

function updateTile(button, item) {
  const element = button.closest('.tile');
  if (!element || !matchesTile(item)) {
    render();
    return;
  }
  const done = isDone(item);
  element.classList.toggle('done', done);
  button.setAttribute('aria-pressed', String(done));
  if (done && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    button.firstElementChild.animate([{ scale: '.68' }, { scale: '1.16', offset: 0.66 }, { scale: '1' }],
      { duration: 260, easing: 'ease-out' });
  }
  updateCollectionProgress();
}

function monButton(p, withState = true) {
  return `<button class="monline ${isDone(p) ? 'done' : ''}" data-pokemon="${esc(p.name)}">
    <span class="thumb">${art(p)}</span><span class="monname">${esc(p.name)}
      ${withState ? `<small>${isDone(p) ? '発見済み' : '未発見'}</small>` : ''}</span>${icon(withState ? 'chevron' : 'flag')}</button>`;
}

function materialLine(r) {
  const m = materialByKey.get(r.key);
  if (!m) return '';
  const have = qtyOf(m.key);
  const okay = m.condition ? Boolean(state.done['material:' + m.name]) : have !== null && have >= r.qty;
  return `<div class="reqline" data-required="${r.qty}">
    <button class="req-item" data-material="${esc(m.name)}">
      <span class="thumb">${picture(m.image, 'material')}</span>
      <span><b>${esc(m.name)}</b><small class="requirement-state">${m.condition ? '配置条件' : stockStatus(have, r.qty)}</small></span>
    </button>
    <b class="req-qty">×${r.qty}</b>
    ${m.condition ? `<button class="secondary ${okay ? 'chosen' : ''}" data-condition="${esc(m.key)}" aria-pressed="${okay}">${okay ? icon('check') : '確認'}</button>` : stockInput(m)}
  </div>`;
}

function stockStatus(have, qty) {
  if (have === null) return '所持数未入力';
  return have >= qty ? '準備済み' : '不足 ' + (qty - have);
}

const timeIcons = { 朝: 'morning', 昼: 'sun', 夕: 'evening', 夜: 'moon' };
const weatherIcons = { 晴れ: 'sun', 曇り: 'cloud', 雨: 'rain', 雪: 'snow' };

function conditions(values, icons, fallback) {
  return (values.length ? values : ['未確認']).map(v => `<span>${icon(icons[v] ?? fallback)}${esc(v)}</span>`).join('');
}

function encounterMarkup(h, name) {
  const e = encounterData[h]?.[name];
  if (!e) return '<p class="notice">この組み合わせの出現条件は未確認です。</p>';
  return `<div class="encbox">
    <dl>
      <div><dt>時間帯</dt><dd class="encchips">${conditions(e.t, timeIcons, 'time')}</dd></div>
      <div><dt>天気</dt><dd class="encchips weather-chips">${conditions(e.w, weatherIcons, 'cloud')}</dd></div>
      <div><dt>レア度</dt><dd>${esc(e.r || '未確認')}</dd></div>
      <div><dt>エリア</dt><dd>${esc(e.a.join(' / ') || '未確認')}</dd></div>
      ${e.n ? `<div><dt>特殊条件</dt><dd>${esc(e.n)}</dd></div>` : ''}
    </dl>
    ${external(e.s, '出現条件の参考情報')}
  </div>`;
}

function detailHero(x, meta = x.sub) {
  return `<div class="detail-hero tint-${x.c} ${isDone(x) ? 'done' : ''}">
    <div class="detail-art">${art(x, true)}</div>
    <div class="detail-caption">${meta ? `<p>${esc(meta)}</p>` : ''}<h2 id="detailTitle">${esc(x.name)}</h2></div>
  </div>`;
}

function recordButton(x) {
  const on = isDone(x);
  return `<button class="${on ? 'secondary chosen' : 'primary'}" data-toggle="${esc(x.id)}" aria-pressed="${on}">${icon(on ? 'check' : 'plus')}${cat[x.c].verb}${on ? '済み' : '済みにする'}</button>`;
}

function entryPanel(x) {
  const { c, name } = x;
  if (c === 'pokemon') {
    const habitats = pokemonHabitats[name] || [];
    return `${detailHero(x)}<div class="detail-actions">${recordButton(x)}
      <button class="secondary ${state.targets[name] ? 'chosen' : ''}" data-target="${esc(name)}" aria-pressed="${!!state.targets[name]}">${icon('flag')}${state.targets[name] ? '目標に登録済み' : '次の目標にする'}</button></div>
      <h3>出会える生息地</h3>${habitats.length ? habitats.map(h => `<details class="recipebox" data-disclosure="${esc(h)}">
        <summary>${esc(h)} <small>${state.done['habitat:' + h] ? '登録済み' : requirementStatus(h).ready ? '準備済み' : '準備を確認'}</small></summary>
        <div class="recipe-body"><button class="quiet" data-recipe="${esc(h)}">生息地の詳細${icon('chevron')}</button>
        <h4>必要アイテム・配置条件</h4>${(habitatRecipes[h] || []).map(materialLine).join('')}
        <h4>出現条件</h4>${encounterMarkup(h, name)}${planButton(h)}</div></details>`).join('') :
        empty('生息地の対応情報が未収録、または特殊な出会い方です。')}
      ${specialNotes[name] ? `<p class="callout">${esc(specialNotes[name])}</p>` : ''}
      <p class="notice">空き・ストーリー進行や未確認の条件はゲーム内で確認してください。</p>${external(cat.pokemon.source, '攻略で出現条件を確認')}`;
  }
  if (c === 'habitat') {
    const req = habitatRecipes[name];
    const mons = rows('pokemon').filter(p => encounterData[name]?.[p.name]).sort((a, b) => Number(isDone(a)) - Number(isDone(b)));
    return `${detailHero(x)}<div class="detail-actions">${recordButton(x)}${planButton(name)}</div>
      <h3>必要アイテム・配置条件</h3>
      <div class="requirements">${req ? req.map(materialLine).join('') : empty('必要品は未確認です')}</div>
      <h3>出会えるポケモン <small>${mons.length} 匹</small></h3>
      <div class="encounters">${mons.length ? mons.map(p => `<article class="encmon">${monButton(p)}${encounterMarkup(name, p.name)}</article>`).join('') : empty('出現情報は未収録です')}</div>
      <p class="notice">登録済みの生息地も、空きや配置をゲーム内で確認してください。</p>${external(x.source, '生息地の攻略情報')}`;
  }
  const m = c === 'material' && materialMeta.get(name);
  return `${detailHero(x, m ? m.english + (m.condition ? ' ・ 配置条件' : '') : x.sub)}
    <div class="detail-actions">${recordButton(x)}${m && !m.condition ? `<label class="stocklabel">所持数${stockInput(m)}</label>` : ''}</div>
    ${m ? `<h3>使用する生息地</h3><div class="ledger">${m.uses.map(u => `<button class="log" data-recipe="${esc(u.name)}"><span><b>${esc(u.name)}</b>
      <small>${esc(u.group)} #${String(u.num).padStart(3, '0')}${state.done['habitat:' + u.name] ? ' ・ 登録済み' : ''}</small></span><strong>×${u.qty}</strong>${icon('chevron')}</button>`).join('')}</div>` : ''}
    ${external(x.source, '攻略・参考データ')}`;
}

const routeOptions = {
  area: ['エリア', 'pin', ['パサパサこうやの街', 'ドンヨリうみべの街', 'ゴツゴツやまの街', 'キラキラうきしまの街', 'まっさらな街', 'クラウド島', 'ブクブクうみぞこの街']],
  time: ['時間帯', 'time', ['朝', '昼', '夕', '夜']],
  weather: ['天気', 'cloud', ['晴れ', '曇り', '雨', '雪']],
};

function routePanel() {
  const p = optimizedRoute();
  return `<div class="panel-title tint-route"><span class="status-icon">${icon('compass')}</span><h2 id="detailTitle">コンプリート最適化</h2></div>
    <div class="route-settings">
      <fieldset><legend>優先する条件</legend><div class="segmented">${[['cost', '不足を少なく'], ['few', '生息地の種類を少なく']].map(([k, label]) =>
        `<button data-route-mode="${k}" aria-pressed="${routeMode === k}">${label}</button>`).join('')}</div></fieldset>
      <div class="routefields">${Object.entries(routeOptions).map(([k, [label, glyph, options]]) => `
        <label><span>${icon(glyph)}${label}</span><select data-route-context="${k}"><option value="">指定なし</option>
        ${options.map(v => `<option value="${esc(v)}" ${routeContext[k] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`).join('')}</div>
    </div>
    <dl class="routeoverview">
      <div><dt>対象候補</dt><dd>${p.covered}<small> 匹</small></dd></div>
      <div><dt>新規作成候補</dt><dd>${p.builds}<small> 種</small></dd></div>
      <div><dt>不足・未入力</dt><dd>${p.deficit}<small> 個</small></dd></div>
    </dl>
    <button class="primary full" data-add-route="1" ${p.builds ? '' : 'disabled'}>${icon('plus')}新規候補をまとめて作成リストへ</button>
    <details class="recipebox route-note" data-disclosure="route-note"><summary>集計と候補について</summary><p class="notice">所持数は生息地1種類につき1セット分を順に割り当てます。対象候補と不足は重複を除いた数です。登録済みも候補に含みます。空きや条件を確認してください。複数匹には生息地の追加や入居者の移動が必要な場合があります。条件未確認の候補も含みます。最少回数は保証されません。</p></details>
    <h3>優先順に探索する</h3>
    <div class="ranklist optimized">${p.steps.length ? p.steps.map((r, i) => rankCard(r, i + 1)).join('') : empty('指定した条件の候補はありません')}</div>
    ${p.left.length ? `<details class="recipebox" data-disclosure="route-left"><summary>特殊・条件外・未確認 ${p.left.length} 匹</summary>
      <p class="notice">通常の生息地候補がない、または指定条件では対象外です。</p><div class="chip-list">${p.left.map(name => `<button class="chip" data-pokemon="${esc(name)}">${esc(name)}</button>`).join('')}</div></details>` : ''}`;
}

function shoppingPanel() {
  const a = shopping();
  const names = Object.keys(state.plan).filter(n => state.plan[n]);
  return `<div class="panel-title tint-shopping"><span class="status-icon">${icon('material')}</span><h2 id="detailTitle">作成・買い物リスト</h2></div>
    ${names.length && a.items.length ? `<div class="section-jumps">
      <button class="quiet" data-section="shopping-habitats">作成する生息地</button>
      <button class="quiet" data-section="shopping-items">不足・必要数${icon('chevron')}</button>
      ${a.conditions.length ? '<button class="quiet" data-section="shopping-conditions">配置条件</button>' : ''}
    </div>` : ''}
    <h3 id="shopping-habitats" tabindex="-1">作成する生息地 <small>${names.length} 件</small></h3><div class="ledger">${names.length ? names.map(n => `<div class="log">
      <button class="shop-entry" data-recipe="${esc(n)}"><span class="thumb">${picture(habitatMeta.get(n)?.image, 'habitat')}</span><span><b>${esc(n)}</b><small>${state.done['habitat:' + n] ? '登録済み' : ''}</small></span></button>
      <button class="quiet" data-plan="${esc(n)}" aria-label="${esc(n)}を作成リストから解除">解除</button></div>`).join('') :
      empty('生息地の詳細から作成リストに追加できます')}</div>
    <h3 id="shopping-items" tabindex="-1">不足・必要数</h3><div class="requirements">${a.items.length ? a.items.map(r => materialLine({ key: r.m.key, qty: r.qty })).join('') : empty('集計する必要品はありません')}</div>
    ${a.conditions.length ? `<h3 id="shopping-conditions" tabindex="-1">配置条件</h3><div class="ledger">${a.conditions.map(m => `<div class="log"><span>${esc(m.name)}</span>
      <button class="secondary ${state.done['material:' + m.name] ? 'chosen' : ''}" data-condition="${esc(m.key)}" aria-pressed="${!!state.done['material:' + m.name]}">確認${state.done['material:' + m.name] ? '済み' : ''}</button></div>`).join('')}</div>` : ''}
    ${a.unknown ? `<p class="callout">必要品が未確認の生息地 ${a.unknown} 件</p>` : ''}
    <p class="notice">生息地を1つずつ作る場合の合計です。家具の使い回しや既設の個数は集計に含みません。登録済みの生息地は集計から除外します。</p>`;
}

function globalResults() {
  const el = $('globalResults');
  const q = searchNorm($('globalQuery').value);
  if (!q) {
    el.innerHTML = `<div class="search-empty">${icon('search')}<p>ポケモン・生息地・アイテム・アクセサリーを検索できます。</p></div>`;
    return;
  }
  const tokens = $('globalQuery').value.trim().split(/\s+/).map(searchNorm);
  const groups = Object.keys(cat).filter(c => searchCategory === 'all' || searchCategory === c);
  const limit = searchCategory === 'all' ? 12 : 60;
  el.innerHTML = groups.map(c => {
    const hits = rows(c).map(x => {
      const m = c === 'material' ? materialMeta.get(x.name) : null;
      const linked = c === 'pokemon' ? (pokemonHabitats[x.name] || []) :
        c === 'habitat' ? [...Object.keys(encounterData[x.name] || {}), ...(habitatRecipes[x.name] || []).map(r => materialByKey.get(r.key)?.name)] :
        c === 'material' ? (m?.uses || []).map(u => u.name) : [];
      const n = searchNorm(x.name);
      const base = searchNorm(x.name + ' ' + x.sub + ' ' + (m?.english || ''));
      const allText = base + searchNorm(linked.join(' '));
      if (!tokens.every(t => allText.includes(t))) return null;
      return { x, score: n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : tokens.every(t => base.includes(t)) ? 3 : 4 };
    }).filter(Boolean).sort((a, b) => a.score - b.score || a.x.name.localeCompare(b.x.name, 'ja'));
    if (!hits.length) return '';
    return `<section class="search-group tint-${c}"><h3>${icon(c)}${catalogLabel(c)} <small>${hits.length} 件</small></h3>
      <div class="ledger">${hits.slice(0, limit).map(({ x }) => `<button class="searchrow ${isDone(x) ? 'done' : ''}" data-global-result="${esc(x.id)}">
        <span class="thumb">${art(x)}</span><span><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></span>
        <span class="result-state">${isDone(x) ? icon('check') + cat[c].verb + '済み' : '未' + cat[c].verb}</span>${icon('chevron')}</button>`).join('')}</div>
      ${hits.length > limit ? `<p class="notice">上位 ${limit} 件を表示。カテゴリや検索語で絞り込めます。</p>` : ''}</section>`;
  }).join('') || empty('該当する項目がありません');
}

function openGlobal(restore = false) {
  if (!restore) {
    searchCategory = 'all';
    $('globalQuery').value = '';
  }
  $('globalCategories').innerHTML = ['all', ...Object.keys(cat)].map(c => `<button data-search-category="${c}" aria-pressed="${c === searchCategory}">${c === 'all' ? 'すべて' : catalogLabel(c)}</button>`).join('');
  globalResults();
  $('globalSearch').showModal();
  if (!restore) $('globalQuery').focus();
  syncViewport();
}

const detailHistory = [];
let searchReturn = null;
let detailOrigin = null;

function detailOpen(type, name) {
  const dialog = $('materialDetails');
  if (dialog.open) {
    detailHistory.push({ view: activeDetail, scroll: dialog.scrollTop, focus: focusSelector(), disclosure: openDisclosures(dialog) });
  } else if (!searchReturn) {
    detailOrigin = document.activeElement;
  }
  activeDetail = { type, name };
  refreshDetail(false);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('[data-close]').focus({ preventScroll: true });
  animateView($('materialDetailsContent'));
}

function focusSelector() {
  const focused = document.activeElement;
  if (!focused?.dataset) return '';
  const entry = Object.entries(focused.dataset)[0];
  if (!entry) return focused.id ? '#' + CSS.escape(focused.id) : '';
  const [key, value] = entry;
  const attribute = key.replace(/[A-Z]/g, ch => '-' + ch.toLowerCase());
  return `[data-${attribute}="${CSS.escape(value)}"]`;
}

function openDisclosures(element) {
  return [...element.querySelectorAll('details[data-disclosure][open]')].map(d => d.dataset.disclosure);
}

function restoreDisclosures(element, disclosure) {
  for (const d of element.querySelectorAll('details[data-disclosure]')) d.open = disclosure.includes(d.dataset.disclosure);
}

function refreshDetail(preserve = true) {
  if (!activeDetail) return;
  const dialog = $('materialDetails');
  const el = $('materialDetailsContent');
  const { type, name } = activeDetail;
  const y = dialog.scrollTop;
  const disclosure = preserve ? openDisclosures(el) : [];
  const focus = preserve && el.contains(document.activeElement) ? focusSelector() : '';
  dialog.dataset.panel = type;
  const top = dialog.querySelector('.detail-top');
  top.querySelector('.panel-title')?.remove();
  dialog.querySelector('[data-detail-back]').hidden = !detailHistory.length && !searchReturn;
  const x = type === 'entry' ? all().find(v => v.id === name) :
    cat[type] ? rows(type).find(v => v.name === name) : null;
  el.innerHTML = x ? entryPanel(x) : type === 'route' ? routePanel() : shoppingPanel();
  if (!x) top.insertBefore(el.firstElementChild, top.querySelector('[data-close]'));
  restoreDisclosures(el, disclosure);
  if (preserve) {
    dialog.scrollTop = y;
    if (focus) el.querySelector(focus)?.focus({ preventScroll: true });
  }
}

function detailBack() {
  const previous = detailHistory.pop();
  const dialog = $('materialDetails');
  if (previous) {
    activeDetail = previous.view;
    refreshDetail(false);
    restoreDisclosures(dialog, previous.disclosure);
    dialog.scrollTop = previous.scroll;
    if (previous.focus) dialog.querySelector(previous.focus)?.focus({ preventScroll: true });
  } else if (searchReturn) {
    const { id, scroll } = searchReturn;
    closeDetail();
    openGlobal(true);
    $('globalSearch').scrollTop = scroll;
    $('globalResults').querySelector(`[data-global-result="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }
}

function closeDetail() {
  $('materialDetails').close();
  activeDetail = null;
  detailHistory.length = 0;
  searchReturn = null;
  detailOrigin?.focus({ preventScroll: true });
  detailOrigin = null;
}

function syncViewport() {
  const vp = window.visualViewport;
  if (!vp || !$('globalSearch').open) return;
  const dialog = $('globalSearch');
  dialog.style.setProperty('--search-height', vp.height + 'px');
  dialog.style.setProperty('--search-bottom', Math.max(0, window.innerHeight - vp.height - vp.offsetTop) + 'px');
}

function updateRecord(id, button) {
  const x = all().find(item => item.id === id);
  if (!x) return;
  const old = state.done[id];
  if (old) delete state.done[id];
  else state.done[id] = Date.now();
  if (!save()) {
    if (old) state.done[id] = old;
    else delete state.done[id];
    return;
  }
  if (tab !== 'home' && x.c === tab && button.closest('.tile')) updateTile(button, x);
  else render();
  if ($('materialDetails').open) refreshDetail();
  toast(x.name + '：' + (old ? '記録を解除' : cat[x.c].verb + '済み'));
}

function toggleFlag(data) {
  const obj = data.plan ? state.plan : data.target ? state.targets : state.done;
  const k = data.plan || data.target || 'material:' + materialByKey.get(data.condition).name;
  const old = obj[k];
  if (old) delete obj[k];
  else obj[k] = data.condition ? Date.now() : true;
  if (!save()) {
    if (old) obj[k] = old;
    else delete obj[k];
    return;
  }
  const focus = focusSelector();
  render();
  if ($('materialDetails').open) refreshDetail();
  else if (focus) $('screen').querySelector(focus)?.focus({ preventScroll: true });
}

function handleClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  if (d.global) openGlobal();
  else if (d.optimize) detailOpen('route', '');
  else if (d.routeMode) {
    routeMode = d.routeMode;
    refreshDetail();
  } else if (d.addRoute) {
    const old = { ...state.plan };
    for (const r of optimizedRoute().steps) if (!r.registered) state.plan[r.name] = true;
    if (!save()) {
      state.plan = old;
      return;
    }
    render();
    detailOpen('shopping', '');
    toast('作成リストに追加しました');
  } else if (d.searchCategory) {
    searchCategory = d.searchCategory;
    for (const item of $('globalCategories').children) item.setAttribute('aria-pressed', String(item === button));
    globalResults();
  } else if (d.globalResult) {
    searchReturn = { id: d.globalResult, scroll: $('globalSearch').scrollTop };
    $('globalSearch').close();
    detailOrigin = document.querySelector('[data-global]');
    detailOpen('entry', d.globalResult);
  } else if (d.nav) {
    $('toast').classList.add('hidden');
    if (d.nav === tab) window.scrollTo(0, 0);
    else navigate(d.nav);
  } else if (d.jump) navigate(d.jump === 'rank' ? 'habitat' : 'pokemon', d.jump);
  else if (d.entry) detailOpen('entry', d.entry);
  else if (d.pokemon) detailOpen('pokemon', d.pokemon);
  else if (d.shop) detailOpen('shopping', '');
  else if (d.section) {
    $(d.section).focus({ preventScroll: true });
    $(d.section).scrollIntoView({ block: 'start' });
  }
  else if (d.plan || d.target || d.condition) toggleFlag(d);
  else if (d.bulk) {
    bulk = !bulk;
    selected.clear();
    document.querySelector('.collection-filter-row [data-bulk]').setAttribute('aria-pressed', String(bulk));
    tiles();
  } else if (d.select) {
    if (selected.has(d.select)) selected.delete(d.select);
    else selected.add(d.select);
    const pressed = String(selected.has(d.select));
    for (const item of button.closest('.tile').querySelectorAll('[data-select]')) item.setAttribute('aria-pressed', pressed);
    updateBulk();
  } else if (d.applybulk) {
    const old = { ...state.done };
    for (const id of selected) state.done[id] ||= Date.now();
    if (!save()) {
      state.done = old;
      return;
    }
    const count = selected.size;
    selected.clear();
    bulk = false;
    render();
    document.querySelector('.collection-filter-row [data-bulk]')?.focus({ preventScroll: true });
    toast(count + ' 件を発見済みにしました');
  } else if (d.filter) {
    const wasRank = filter === 'rank';
    filter = d.filter;
    if (wasRank) {
      render();
      window.scrollTo(0, 0);
    } else {
      for (const item of document.querySelectorAll('[data-filter]')) item.setAttribute('aria-pressed', String(item === button));
      tiles();
    }
  } else if (d.material) detailOpen('material', d.material);
  else if (d.recipe) detailOpen('habitat', d.recipe);
  else if (d.toggle) updateRecord(d.toggle, button);
  else if (d.image) {
    imageId = d.image;
    $('photo').value = '';
    $('photo').click();
  } else if (d.detailBack) detailBack();
  else if (d.close === 'materialDetails') closeDetail();
  else if (d.close) $(d.close).close();
  else if (button.id === 'sheetBtn') {
    $('sheetPhoto').value = '';
    $('sheetPhoto').click();
  } else if (button.id === 'addBtn') {
    $('addForm').reset();
    $('addDialog').showModal();
  } else if (button.id === 'settingsBtn') $('settings').showModal();
}

function handleChange(event) {
  const t = event.target;
  if (t.dataset.routeContext) {
    routeContext[t.dataset.routeContext] = t.value;
    refreshDetail();
  } else if (t.dataset.group) {
    const key = t.dataset.group;
    const old = state.groups[key];
    state.groups[key] = t.checked;
    if (!save()) state.groups[key] = t.checked = old;
    updateCollectionProgress();
    tiles();
  } else if (t.dataset.stock) {
    const k = t.dataset.stock;
    const old = state.stock[k];
    const raw = t.value.trim();
    const n = Number(raw);
    if (t.validity.badInput || (raw && (!Number.isInteger(n) || n < 0 || n > 99999))) {
      toast('0〜99999の整数を入力してください');
      t.value = old ?? '';
      return;
    }
    if (raw === '') delete state.stock[k];
    else state.stock[k] = n;
    if (!save()) {
      if (old === undefined) delete state.stock[k];
      else state.stock[k] = old;
    }
    for (const input of document.querySelectorAll(`[data-stock="${CSS.escape(k)}"]`)) {
      input.value = qtyOf(k) ?? '';
      const line = input.closest('[data-required]');
      if (line) line.querySelector('.requirement-state').textContent = stockStatus(qtyOf(k), Number(line.dataset.required));
    }
    if ($('materialDetails').open && tab === 'home') render();
  }
}

function initUI() {
  document.querySelector('[data-global]').innerHTML = icon('search');
  $('settingsBtn').innerHTML = icon('settings');
  $('exportBtn').insertAdjacentHTML('afterbegin', icon('download'));
  $('importBtn').insertAdjacentHTML('afterbegin', icon('upload'));
  for (const button of document.querySelectorAll('.icon-button[data-close]')) button.innerHTML = icon('close');
  document.querySelector('[data-detail-back]').innerHTML = icon('back');
  document.querySelector('#globalSearch .search-icon').innerHTML = icon('search');
  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('toggle', event => {
    if (event.target.matches('.advanced-filters')) advancedFilters = event.target.open;
  }, true);
  document.addEventListener('input', event => {
    if (event.target.id === 'globalQuery') globalResults();
    if (event.target.id === 'search') {
      query = event.target.value;
      tiles();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('#globalQuery, #search, [data-stock]')) event.target.blur();
  });
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement && event.target.hasAttribute('data-fallback')) {
      event.target.classList.add('art-loaded');
    }
  }, true);
  document.addEventListener('error', event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || !image.hasAttribute('data-fallback')) return;
    if (image.dataset.fallback) {
      image.src = image.dataset.fallback;
      image.dataset.fallback = '';
    } else {
      image.hidden = true;
      image.nextElementSibling.hidden = false;
    }
  }, true);
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('cancel', event => {
      if (dialog.id === 'materialDetails') {
        event.preventDefault();
        closeDetail();
      }
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
      if ($('toast').parentElement === dialog) document.body.append($('toast'));
    });
  }
  const observer = new MutationObserver(() => {
    document.body.classList.toggle('modal-open', Boolean(document.querySelector('dialog[open]')));
  });
  for (const dialog of document.querySelectorAll('dialog')) observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  window.visualViewport?.addEventListener('resize', syncViewport);
  window.visualViewport?.addEventListener('scroll', syncViewport);
  render();
}

initUI();
