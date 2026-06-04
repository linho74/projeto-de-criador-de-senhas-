const HISTORY_KEY = 'aura_shield_history';
const MAX_HISTORY = 5;

export function saveToHistory(password) {
  if (!password) return;

  const history = getHistory();
  
  if (history.length > 0 && history[0].password === password) {
    return;
  }

  history.unshift({
    password,
    timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  });

  if (history.length > MAX_HISTORY) {
    history.pop();
  }

  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export function getHistory() {
  const data = localStorage.getItem(HISTORY_KEY);
  try {
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading history from localStorage:", error);
    return [];
  }
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY);
}
