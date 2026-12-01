export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email is required.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: 'Empty', color: 'bg-slate-600' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  const map = [
    { label: 'Weak', color: 'bg-rose-500' },
    { label: 'Fair', color: 'bg-amber-500' },
    { label: 'Good', color: 'bg-sky-500' },
    { label: 'Strong', color: 'bg-emerald-500' },
  ];
  const idx = Math.max(0, Math.min(score - 1, 3));
  return { score, ...map[idx] };
}

export function validateBetAmount(amount, balance) {
  const num = Number(amount);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num <= 0) {
    return 'Enter a whole number of at least 1 token.';
  }
  if (num > balance) {
    return 'Insufficient token balance.';
  }
  return '';
}