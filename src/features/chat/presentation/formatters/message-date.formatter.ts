/** « 2 janv. 2027, 14:05 » ; vide si la date manque ou est invalide. */
export function formatMessageDate(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = date.toLocaleString('fr-FR', { month: 'short' }).replace('.', '');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${month} ${date.getFullYear()}, ${hours}:${minutes}`;
}
