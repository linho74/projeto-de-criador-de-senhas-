const CHAR_SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>/?'
};

const CONFUSING_CHARS = /[il1Lo0O]/g;

function getRandomSecureInt(max) {
  const array = new Uint32Array(1);
  const maxSafe = Math.floor(4294967296 / max) * max;
  let val;
  
  do {
    window.crypto.getRandomValues(array);
    val = array[0];
  } while (val >= maxSafe);
  
  return val % max;
}

export function generatePassword({ length, upper, lower, numbers, symbols, excludeSimilar }) {
  let pool = '';
  const guaranteed = [];

  const filterPool = (str) => excludeSimilar ? str.replace(CONFUSING_CHARS, '') : str;

  if (upper) {
    const chars = filterPool(CHAR_SETS.upper);
    if (chars.length > 0) {
      pool += chars;
      guaranteed.push(chars[getRandomSecureInt(chars.length)]);
    }
  }
  if (lower) {
    const chars = filterPool(CHAR_SETS.lower);
    if (chars.length > 0) {
      pool += chars;
      guaranteed.push(chars[getRandomSecureInt(chars.length)]);
    }
  }
  if (numbers) {
    const chars = filterPool(CHAR_SETS.numbers);
    if (chars.length > 0) {
      pool += chars;
      guaranteed.push(chars[getRandomSecureInt(chars.length)]);
    }
  }
  if (symbols) {
    const chars = filterPool(CHAR_SETS.symbols);
    if (chars.length > 0) {
      pool += chars;
      guaranteed.push(chars[getRandomSecureInt(chars.length)]);
    }
  }

  if (pool.length === 0) return '';

  const passwordChars = [...guaranteed];
  const remainingLength = length - passwordChars.length;

  for (let i = 0; i < remainingLength; i++) {
    passwordChars.push(pool[getRandomSecureInt(pool.length)]);
  }

  for (let i = passwordChars.length - 1; i > 0; i--) {
    const j = getRandomSecureInt(i + 1);
    [passwordChars[i], passwordChars[j]] = [passwordChars[j], passwordChars[i]];
  }

  return passwordChars.join('');
}

export function assessPasswordStrength(password) {
  if (!password) return { score: 0, label: 'Vazia' };

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 28;

  const len = password.length;
  if (len === 0 || poolSize === 0) return { score: 0, label: 'Insegura' };

  const entropy = len * Math.log2(poolSize);

  if (entropy < 45 || len < 8) {
    return { score: 1, label: 'Fraca' };
  } else if (entropy < 65 || len < 12) {
    return { score: 2, label: 'Média' };
  } else if (entropy < 85 || len < 16) {
    return { score: 3, label: 'Forte' };
  } else {
    return { score: 4, label: 'Excelente' };
  }
}
