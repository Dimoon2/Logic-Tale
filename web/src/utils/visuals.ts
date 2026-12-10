export function getItemEmoji(itemId: string): string {
  const id = itemId.toLowerCase();
  if (id.includes('llave')) return '🔑';
  if (id.includes('mapa') || id.includes('fragmento') || id.includes('ruta')) return '🗺️';
  if (id.includes('vela') || id.includes('antorcha') || id.includes('linterna')) return '🕯️';
  if (id.includes('cafe') || id.includes('taza')) return '☕';
  if (id.includes('gafete') || id.includes('credencial') || id.includes('tarjeta') || id.includes('contacto')) return '🪪';
  if (id.includes('informe') || id.includes('diario') || id.includes('bitacora')) return '📖';
  if (id.includes('carta') || id.includes('sobre')) return '✉️';
  if (id.includes('paraguas')) return '☂️';
  if (id.includes('flor')) return '🌹';
  if (id.includes('direccion')) return '📍';
  if (id.includes('medallon') || id.includes('moneda') || id.includes('oro') || id.includes('tesoro')) return '🏅';
  if (id.includes('huella') || id.includes('lupa')) return '🔎';
  if (id.includes('panuelo')) return '🧣';
  if (id.includes('billete') || id.includes('boleto')) return '🎫';
  if (id.includes('testimonio')) return '💬';
  if (id.includes('chip') || id.includes('codigo')) return '💾';
  if (id.includes('traje')) return '🧑‍🚀';
  if (id.includes('agua')) return '💧';
  if (id.includes('radio')) return '📻';
  if (id.includes('espada') || id.includes('daga')) return '⚔️';
  if (id.includes('pocion') || id.includes('frasco')) return '🧪';
  return '✨';
}

export function formatItemName(itemId: string): string {
  return itemId.replaceAll('_', ' ');
}

export function getGenreIcon(genre: string, hasErrors?: boolean): string {
  if (hasErrors) return '🧪';
  const g = genre.toLowerCase();
  if (g.includes('pirat')) return '🏴‍☠️';
  if (g.includes('comedia')) return '🎭';
  if (g.includes('cyber')) return '🤖';
  if (g.includes('horror')) return '💀';
  if (g.includes('misterio')) return '🫆';
  if (g.includes('apocalip')) return '☣️';
  if (g.includes('romance')) return '💌';
  if (g.includes('ciencia')) return '🛰️';
  return '📜';
}

export function formatStoryTitle(title: string): string {
  // Si viene todo en mayusculas (ej. "EL MAPA DE LA CALAVERA ROJA"), lo vuelve mas legible
  if (title === title.toUpperCase() && title.length > 4) {
    return title
      .toLowerCase()
      .split(' ')
      .map((word, idx) => {
        if (idx > 0 && ['de', 'del', 'la', 'las', 'el', 'los', 'y', 'en', 'bajo'].includes(word)) {
          return word;
        }
        return word.charAt(0).toUpperCase() + word.slice(1);
      })
      .join(' ');
  }
  return title;
}