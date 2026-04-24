// ===== THEME TOGGLE =====
const THEME_KEY = 'sqlprac-theme';
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.textContent = saved === 'dark' ? '☀️' : '🌙';
  });
}
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.textContent = next === 'dark' ? '☀️' : '🌙';
  });
}
document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', toggleTheme));
initTheme();

// ===== MOBILE NAV =====
const menuBtn = document.querySelector('.nav-menu-btn');
const mobileNav = document.querySelector('.mobile-nav');
if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => mobileNav.classList.toggle('open'));
  document.addEventListener('click', e => {
    if (!menuBtn.contains(e.target) && !mobileNav.contains(e.target)) mobileNav.classList.remove('open');
  });
}

// ===== SCROLL EFFECTS =====
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (navbar) navbar.style.boxShadow = window.scrollY > 20 ? '0 4px 30px rgba(0,0,0,0.3)' : 'none';
});

// ===== ANIMATE ON SCROLL =====
function initScrollAnimations() {
  const els = document.querySelectorAll('[data-animate]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.6s ease ${i * 0.07}s, transform 0.6s ease ${i * 0.07}s`;
    obs.observe(el);
  });
}
initScrollAnimations();

// ===== TOAST =====
function showToast(msg, type = 'info', duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, duration);
}
window.showToast = showToast;

// ===== FILTER CHIPS =====
function initChips() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const group = chip.closest('.filter-chips');
      if (!group) return;
      group.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;
      if (filter && typeof window.applyFilter === 'function') window.applyFilter(filter);
    });
  });
}
initChips();

// ===== TABS =====
function initTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const group = tab.closest('.tabs');
      group.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.querySelectorAll('[data-panel]').forEach(p => {
        p.style.display = p.dataset.panel === target ? '' : 'none';
      });
    });
  });
}
initTabs();

// ===== BOOKMARK TOGGLE =====
function initBookmarks() {
  document.querySelectorAll('.bookmark-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      btn.classList.toggle('bookmarked');
      btn.textContent = btn.classList.contains('bookmarked') ? '🔖' : '📌';
      showToast(btn.classList.contains('bookmarked') ? 'Problem bookmarked!' : 'Bookmark removed', 'success', 2000);
    });
  });
}
initBookmarks();

// ===== PROGRESS BAR ANIMATION =====
function animateProgress() {
  document.querySelectorAll('.progress-fill[data-percent]').forEach(bar => {
    const pct = bar.dataset.percent;
    setTimeout(() => { bar.style.width = pct + '%'; }, 300);
  });
}
window.addEventListener('load', animateProgress);

// ===== COUNTER ANIMATION =====
function animateCounters() {
  document.querySelectorAll('[data-counter]').forEach(el => {
    const target = parseInt(el.dataset.counter);
    let current = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString() + (el.dataset.suffix || '');
      if (current >= target) clearInterval(timer);
    }, 20);
  });
}
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); counterObs.disconnect(); } });
}, { threshold: 0.5 });
const counterSection = document.querySelector('.stats-section');
if (counterSection) counterObs.observe(counterSection);

// ===== SQL EDITOR SIMULATION =====
function initEditor() {
  const editor = document.querySelector('.sql-editor-area');
  if (!editor) return;
  editor.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = editor.selectionStart, end = editor.selectionEnd;
      editor.value = editor.value.substring(0, s) + '  ' + editor.value.substring(end);
      editor.selectionStart = editor.selectionEnd = s + 2;
    }
    if (e.ctrlKey && e.key === 'Enter') runQuery();
  });
  highlightSQL(editor);
  editor.addEventListener('input', () => highlightSQL(editor));
}

function highlightSQL(editor) {
  // Simple line count display
  const lineCount = document.querySelector('.line-count');
  if (!lineCount) return;
  const lines = editor.value.split('\n').length;
  lineCount.textContent = Array.from({length: lines}, (_, i) => i + 1).join('\n');
}

function runQuery() {
  const runBtn = document.querySelector('#runQueryBtn');
  const resultTable = document.querySelector('.result-table-wrap');
  if (!runBtn) return;
  runBtn.innerHTML = '<span class="spinner"></span> Running...';
  runBtn.disabled = true;
  setTimeout(() => {
    runBtn.innerHTML = '▶ Run Query';
    runBtn.disabled = false;
    if (resultTable) {
      resultTable.style.display = '';
      resultTable.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    showToast('Query executed successfully! ✓', 'success');
  }, 1200);
}
window.runQuery = runQuery;

function showHint() {
  const hintBox = document.querySelector('.hint-box');
  if (hintBox) {
    hintBox.style.display = hintBox.style.display === 'none' ? '' : 'none';
    showToast('Hint revealed! 💡', 'info', 2000);
  }
}
window.showHint = showHint;

function showSolution() {
  const solutionBox = document.querySelector('.solution-box');
  if (solutionBox) {
    solutionBox.style.display = '';
    showToast('Solution shown. Try to understand it! 🎓', 'warning', 3000);
  }
}
window.showSolution = showSolution;

// ===== DATASET CARDS FILTER =====
function initDatasetFilter() {
  const cards = document.querySelectorAll('.dataset-card');
  const search = document.querySelector('.dataset-search');
  if (!cards.length) return;

  window.applyFilter = function(filter) {
    cards.forEach(card => {
      const domain = card.dataset.domain || '';
      const diff = card.dataset.difficulty || '';
      const match = filter === 'all' || domain === filter || diff === filter;
      card.style.display = match ? '' : 'none';
      if (match) card.style.animation = 'fadeInUp 0.4s ease';
    });
  };

  if (search) {
    search.addEventListener('input', () => {
      const q = search.value.toLowerCase();
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }
}
initDatasetFilter();

// ===== LEADERBOARD SORT =====
function initLeaderboard() {
  const rows = document.querySelectorAll('.lb-row');
  rows.forEach((row, i) => {
    row.style.animationDelay = `${i * 0.05}s`;
    row.classList.add('animate-fade-up');
  });
}
initLeaderboard();

// ===== SMOOTH SCROLL CTA =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== MODAL =====
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('open');
}
function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('open');
}
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
});
window.openModal = openModal;
window.closeModal = closeModal;

// ===== STREAK ANIMATION =====
function animateStreak() {
  const flames = document.querySelectorAll('.streak-flame');
  flames.forEach((f, i) => {
    f.style.animationDelay = `${i * 0.15}s`;
    f.classList.add('animate-bounce');
  });
}
animateStreak();

// ===== TYPING EFFECT =====
function typeEffect(el, text, speed = 45) {
  if (!el) return;
  el.textContent = '';
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += text[i++];
    if (i >= text.length) clearInterval(timer);
  }, speed);
}
const typingEl = document.querySelector('[data-typing]');
if (typingEl) typeEffect(typingEl, typingEl.dataset.typing);
