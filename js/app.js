import { generatePassword, assessPasswordStrength } from './generator.js';
import { saveToHistory, getHistory, clearHistory } from './storage.js';

const passwordOutput = document.getElementById('passwordOutput');
const outputWrapper = document.getElementById('outputWrapper');
const lengthSlider = document.getElementById('lengthSlider');
const lengthDisplay = document.getElementById('lengthDisplay');
const includeUpper = document.getElementById('includeUpper');
const includeLower = document.getElementById('includeLower');
const includeNumbers = document.getElementById('includeNumbers');
const includeSymbols = document.getElementById('includeSymbols');
const excludeSimilar = document.getElementById('excludeSimilar');

const strengthText = document.getElementById('strengthText');
const strengthBars = document.getElementById('strengthBars');

const generateBtn = document.getElementById('generateBtn');
const regenerateBtn = document.getElementById('regenerateBtn');
const copyBtn = document.getElementById('copyBtn');
const copyTooltip = document.getElementById('copyTooltip');

const themeToggle = document.getElementById('themeToggle');

const historyHeader = document.getElementById('historyHeader');
const historyArrow = document.getElementById('historyArrow');
const historyContent = document.getElementById('historyContent');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

let currentPassword = '';

function init() {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  loadTheme();

  lengthSlider.addEventListener('input', handleLengthSlider);
  generateBtn.addEventListener('click', triggerPasswordGeneration);
  regenerateBtn.addEventListener('click', triggerPasswordGeneration);
  copyBtn.addEventListener('click', copyPasswordToClipboard);
  themeToggle.addEventListener('click', toggleTheme);
  
  historyHeader.addEventListener('click', toggleHistoryDrawer);
  clearHistoryBtn.addEventListener('click', handleClearHistory);

  triggerPasswordGeneration();
  renderHistory();
}

function handleLengthSlider(e) {
  const value = e.target.value;
  lengthDisplay.textContent = value;
  const percentage = ((value - lengthSlider.min) / (lengthSlider.max - lengthSlider.min)) * 100;
  lengthSlider.style.background = `linear-gradient(to right, var(--accent-purple) 0%, var(--accent-purple) ${percentage}%, rgba(255, 255, 255, 0.1) ${percentage}%, rgba(255, 255, 255, 0.1) 100%)`;
}

function triggerPasswordGeneration() {
  const config = {
    length: parseInt(lengthSlider.value, 10),
    upper: includeUpper.checked,
    lower: includeLower.checked,
    numbers: includeNumbers.checked,
    symbols: includeSymbols.checked,
    excludeSimilar: excludeSimilar.checked
  };

  if (!config.upper && !config.lower && !config.numbers && !config.symbols) {
    passwordOutput.textContent = 'Escolha pelo menos 1 grupo!';
    passwordOutput.classList.add('placeholder');
    currentPassword = '';
    updateStrengthMeter('');
    return;
  }

  const pwd = generatePassword(config);
  currentPassword = pwd;

  passwordOutput.textContent = pwd;
  passwordOutput.classList.remove('placeholder');

  outputWrapper.classList.add('active-generation');
  setTimeout(() => {
    outputWrapper.classList.remove('active-generation');
  }, 400);

  saveToHistory(pwd);
  renderHistory();
  updateStrengthMeter(pwd);
}

async function copyPasswordToClipboard() {
  if (!currentPassword) return;

  try {
    await navigator.clipboard.writeText(currentPassword);
    showTooltip('Copiado!');
  } catch (error) {
    const textArea = document.createElement('textarea');
    textArea.value = currentPassword;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showTooltip('Copiado!');
    } catch (err) {
      showTooltip('Erro ao copiar');
    }
    document.body.removeChild(textArea);
  }
}

function showTooltip(message) {
  copyTooltip.textContent = message;
  copyTooltip.classList.add('show');
  
  const copyIcon = copyBtn.querySelector('i');
  if (copyIcon) {
    copyIcon.setAttribute('data-lucide', 'check');
    lucide.createIcons({ attrs: { class: 'logo-icon' } });
  }

  setTimeout(() => {
    copyTooltip.classList.remove('show');
    if (copyIcon) {
      copyIcon.setAttribute('data-lucide', 'copy');
      lucide.createIcons();
    }
  }, 1500);
}

