export const taka = (n = 0) =>
  '৳' + Number(n || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 });

export const dateShort = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const dateTime = (d) =>
  new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const STATUS_STYLES = {
  pending:   { label: 'Pending',   cls: 'bg-amber-500/15 text-amber-300' },
  accepted:  { label: 'Accepted',  cls: 'bg-sprout text-leaf-700' },
  packed:    { label: 'Packed',    cls: 'bg-sky-500/15 text-sky-300' },
  shipped:   { label: 'Shipped',   cls: 'bg-rose-950/70 text-rose-200' },
  delivered: { label: 'Delivered', cls: 'bg-leaf text-white' },
  cancelled: { label: 'Cancelled', cls: 'bg-clay/15 text-clay' }
};

export const imgSrc = (url, width = 800) => {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
  }
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return (import.meta.env.VITE_API_URL || '') + url;
};