export const fmtR = (n) => {
  if (!n && n !== 0) return 'R0';
  if (n >= 1_000_000) return `R${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `R${(n / 1_000).toFixed(0)}K`;
  return `R${n.toLocaleString()}`;
};

export const getInitials = (name = '') =>
  name.split(' ').map(w => w[0]).join('').slice(0, 3).toUpperCase();

export const randomColor = () =>
  ['#F26522','#FFB81C','#D72E1C','#2E8B57','#4A6B8A'][Math.floor(Math.random() * 5)];

export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const todayStr = () => new Date().toISOString().slice(0, 10);

export const fmtDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
};
