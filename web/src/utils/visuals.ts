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

export function cleanStoryDescription(desc: string): string {
  const parts = desc
    .split('·')
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && !p.toLowerCase().startsWith('objetos'));
  return parts.length > 0 ? parts.join(' · ') : 'Aventura interactiva lista para explorar.';
}

export interface GenreAtmosphere {
  stageBg: string;
  glowTop: string;
  glowBottom: string;
  cardBorder: string;
  optionBtn: string;
  sceneBadge: string;
}

export function getGenreAtmosphere(genre: string): GenreAtmosphere {
  const g = genre.toLowerCase();

  if (g.includes('misterio')) {
    return {
      stageBg:
        'bg-gradient-to-br from-amber-50/90 via-slate-50 to-indigo-50 dark:from-[#0b1124] dark:via-[#121933] dark:to-[#1a152e]',
      glowTop: 'bg-amber-400/15',
      glowBottom: 'bg-indigo-500/15',
      cardBorder: 'border-amber-200/80 dark:border-amber-400/20',
      optionBtn:
        'bg-gradient-to-r from-indigo-700 to-slate-800 hover:from-indigo-600 hover:to-slate-700 dark:from-amber-500/90 dark:to-amber-600 dark:text-slate-950 dark:hover:from-amber-400 dark:hover:to-amber-500',
      sceneBadge: 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
    };
  }

  if (g.includes('horror')) {
    return {
      stageBg:
        'bg-gradient-to-br from-rose-50/80 via-stone-50 to-zinc-100 dark:from-[#160812] dark:via-[#200b1a] dark:to-[#0f0814]',
      glowTop: 'bg-rose-500/15',
      glowBottom: 'bg-purple-700/15',
      cardBorder: 'border-rose-200/80 dark:border-rose-500/25',
      optionBtn:
        'bg-gradient-to-r from-rose-700 to-red-800 hover:from-rose-600 hover:to-red-700 text-white',
      sceneBadge: 'bg-rose-100 text-rose-900 dark:bg-rose-500/20 dark:text-rose-200',
    };
  }

  if (g.includes('cyber')) {
    return {
      stageBg:
        'bg-gradient-to-br from-cyan-50/80 via-slate-50 to-fuchsia-50 dark:from-[#071426] dark:via-[#111036] dark:to-[#220a30]',
      glowTop: 'bg-cyan-400/20',
      glowBottom: 'bg-fuchsia-500/20',
      cardBorder: 'border-cyan-200/80 dark:border-cyan-400/25',
      optionBtn:
        'bg-gradient-to-r from-cyan-600 to-fuchsia-600 hover:from-cyan-500 hover:to-fuchsia-500 text-white',
      sceneBadge: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-500/20 dark:text-cyan-200',
    };
  }

  if (g.includes('romance')) {
    return {
      stageBg:
        'bg-gradient-to-br from-pink-50/80 via-rose-50/50 to-indigo-50 dark:from-[#18112b] dark:via-[#241433] dark:to-[#131933]',
      glowTop: 'bg-pink-400/18',
      glowBottom: 'bg-indigo-400/15',
      cardBorder: 'border-pink-200/80 dark:border-pink-400/25',
      optionBtn:
        'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white',
      sceneBadge: 'bg-pink-100 text-pink-900 dark:bg-pink-500/20 dark:text-pink-200',
    };
  }

  if (g.includes('pirat')) {
    return {
      stageBg:
        'bg-gradient-to-br from-teal-50/80 via-amber-50/40 to-sky-50 dark:from-[#071a22] dark:via-[#0e2430] dark:to-[#181726]',
      glowTop: 'bg-teal-400/18',
      glowBottom: 'bg-amber-400/15',
      cardBorder: 'border-teal-200/80 dark:border-teal-400/25',
      optionBtn:
        'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white',
      sceneBadge: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-teal-200',
    };
  }

  if (g.includes('ciencia')) {
    return {
      stageBg:
        'bg-gradient-to-br from-sky-50/80 via-indigo-50/60 to-slate-100 dark:from-[#060d24] dark:via-[#0d193d] dark:to-[#081c2e]',
      glowTop: 'bg-sky-400/20',
      glowBottom: 'bg-blue-600/18',
      cardBorder: 'border-sky-200/80 dark:border-sky-400/25',
      optionBtn:
        'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white',
      sceneBadge: 'bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-200',
    };
  }

  if (g.includes('apocalip')) {
    return {
      stageBg:
        'bg-gradient-to-br from-orange-50/70 via-stone-100 to-amber-50 dark:from-[#1a120b] dark:via-[#241810] dark:to-[#131118]',
      glowTop: 'bg-orange-500/15',
      glowBottom: 'bg-amber-600/15',
      cardBorder: 'border-orange-200/80 dark:border-orange-400/25',
      optionBtn:
        'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white',
      sceneBadge: 'bg-orange-100 text-orange-900 dark:bg-orange-500/20 dark:text-orange-200',
    };
  }

  if (g.includes('comedia')) {
    return {
      stageBg:
        'bg-gradient-to-br from-violet-50 via-amber-50/50 to-fuchsia-50 dark:from-[#1b1035] dark:via-[#251545] dark:to-[#291334]',
      glowTop: 'bg-amber-400/18',
      glowBottom: 'bg-fuchsia-500/18',
      cardBorder: 'border-violet-200/80 dark:border-violet-400/25',
      optionBtn:
        'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white',
      sceneBadge: 'bg-violet-100 text-violet-900 dark:bg-violet-500/20 dark:text-violet-200',
    };
  }

  return {
    stageBg:
      'bg-gradient-to-br from-violet-50/70 via-white to-teal-50/50 dark:from-[#110b26] dark:via-[#17102f] dark:to-[#101830]',
    glowTop: 'bg-violet-500/15',
    glowBottom: 'bg-teal-400/15',
    cardBorder: 'border-violet-200/80 dark:border-violet-500/25',
    optionBtn:
      'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white',
    sceneBadge: 'bg-violet-100 text-violet-900 dark:bg-violet-500/20 dark:text-violet-200',
  };
}