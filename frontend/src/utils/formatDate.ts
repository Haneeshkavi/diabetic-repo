export function formatDate(isoString: string): string {
  if (!isoString) return '';
  return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatFullDate(isoString: string): string {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString();
}