function updateStrengthMeter(pwd) {
  const result = assessPasswordStrength(pwd);
  strengthText.textContent = result.label;

  const bars = strengthBars.children;
  for (let i = 0; i < bars.length; i++) {
    bars[i].style.backgroundColor = 'transparent';
    bars[i].style.borderColor = 'var(--text-muted)';
  }

  let color = '';
  switch (result.score) {
    case 1:
      color = 'var(--strength-weak)';
      strengthText.style.color = color;
      break;
    case 2:
      color = 'var(--strength-medium)';
      strengthText.style.color = color;
      break;
    case 3:
      color = 'var(--strength-strong)';
      strengthText.style.color = color;
      break;
    case 4:
      color = 'var(--strength-secure)';
      strengthText.style.color = color;
      break;
    default:
      strengthText.style.color = 'var(--text-muted)';
  }

  for (let i = 0; i < result.score; i++) {
    bars[i].style.backgroundColor = color;
    bars[i].style.borderColor = color;
    bars[i].style.boxShadow = `0 0 8px ${color}`;
  }
}

function renderHistory() {
  const list = getHistory();
  historyList.innerHTML = '';

  if (list.length === 0) {
    historyList.innerHTML = `<li class="empty-history">Nenhuma senha recente gerada</li>`;
    return;
  }

  list.forEach((item, idx) => {
    const li = document.createElement('li');
    li.className = 'history-item';
    li.style.animationDelay = `${idx * 0.05}s`;

    const masked = '•'.repeat(Math.min(12, item.password.length));

    li.innerHTML = `
      <div class="history-pwd-wrap">
        <span class="history-pwd" data-raw="${item.password}">${masked}</span>
        <span class="option-desc" style="display: block; margin-top: 2px;">Gerada às ${item.timestamp}</span>
      </div>
      <div class="history-actions">
        <button class="icon-btn copy-hist-btn" aria-label="Copiar senha do histórico">
          <i data-lucide="copy" style="width: 16px; height: 16px;"></i>
        </button>
        <button class="icon-btn reveal-hist-btn" aria-label="Revelar senha">
          <i data-lucide="eye" style="width: 16px; height: 16px;"></i>
        </button>
      </div>
    `;

    const pwdEl = li.querySelector('.history-pwd');
    const revealBtn = li.querySelector('.reveal-hist-btn');
    const copyHistBtn = li.querySelector('.copy-hist-btn');

    let isRevealed = false;
    revealBtn.addEventListener('click', () => {
      isRevealed = !isRevealed;
      pwdEl.textContent = isRevealed ? item.password : '•'.repeat(Math.min(12, item.password.length));
      const icon = revealBtn.querySelector('i');
      icon.setAttribute('data-lucide', isRevealed ? 'eye-off' : 'eye');
      lucide.createIcons();
    });

    copyHistBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(item.password);
        showTooltip('Copiada!');
      } catch (err) {
        console.error("Failed to copy from history", err);
      }
    });

    historyList.appendChild(li);
  });

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

function handleClearHistory() {
  clearHistory();
  renderHistory();
}

function toggleHistoryDrawer() {
  const isOpen = historyContent.classList.contains('open');
  if (isOpen) {
    historyContent.classList.remove('open');
    historyArrow.classList.remove('open');
    historyHeader.setAttribute('aria-expanded', 'false');
  } else {
    historyContent.classList.add('open');
    historyArrow.classList.add('open');
    historyHeader.setAttribute('aria-expanded', 'true');
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('aura_theme', newTheme);
  
  const icon = themeToggle.querySelector('i');
  icon.setAttribute('data-lucide', newTheme === 'dark' ? 'moon' : 'sun');
  lucide.createIcons();
}

function loadTheme() {
  const savedTheme = localStorage.getItem('aura_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  const icon = themeToggle.querySelector('i');
  if (icon) {
    icon.setAttribute('data-lucide', savedTheme === 'dark' ? 'moon' : 'sun');
  }
}

document.addEventListener('DOMContentLoaded', init);
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  init();
}
