/**
 * LunchLit Content & Chat Moderation Utility
 *
 * Provides word-boundary-safe filtering for profanity, hate speech, harassment,
 * self-harm encouragement, and explicit content without false-positives on
 * normal academic words like "class", "assignment", "pass", or "compass".
 */

export type ModerationSeverity = 'none' | 'warn' | 'block';

export interface ModerationResult {
  allowed: boolean;
  flagged: boolean;
  reason: string | null;
  severity: ModerationSeverity;
}

// Severe violations: strictly blocked before posting/sending
const BLOCKED_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'hate speech / slur', regex: /\b(n[i1!|]gg[e3a@4]r?s?|f[a@4]gg?[o0]ts?|r[e3]t[a@4]rd(ed|s)?|k[i1]ke|sp[i1]c|ch[i1]nk)\b/i },
  { label: 'self-harm harassment', regex: /\b(kys|kill\s+your\s*self|go\s+die|commit\s+suicide)\b/i },
  { label: 'explicit sexual solicitation', regex: /\b(send\s+nudes?|sext(ing)?|porn(hub)?|xxx)\b/i },
  { label: 'severe threat', regex: /\b(i('?m|\s+am)?\s+going\s+to\s+kill\s+you|i'?ll\s+kill\s+you|shoot\s+up\s+the\s+school)\b/i },
];

// Moderate profanity: flagged for moderation review (blocked in public discussions, flagged in DMs)
const FLAGGED_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'profanity', regex: /\b(fuck(ing|er|ed|s)?|shit(ty|ting|s)?|bitch(es|y|ing)?|cunt(s)?|dick(head)?s?|pussy|cock(sucker)?|asshole(s)?|dumbass|bullshit|motherfucker|mf)\b/i },
  { label: 'inappropriate word', regex: /\b(ass|nude|nudes|bastard|whore|slut)\b/i },
];

// Excessively repetitive spam check (e.g. "aaaaaaaaaaaaaaa" or repeated identical words)
function isSpamText(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length >= 25 && /(.)\1{14,}/i.test(trimmed)) return true;
  return false;
}

/**
 * Evaluate text for safety compliance.
 * @param text Raw user input
 * @param strictPublic When true (e.g. public Discussion boards / poll comments),
 *                     flagged profanity is also blocked rather than merely flagged.
 */
export function moderateText(text: string, strictPublic = false): ModerationResult {
  const clean = text.trim();
  if (!clean) {
    return { allowed: true, flagged: false, reason: null, severity: 'none' };
  }

  for (const rule of BLOCKED_PATTERNS) {
    if (rule.regex.test(clean)) {
      return {
        allowed: false,
        flagged: true,
        reason: `Blocked for ${rule.label}. Please keep LunchLit respectful and school-safe.`,
        severity: 'block',
      };
    }
  }

  if (isSpamText(clean)) {
    return {
      allowed: false,
      flagged: true,
      reason: 'Message looks like repetitive spam. Please revise and try again.',
      severity: 'block',
    };
  }

  for (const rule of FLAGGED_PATTERNS) {
    if (rule.regex.test(clean)) {
      return {
        allowed: !strictPublic,
        flagged: true,
        reason: strictPublic
          ? `Contains inappropriate language (${rule.label}). Please revise before posting to the community.`
          : `Flagged for ${rule.label}`,
        severity: strictPublic ? 'block' : 'warn',
      };
    }
  }

  return { allowed: true, flagged: false, reason: null, severity: 'none' };
}

export const REPORT_REASONS = [
  { id: 'harassment', label: 'Harassment or Bullying' },
  { id: 'hate_speech', label: 'Hate Speech or Slurs' },
  { id: 'inappropriate', label: 'Inappropriate or NSFW Content' },
  { id: 'spam', label: 'Spam or Scam' },
  { id: 'self_harm', label: 'Self-Harm or Safety Concern' },
  { id: 'academic_dishonesty', label: 'Cheating / Academic Dishonesty' },
  { id: 'other', label: 'Other' },
] as const;

export type ReportTargetType = 'discussion' | 'reply' | 'direct_message' | 'user' | 'poll_comment';
