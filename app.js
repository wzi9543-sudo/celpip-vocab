// ─── State ───────────────────────────────────────────────
let queue = [];           // ids of words due today (mutable during session)
let sessionTotal = 0;     // total words in today's queue at start
let allWords = [];        // cached for manage view
let cardMode = 'recall';  // 'recall' | 'already-wrong'

// ─── Router ──────────────────────────────────────────────
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');
  const navBtn = document.querySelector(`[data-view="${name}"]`);
  if (navBtn) navBtn.classList.add('active');

  if (name === 'home') loadHome();
  if (name === 'manage') loadManage();
  if (name === 'add') resetAddForm();
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => showView(btn.dataset.view));
});

// ─── HOME ─────────────────────────────────────────────────
async function loadHome() {
  try {
    const due = await dbGetDue();
    const all = await dbGetAll();
    const mastered = all.filter(w => w.mastered).length;
    document.getElementById('stat-due').textContent = due.length;
    document.getElementById('stat-total').textContent = all.length;
    document.getElementById('stat-mastered').textContent = mastered;

    const startBtn = document.getElementById('btn-start');
    const emptyMsg = document.getElementById('home-empty');
    if (due.length === 0) {
      startBtn.classList.add('hidden');
      emptyMsg.classList.remove('hidden');
    } else {
      startBtn.classList.remove('hidden');
      emptyMsg.classList.add('hidden');
    }
  } catch (e) {
    console.error(e);
  }
}

document.getElementById('btn-start').addEventListener('click', async () => {
  const due = await dbGetDue();
  if (due.length === 0) return;
  queue = due.map(w => w.id);
  sessionTotal = queue.length;
  cardMode = 'recall';
  showView('study');
  await renderStudyCard();
});

// ─── STUDY ────────────────────────────────────────────────
async function renderStudyCard() {
  if (queue.length === 0) {
    showView('home');
    return;
  }
  const id = queue[0];
  let word;
  try { word = await dbGetWord(id); } catch (_) { queue.shift(); await renderStudyCard(); return; }
  if (!word) { queue.shift(); await renderStudyCard(); return; }

  // Update progress
  const done = sessionTotal - queue.length;
  document.getElementById('progress-fill').style.width = `${Math.round((done / sessionTotal) * 100)}%`;
  document.getElementById('progress-text').textContent = `${done} / ${sessionTotal}`;

  // Front card
  document.getElementById('card-category').textContent = word.category || 'Vocabulary';
  document.getElementById('card-word').textContent = word.word;

  // Back card
  document.getElementById('card-category-back').textContent = word.category || 'Vocabulary';
  document.getElementById('card-word-back').textContent = word.word;
  document.getElementById('ans-cn').textContent = word.cn || '—';
  document.getElementById('ans-en').textContent = word.en || '—';
  if (word.example) {
    document.getElementById('ans-example').textContent = word.example;
    document.getElementById('ans-example-row').classList.remove('hidden');
  } else {
    document.getElementById('ans-example-row').classList.add('hidden');
  }

  // Show front
  document.getElementById('card-front').classList.remove('hidden');
  document.getElementById('card-back').classList.add('hidden');
}

function setStudyBtnsDisabled(disabled) {
  ['btn-know','btn-unknown','btn-correct','btn-wrong','btn-master'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.disabled = disabled;
  });
}

// "I know it" → show answer for confirmation
document.getElementById('btn-know').addEventListener('click', () => {
  cardMode = 'recall';
  document.getElementById('card-front').classList.add('hidden');
  document.getElementById('card-back').classList.remove('hidden');
});

// "I don't know" → penalize immediately, requeue, then show answer (read-only)
document.getElementById('btn-unknown').addEventListener('click', async () => {
  setStudyBtnsDisabled(true);
  try {
    cardMode = 'already-wrong';
    const id = queue[0];
    const word = await dbGetWord(id);
    if (word) await dbUpdateWord(id, processWrong(word));
    // Remove from front, reinsert at position 3
    queue.shift();
    const pos = Math.min(3, queue.length);
    queue.splice(pos, 0, id);
    document.getElementById('card-front').classList.add('hidden');
    document.getElementById('card-back').classList.remove('hidden');
  } finally {
    setStudyBtnsDisabled(false);
  }
});

