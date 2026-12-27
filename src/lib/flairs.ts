/**
 * LunchLit Profile Flairs (v1.5)
 *
 * Fun optional flair pills displayed alongside a student's name and badge showcase.
 * Saved per-user in localStorage and synced across views via custom events.
 */

export interface ProfileFlair {
  id: string;
  label: string;
  emoji: string;
  className: string;
  description: string;
}

export const PROFILE_FLAIRS: ProfileFlair[] = [
  {
    id: 'night_owl',
    label: 'Night Owl',
    emoji: '🌙',
    className: 'bg-indigo-500/15 text-indigo-400 border-indigo-400/30',
    description: 'Late-night focus sessions',
  },
  {
    id: 'year_end_2026',
    label: '2026 Legend',
    emoji: '🎆',
    className: 'bg-amber-500/15 text-amber-400 border-amber-400/35',
    description: 'Ended 2026 strong on LunchLit',
  },
  {
    id: 'winter_vibes',
    label: 'Winter Edition',
    emoji: '❄️',
    className: 'bg-cyan-500/15 text-cyan-400 border-cyan-400/30',
    description: 'Chilling in v1.5',
  },
  {
    id: 'coffee_powered',
    label: 'Coffee Powered',
    emoji: '☕',
    className: 'bg-orange-500/15 text-orange-400 border-orange-400/30',
    description: 'Fueled by caffeine & checklists',
  },
  {
    id: 'early_bird',
    label: 'Early Bird',
    emoji: '🌅',
    className: 'bg-rose-500/15 text-rose-400 border-rose-400/30',
    description: 'Ready before first bell',
  },
  {
    id: 'honor_roll',
    label: 'Honor Roll',
    emoji: '🏅',
    className: 'bg-yellow-500/15 text-yellow-500 border-yellow-400/35',
    description: 'Academic excellence',
  },
  {
    id: 'code_wizard',
    label: 'Code Wizard',
    emoji: '💻',
    className: 'bg-sky-500/15 text-sky-400 border-sky-400/30',
    description: 'Building apps & solving bugs',
  },
  {
    id: 'stem_builder',
    label: 'STEM Builder',
    emoji: '🚀',
    className: 'bg-blue-500/15 text-blue-400 border-blue-400/30',
    description: 'Science, tech, engineering & math',
  },
  {
    id: 'bookworm',
    label: 'Bookworm',
    emoji: '📚',
    className: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/30',
    description: 'Always reading something new',
  },
  {
    id: 'creative',
    label: 'Creative',
    emoji: '🎨',
    className: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-400/30',
    description: 'Art, design & writing',
  },
  {
    id: 'study_beats',
    label: 'Study Beats',
    emoji: '🎧',
    className: 'bg-violet-500/15 text-violet-400 border-violet-400/30',
    description: 'Locked in with chill radio',
  },
  {
    id: 'varsity',
    label: 'Varsity',
    emoji: '⚡',
    className: 'bg-lime-500/15 text-lime-500 border-lime-400/30',
    description: 'Athlete & scholar',
  },
  {
    id: 'college_bound',
    label: 'College Bound',
    emoji: '🎓',
    className: 'bg-purple-500/15 text-purple-400 border-purple-400/30',
    description: 'Grinding applications & essays',
  },
  {
    id: 'first_gen',
    label: 'First Gen',
    emoji: '🌟',
    className: 'bg-teal-500/15 text-teal-400 border-teal-400/30',
    description: 'Blazing a new path',
  },
  {
    id: 'class_2027',
    label: "Class of '27",
    emoji: '🎒',
    className: 'bg-primary/15 text-primary border-primary/30',
    description: '2027 graduating class',
  },
  {
    id: 'class_2028',
    label: "Class of '28",
    emoji: '📘',
    className: 'bg-primary/15 text-primary border-primary/30',
    description: '2028 graduating class',
  },
  {
    id: 'class_2029',
    label: "Class of '29",
    emoji: '✨',
    className: 'bg-primary/15 text-primary border-primary/30',
    description: '2029 graduating class',
  },
  {
    id: 'class_2030',
    label: "Class of '30",
    emoji: '🌱',
    className: 'bg-primary/15 text-primary border-primary/30',
    description: '2030 graduating class',
  },
  {
    id: 'lunchlit_og',
    label: 'LunchLit OG',
    emoji: '🔥',
    className: 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-400/40',
    description: 'Here from the early days',
  },
];

const FLAIR_PREFIX = 'lunchlit_profile_flair_';
export const FLAIR_EVENT = 'lunchlit_flair_updated';

export function getFlairById(id?: string | null): ProfileFlair | null {
  if (!id || id === 'none') return null;
  return PROFILE_FLAIRS.find((f) => f.id === id) || null;
}

export function getStoredFlairId(userId?: string | null): string | null {
  try {
    return localStorage.getItem(`${FLAIR_PREFIX}${userId || 'guest'}`);
  } catch {
    return null;
  }
}

export function setStoredFlairId(userId: string | null | undefined, flairId: string | null): void {
  try {
    const key = `${FLAIR_PREFIX}${userId || 'guest'}`;
    if (!flairId || flairId === 'none') {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, flairId);
    }
    window.dispatchEvent(new Event(FLAIR_EVENT));
  } catch {
    // ignore storage errors
  }
}
