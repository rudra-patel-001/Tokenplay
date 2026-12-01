export function maskId(rawId) {
  if (!rawId) return 'U***000';
  const str = String(rawId).trim();
  if (str.includes('***')) return str;
  const clean = str.replace(/[^a-zA-Z0-9]/g, '');
  if (clean.length <= 3) return `${clean[0] || 'U'}***${clean.slice(-1) || '1'}`;
  return `${clean[0].toUpperCase()}***${clean.slice(-3)}`;
}