// "Confirmed correct" — only upgrades level if user clicked "I know it" first
document.getElementById('btn-correct').addEventListener('click', async () => {
  setStudyBtnsDisabled(true);
  try {
    if (cardMode === 'recall') {
      const id = queue[0];
      const word = await dbGetWord(id);
      if (word) await dbUpdateWord(id, processCorrect(word));
      queue.shift();
    }
    // In already-wrong mode: word was already penalized + requeued; just advance view
    await renderStudyCard();
  } finally {
    setStudyBtnsDisabled(false);
  }
});

// "Actually wrong" — penalizes and requeues (only in recall mode; already-wrong just advances)
document.getElementById('btn-wrong').addEventListener('click', async () => {
  setStudyBtnsDisabled(true);
  try {
    if (cardMode === 'recall') {
      const id = queue[0];
      const word = await dbGetWord(id);
      if (word) await dbUpdateWord(id, processWrong(word));
      queue.shift();
      const pos = Math.min(3, queue.length);
      queue.splice(pos, 0, id);
    }
    await renderStudyCard();
  } finally {
    setStudyBtnsDisabled(false);
  }
});

// "Mastered forever"
document.getElementById('btn-master').addEventListener('click', async () => {
  setStudyBtnsDisabled(true);
  try {
    const id = queue[0];
    await dbUpdateWord(id, { mastered: true, next_review: null });
    queue = queue.filter(x => x !== id);
    sessionTotal = Math.max(sessionTotal - 1, 0);
    await renderStudyCard();
  } finally {
    setStudyBtnsDisabled(false);
  }
});

// ─── MANAGE ───────────────────────────────────────────────
async function loadManage() {
  allWords = await dbGetAll();
  renderWordList(allWords);
}

function renderWordList(words) {
  const el = document.getElementById('word-list');
  if (words.length === 0) {
    el.innerHTML = '<p class="loading-text">没有单词。</p>';
    return;
  }
  el.innerHTML = words.map(w => `
    <div class="word-item">
      <div class="word-item-info">
        <div class="word-item-word">${esc(w.word)}</div>
        <div class="word-item-cn">${esc(w.cn || '—')}</div>
        <div class="word-item-meta">
          <span class="badge badge-sage">${esc(w.category || 'Vocabulary')}</span>
          ${w.mastered ? '<span class="badge badge-gold">已掌握</span>' : `<span class="badge badge-sage">Level ${w.level}</span>`}
          ${w.lapses > 0 ? `<span class="badge badge-rose">记错 ${w.lapses} 次</span>` : ''}
        </div>
      </div>
      <button class="word-item-del" data-id="${esc(String(w.id))}">🗑</button>
    </div>
  `).join('');
}

document.getElementById('search').addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  renderWordList(allWords.filter(w =>
    w.word.toLowerCase().includes(q) || (w.cn || '').includes(q)
  ));
});

document.getElementById('word-list').addEventListener('click', async e => {
  const btn = e.target.closest('.word-item-del');
  if (!btn) return;
  const id = btn.dataset.id;
  if (!id) return;
  if (!confirm('确定删除这个词吗？')) return;
  await dbDeleteWord(id);
  await loadManage();
});

// ─── ADD WORD ─────────────────────────────────────────────
function resetAddForm() {
  ['f-word', 'f-category', 'f-cn', 'f-en', 'f-example'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('lookup-status').classList.add('hidden');
}

document.getElementById('btn-lookup').addEventListener('click', async () => {
  const word = document.getElementById('f-word').value.trim();
  if (!word) return;
  const status = document.getElementById('lookup-status');
  status.textContent = '查询中...';
  status.classList.remove('hidden');
  const result = await lookupWord(word);
  if (result.en) document.getElementById('f-en').value = result.en;
  if (result.cn) document.getElementById('f-cn').value = result.cn;
  status.textContent = result.en ? '✓ 已自动填入，请确认后保存。' : '未找到词义，请手动填写。';
});

document.getElementById('btn-save-word').addEventListener('click', async () => {
  const word = document.getElementById('f-word').value.trim();
  const cn = document.getElementById('f-cn').value.trim();
  if (!word || !cn) {
    alert('单词和中文解释是必填项。');
    return;
  }
  await dbAddWord({
    word,
    cn,
    en: document.getElementById('f-en').value.trim(),
    example: document.getElementById('f-example').value.trim(),
    category: document.getElementById('f-category').value.trim() || 'My Vocabulary',
    level: 0,
    next_review: today(),
    lapses: 0,
    mastered: false,
  });
  alert('✓ 已添加到词库，并加入今日复习队列。');
  resetAddForm();
});

// ─── UTILS ───────────────────────────────────────────────
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ─── INIT ────────────────────────────────────────────────
(async () => {
  await seedIfEmpty();
  loadHome();
})();
