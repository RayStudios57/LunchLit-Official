import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { FLAIR_EVENT, getFlairById, getStoredFlairId, type ProfileFlair } from '@/lib/flairs';

export function useProfileFlair(userId?: string | null) {
  const [flairId, setFlairId] = useState<string | null>(() => getStoredFlairId(userId));

  useEffect(() => {
    setFlairId(getStoredFlairId(userId));
    const onChange = () => setFlairId(getStoredFlairId(userId));
    window.addEventListener(FLAIR_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(FLAIR_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, [userId]);

  const flair: ProfileFlair | null = getFlairById(flairId);
  return { flairId, flair };
}

interface ProfileFlairBadgeProps {
  flairId?: string | null;
  userId?: string | null;
  compact?: boolean;
  className?: string;
}

export function ProfileFlairBadge({
  flairId: explicitFlairId,
  userId,
  compact = false,
  className,
}: ProfileFlairBadgeProps) {
  const { flair: userFlair } = useProfileFlair(userId);
  const flair = explicitFlairId !== undefined ? getFlairById(explicitFlairId) : userFlair;

  if (!flair) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap select-none',
        compact ? 'px-1.5 py-0 text-[10px] leading-4' : 'px-2 py-0.5 text-[11px]',
        flair.className,
        className
      )}
      title={flair.description}
    >
      <span aria-hidden="true">{flair.emoji}</span>
      <span>{flair.label}</span>
    </span>
  );
}
