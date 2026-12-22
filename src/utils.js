// Small helpers shared by components.

export const isExternal = (href = '') => /^https?:\/\//i.test(href);

export function formatDate(iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', options).format(d);
}

export const dateParts = (iso) => ({
  day: formatDate(iso, { day: '2-digit' }),
  month: formatDate(iso, { month: 'short' }),
  year: formatDate(iso, { year: 'numeric' }),
});

export const hashString = (str = '') => {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) % 100000;
  return h;
};

// "4/3" -> 1.333
export const ratioToNumber = (ratio = '4/3') => {
  const [a, b] = String(ratio).split('/').map(Number);
  return b ? a / b : a || 1;
};
