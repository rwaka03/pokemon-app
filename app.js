// ---- タイプカラー ----
const TYPE_COLORS = {
  normal:   '#9099A1', fire:     '#FF7C3C', water:    '#4D90D5',
  electric: '#F4D23C', grass:    '#5FBD58', ice:      '#74CEC0',
  fighting: '#CE4069', poison:   '#AB6AC8', ground:   '#D97845',
  flying:   '#8FA8DD', psychic:  '#F97176', bug:      '#90C12C',
  rock:     '#C5B78C', ghost:    '#5269AC', dragon:   '#0A6DC4',
  dark:     '#5A5366', steel:    '#5A8EA2', fairy:    '#EC8FE6',
};

const TOTAL_POKEMON = 1025;

// ---- 状態 ----
let currentId = Math.ceil(Math.random() * TOTAL_POKEMON);

// ---- ユーティリティ ----
function statLabel(name) {
  const map = {
    hp: 'HP', attack: 'こうげき', defense: 'ぼうぎょ',
    'special-attack': 'とくこう', 'special-defense': 'とくぼう', speed: 'すばやさ'
  };
  return map[name] || name;
}

function setThemeColor(color) {
  document.documentElement.style.setProperty('--type-color', color);
}

// ---- ポケモン取得 ----
async function fetchPokemon(id) {
  showLoading(true);
  try {
    const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!res.ok) throw new Error('Not found');
    const data = await res.json();
    renderPokemon(data);
    currentId = data.id;
  } catch (e) {
    console.error(e);
    // IDが存在しない場合はスキップしてランダムへ
    loadRandom();
  }
}

// ---- 描画 ----
function renderPokemon(d) {
  // テーマカラー
  const mainType = d.types[0].type.name;
  const color = TYPE_COLORS[mainType] || '#6c8fff';
  setThemeColor(color);

  // 背景オーブの色変更
  document.getElementById('bgBlur').style.background =
    `radial-gradient(ellipse 60% 50% at 30% 20%, ${color}22 0%, transparent 70%),
     radial-gradient(ellipse 50% 40% at 75% 75%, ${color}18 0%, transparent 70%)`;

  // ヘッダーカウンター
  document.getElementById('counter').textContent = `#${String(d.id).padStart(4, '0')}`;

  // 画像
  const img = document.getElementById('pokeImg');
  const artwork = d.sprites.other?.['official-artwork']?.front_default
    || d.sprites.front_default;
  img.src = artwork;
  img.alt = d.name;

  // 名前・ID
  document.getElementById('pokeName').textContent = d.name;
  document.getElementById('pokeId').textContent = `#${String(d.id).padStart(4, '0')}`;

  // タイプ
  const typesEl = document.getElementById('types');
  typesEl.innerHTML = d.types.map(t => {
    const c = TYPE_COLORS[t.type.name] || '#888';
    return `<span class="type-badge" style="background:${c}">${t.type.name}</span>`;
  }).join('');

  // メタ
  document.getElementById('height').textContent = `${(d.height / 10).toFixed(1)}m`;
  document.getElementById('weight').textContent = `${(d.weight / 10).toFixed(1)}kg`;
  document.getElementById('exp').textContent = d.base_experience ?? '—';

  // 特性
  const abilitiesEl = document.getElementById('abilities');
  abilitiesEl.innerHTML = d.abilities.map(a =>
    `<span class="ability-badge ${a.is_hidden ? 'hidden' : ''}">${a.ability.name}</span>`
  ).join('');

  // ステータス
  const statsEl = document.getElementById('stats');
  statsEl.innerHTML = d.stats.map(s => {
    const pct = Math.min(100, Math.round(s.base_stat / 255 * 100));
    return `
      <div class="stat-row">
        <span class="stat-name">${statLabel(s.stat.name)}</span>
        <span class="stat-val">${s.base_stat}</span>
        <div class="stat-bar-bg">
          <div class="stat-bar" style="width:0%" data-pct="${pct}"></div>
        </div>
      </div>`;
  }).join('');

  showLoading(false);

  // バーアニメーション（少し遅らせて）
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.querySelectorAll('.stat-bar').forEach(bar => {
        bar.style.width = bar.dataset.pct + '%';
      });
    });
  });
}

function showLoading(on) {
  document.getElementById('loading').style.display = on ? 'flex' : 'none';
  document.getElementById('pokemon').style.display = on ? 'none' : 'flex';
}

// ---- 操作 ----
function loadRandom() {
  const id = Math.ceil(Math.random() * TOTAL_POKEMON);
  fetchPokemon(id);

  // ランダムボタンアニメ
  const icon = document.querySelector('.btn-icon');
  icon.style.transition = 'transform 0.4s';
  icon.style.transform = 'rotate(360deg)';
  setTimeout(() => { icon.style.transition = 'none'; icon.style.transform = ''; }, 400);
}

function loadPrev() {
  const id = currentId <= 1 ? TOTAL_POKEMON : currentId - 1;
  fetchPokemon(id);
}

function loadNext() {
  const id = currentId >= TOTAL_POKEMON ? 1 : currentId + 1;
  fetchPokemon(id);
}

// ---- キーボード操作 ----
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft')  loadPrev();
  if (e.key === 'ArrowRight') loadNext();
  if (e.key === ' ' || e.key === 'Enter') loadRandom();
});

// ---- 初期表示 ----
fetchPokemon(currentId);
