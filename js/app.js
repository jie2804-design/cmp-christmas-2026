import { brandPlaques } from './brand-plaques.js?v=20261209-brands1';
import { ChristmasPlazaScene } from './scene3d.js?v=20261209-brands1';
import { fetchPublicCards, fetchCardPhoto, bindPostForm, fetchExecutiveNames } from './data-service.js?v=20261209-moderate1';

let plazaScene = null;
let allCards = [];

// DOM Elements
const loadingOverlay = document.getElementById('loading-overlay');
const statTotalCards = document.getElementById('stat-total-cards');
const statEmpCount = document.getElementById('stat-emp-count');
const followBanner = document.getElementById('follow-banner');
const followTargetName = document.getElementById('follow-target-name');

// Reader Modal Elements
const readerModal = document.getElementById('reader-modal');
const readerPaper = document.getElementById('reader-paper');
const readerToText = document.getElementById('reader-to-text');
const readerSticker = document.getElementById('reader-sticker');
const readerPhoto = document.getElementById('reader-photo');
const readerMsg = document.getElementById('reader-msg');
const readerSender = document.getElementById('reader-sender');
const readerTime = document.getElementById('reader-time');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const wishDrawer = document.getElementById('wish-drawer');
const drawerSearchInput = document.getElementById('drawer-search-input');
const drawerList = document.getElementById('drawer-list');

function formatTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('zh-TW', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ================= MODALS & DRAWER =================
function openModal(modalEl) {
  modalEl.classList.add('open');
}

function closeModal(modalEl) {
  modalEl.classList.remove('open');
}

let openCardId = null;
function openCardReader(card) {
  openCardId = card.id;
  readerPaper.className = `wish-card-paper theme-${card.theme || 'gold'}`;
  readerToText.textContent = `To: ${card.recipient}`;
  readerSticker.textContent = card.sticker || '🎄';
  readerMsg.textContent = card.message || '';
  readerSender.textContent = card.senderName;
  readerTime.textContent = `掛上時間：${formatTime(card.createdAt)}`;

  if (card.imageUrl) {
    readerPhoto.src = card.imageUrl;
    readerPhoto.style.display = 'block';
  } else {
    readerPhoto.style.display = 'none';
    readerPhoto.removeAttribute('src');
    if(card.hasPhoto) void fetchCardPhoto(card.id).then(url => { if(url && openCardId === card.id){ readerPhoto.src = url; readerPhoto.style.display = 'block'; } }).catch(()=>{});
  }
  openModal(readerModal);
}

function openDrawer() {
  renderDrawerList();
  drawerBackdrop.classList.add('open');
  wishDrawer.classList.add('open');
  void loadCards().then(()=>{if(wishDrawer.classList.contains('open'))renderDrawerList();});
}

function closeDrawer() {
  drawerBackdrop.classList.remove('open');
  wishDrawer.classList.remove('open');
}

function renderDrawerList() {
  const q = (drawerSearchInput.value || '').trim().toLowerCase();
  const filtered = allCards.filter((c) => {
    if (!q) return true;
    return (
      (c.recipient || '').toLowerCase().includes(q) ||
      (c.senderName || '').toLowerCase().includes(q) ||
      (c.message || '').toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    drawerList.innerHTML = `<div style="text-align:center; padding: 36px 12px; color: rgba(255,255,255,0.65);">找不到符合「${escapeHtml(q)}」的感謝小卡 🎄</div>`;
    return;
  }

  drawerList.innerHTML = filtered
    .map(
      (c) => `
    <div class="drawer-card-item" data-card-id="${escapeHtml(c.id)}">
      <div class="drawer-card-top">
        <span>${escapeHtml(c.sticker || '🎄')} To: ${escapeHtml(c.recipient)}</span>
        ${c.cardType === 'upload' ? '<span class="badge-upload">📷 手寫卡</span>' : ''}
      </div>
      <div class="drawer-card-msg">${escapeHtml(c.message)}</div>
      <div class="drawer-card-meta">
        <span>From: ${escapeHtml(c.senderName)}</span>
        
      </div>
    </div>
  `
    )
    .join('');

  drawerList.querySelectorAll('.drawer-card-item').forEach((item) => {
    item.addEventListener('click', () => {
      const card = allCards.find((x) => x.id === item.dataset.cardId);
      if (!card) return;
      closeDrawer();
      if (plazaScene) plazaScene.focusCardById(card.id, true);
      setTimeout(() => openCardReader(card), 480);
    });
  });
}

// ================= DATA FETCHING =================
async function loadCards() {
  try {
    const data = await fetchPublicCards();
    allCards = data.cards || [];
    animateCounter(statTotalCards, data.stats?.totalCards ?? allCards.length);
    statEmpCount.textContent = data.demo ? '展示用範例' : '活動祝福牆';
    if (plazaScene) {
      plazaScene.setCards(allCards.slice(0,70));
    }
  } catch (err) {
    console.error('Failed loading cards:', err);
  }
}

function animateCounter(el, target) {
  const start = parseInt(el.textContent, 10) || 0;
  const duration = 600;
  const startTime = performance.now();
  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(start + (target - start) * ease).toLocaleString();
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function initUI() {
  // Initialize 3D Scene
  const canvas = document.getElementById('scene-canvas');
  const bubblesLayer = document.getElementById('bubbles-layer');

  try {
    plazaScene = new ChristmasPlazaScene(canvas, bubblesLayer, {
    onCardClick: (card) => openCardReader(card),
    onFollowChange: (name) => {
      followTargetName.textContent = name;
      },
    });
  } catch {
    const stage = document.createElement('section');
    stage.className = 'no-webgl-stage';
    stage.setAttribute('aria-label', '聖誕主管角色動畫');
    const note = document.createElement('p');
    note.textContent = '此瀏覽器不支援 3D 顯示，已切換成角色動畫。';
    stage.append(note);
    const row = document.createElement('div');
    row.className = 'no-webgl-roles';
    for (let i=1; i<=9; i++) {
      const role = document.createElement('img');
      role.src = './assets/chibi/exec_' + i + '.png';
      role.alt = '聖誕主管角色 ' + i;
      role.dataset.role = 'exec_' + i;
      role.style.setProperty('--step', i);
      row.append(role);
    }
    stage.append(row);
    const signs = document.createElement('div');
    signs.className = 'no-webgl-brands';
    signs.setAttribute('aria-label', '聖誕廣場品牌立牌');
    const svgNS = 'http://www.w3.org/2000/svg';
    for (const brand of brandPlaques) {
      const plaque = document.createElement('div');
      plaque.className = 'no-webgl-brand';
      if (brand.crop) {
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', brand.name);
        svg.setAttribute('viewBox', brand.crop.join(' '));
        const img = document.createElementNS(svgNS, 'image');
        img.setAttribute('href', brand.asset);
        img.setAttribute('width', brand.imageSize[0]);
        img.setAttribute('height', brand.imageSize[1]);
        svg.append(img);
        plaque.append(svg);
      } else {
        const img = document.createElement('img');
        img.src = brand.asset;
        img.alt = brand.name;
        plaque.append(img);
      }
      signs.append(plaque);
    }
    stage.append(signs);
    canvas.replaceWith(stage);
    for (const selector of ['.camera-bar-wrap','.scene-tip','#btn-toggle-snow','#btn-toggle-walk']) {
      document.querySelector(selector)?.setAttribute('hidden', '');
    }
  }

  bindPostForm(async()=>{await loadCards(); if(wishDrawer.classList.contains('open')) renderDrawerList();});

  const applyNames=async()=>{try{const names=await fetchExecutiveNames();plazaScene?.setExecutiveNames(names);for(const r of document.querySelectorAll(".no-webgl-roles img[data-role]")){const label=names[r.dataset.role];if(label)r.alt=label;}}catch{}};
  void applyNames();
  window.addEventListener("focus",applyNames);

  // Load cards and fade out loading screen
  loadCards().finally(() => {
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
    }, 550);
  });

  // Top Nav Actions
  document.getElementById('btn-nav-wall').addEventListener('click', openDrawer);

  // Quick Scene Toggles
  const btnSnow = document.getElementById('btn-toggle-snow');
  btnSnow.addEventListener('click', () => {
    const next = !btnSnow.classList.contains('on');
    btnSnow.classList.toggle('on', next);
    plazaScene?.setSnowEnabled(next);
  });

  const btnWalk = document.getElementById('btn-toggle-walk');
  btnWalk.addEventListener('click', () => {
    const next = !btnWalk.classList.contains('on');
    btnWalk.classList.toggle('on', next);
    plazaScene?.setWalkEnabled(next);
  });

  // Camera Switcher Buttons
  document.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      document.querySelectorAll('.cam-btn').forEach((b) => b.classList.toggle('active', b === btn));
      followBanner.classList.toggle('visible', mode === 'follow');
      plazaScene?.setCameraMode(mode);
    });
  });

  document.getElementById('btn-follow-next').addEventListener('click', () => {
    plazaScene?.nextFollowTarget();
  });

  // Modal Close Buttons & Backdrops
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.close);
      if (target) closeModal(target);
    });
  });

  [readerModal].forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) closeModal(m);
    });
  });

  document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);
  drawerSearchInput.addEventListener('input', renderDrawerList);

}

document.addEventListener('DOMContentLoaded', initUI);
