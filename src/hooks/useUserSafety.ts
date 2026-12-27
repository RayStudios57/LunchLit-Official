import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { ReportTargetType } from '@/lib/moderation';

export interface BlockedUserEntry {
  userId: string;
  label: string;
  blockedAt: string;
}

export interface ReportPayload {
  targetType: ReportTargetType;
  targetId: string;
  reportedUserId?: string | null;
  reason: string;
  details?: string;
  preview?: string;
}

const SAFETY_EVENT = 'lunchlit_safety_updated';
const STORAGE_PREFIX = 'lunchlit_blocked_users_';
const REPORTS_FALLBACK_KEY = 'lunchlit_local_reports';

function getStorageKey(userId?: string | null) {
  return `${STORAGE_PREFIX}${userId || 'guest'}`;
}

function readBlockedUsers(userId?: string | null): BlockedUserEntry[] {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useUserSafety() {
  const { user } = useAuth();
  const [blockedUsers, setBlockedUsers] = useState<BlockedUserEntry[]>(() =>
    readBlockedUsers(user?.id)
  );
  const [isReporting, setIsReporting] = useState(false);

  // Sync whenever user changes or another component updates blocked list
  useEffect(() => {
    setBlockedUsers(readBlockedUsers(user?.id));
    const handleSync = () => {
      setBlockedUsers(readBlockedUsers(user?.id));
    };
    window.addEventListener(SAFETY_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(SAFETY_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [user?.id]);

  const persistBlocked = useCallback(
    (next: BlockedUserEntry[]) => {
      setBlockedUsers(next);
      try {
        localStorage.setItem(getStorageKey(user?.id), JSON.stringify(next));
      } catch {}
      window.dispatchEvent(new Event(SAFETY_EVENT));
    },
    [user?.id]
  );

  const blockUser = useCallback(
    (targetUserId: string, label?: string) => {
      if (!targetUserId || targetUserId === user?.id) return;
      const current = readBlockedUsers(user?.id);
      if (current.some((b) => b.userId === targetUserId)) {
        toast.info('This user is already blocked.');
        return;
      }
      const next: BlockedUserEntry[] = [
        {
          userId: targetUserId,
          label: label?.trim() || 'Blocked Student',
          blockedAt: new Date().toISOString(),
        },
        ...current,
      ];
      persistBlocked(next);
      toast.success('User blocked', {
        description: 'Their posts, replies, and messages are now hidden. You can unblock them anytime in Settings.',
      });
    },
    [user?.id, persistBlocked]
  );

  const unblockUser = useCallback(
    (targetUserId: string) => {
      const current = readBlockedUsers(user?.id);
      const next = current.filter((b) => b.userId !== targetUserId);
      persistBlocked(next);
      toast.success('User unblocked');
    },
    [user?.id, persistBlocked]
  );

  const isBlocked = useCallback(
    (targetUserId?: string | null) => {
      if (!targetUserId) return false;
      return blockedUsers.some((b) => b.userId === targetUserId);
    },
    [blockedUsers]
  );

  const reportContent = useCallback(
    async (payload: ReportPayload) => {
      setIsReporting(true);
      const sanitizedPreview = payload.preview
        ? payload.preview.replace(/\s+/g, ' ').trim().slice(0, 140)
        : undefined;

      const reportRecord = {
        targetType: payload.targetType,
        targetId: payload.targetId,
        reportedUserId: payload.reportedUserId || null,
        reason: payload.reason,
        details: payload.details?.trim().slice(0, 500) || '',
        preview: sanitizedPreview,
        reportedAt: new Date().toISOString(),
      };

      try {
        if (user?.id) {
          const { error } = await supabase.from('user_suggestions').insert({
            user_id: user.id,
            category: 'ugc_report',
            status: 'pending',
            title: `[Report: ${payload.targetType}] ${payload.reason}`,
            description: JSON.stringify(reportRecord),
          });
          if (error) throw error;
        } else {
          // Local fallback for unauthenticated state
          const raw = localStorage.getItem(REPORTS_FALLBACK_KEY);
          const list = raw ? JSON.parse(raw) : [];
          list.unshift(reportRecord);
          localStorage.setItem(REPORTS_FALLBACK_KEY, JSON.stringify(list.slice(0, 50)));
        }

        toast.success('Report submitted', {
          description: 'Thank you for keeping LunchLit safe. Our moderation team will review this report.',
        });
        return true;
      } catch (err: any) {
        console.warn('Failed to submit report remotely, saving locally:', err);
        try {
          const raw = localStorage.getItem(REPORTS_FALLBACK_KEY);
          const list = raw ? JSON.parse(raw) : [];
          list.unshift(reportRecord);
          localStorage.setItem(REPORTS_FALLBACK_KEY, JSON.stringify(list.slice(0, 50)));
        } catch {}
        toast.success('Report recorded', {
          description: 'We saved your report for review.',
        });
        return true;
      } finally {
        setIsReporting(false);
      }
    },
    [user?.id]
  );

  return {
    blockedUsers,
    blockUser,
    unblockUser,
    isBlocked,
    reportContent,
    isReporting,
  };
}
