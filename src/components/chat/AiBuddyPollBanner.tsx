import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useUserSafety } from '@/hooks/useUserSafety';
import { moderateText } from '@/lib/moderation';
import { ReportDialog, type ReportTarget } from '@/components/safety/ReportDialog';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Vote,
  ThumbsUp,
  ThumbsDown,
  CheckCircle2,
  MessageSquare,
  Send,
  ChevronDown,
  ChevronUp,
  Flag,
  Ban,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

const VOTE_CATEGORY = 'ai_buddy_poll_vote';
const COMMENT_CATEGORY = 'ai_buddy_poll_comment';

interface PollRow {
  id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  category: string | null;
  created_at: string;
}

export function AiBuddyPollBanner() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { isBlocked, blockUser } = useUserSafety();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);

  // Live votes from Supabase (100% real, shared across all users, zero fake numbers)
  const { data: votes = [] } = useQuery({
    queryKey: ['ai-buddy-poll-votes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_suggestions')
        .select('id, user_id, title, description, category, created_at')
        .eq('category', VOTE_CATEGORY)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as PollRow[];
    },
    refetchInterval: 20000,
  });

  // Live comments from Supabase
  const { data: comments = [] } = useQuery({
    queryKey: ['ai-buddy-poll-comments'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_suggestions')
        .select('id, user_id, title, description, category, created_at')
        .eq('category', COMMENT_CATEGORY)
        .order('created_at', { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data || []) as PollRow[];
    },
    refetchInterval: 20000,
  });

  // Deduplicate to strictly 1 latest vote per user_id
  const latestVoteByUser = new Map<string, PollRow>();
  for (const v of votes) {
    const key = v.user_id || v.id;
    if (!latestVoteByUser.has(key)) {
      latestVoteByUser.set(key, v);
    }
  }
  const uniqueVotes = Array.from(latestVoteByUser.values());
  const keepCount = uniqueVotes.filter((v) => v.title === 'keep').length;
  const removeCount = uniqueVotes.filter((v) => v.title === 'remove').length;
  const totalVotes = keepCount + removeCount;
  const keepPct = totalVotes > 0 ? Math.round((keepCount / totalVotes) * 100) : 0;
  const removePct = totalVotes > 0 ? 100 - keepPct : 0;

  const myVoteRow = user?.id ? latestVoteByUser.get(user.id) : undefined;
  const myChoice = (myVoteRow?.title === 'keep' || myVoteRow?.title === 'remove'
    ? myVoteRow.title
    : null) as 'keep' | 'remove' | null;

  const castVote = useMutation({
    mutationFn: async (choice: 'keep' | 'remove') => {
      if (!user) throw new Error('Sign in to cast your vote.');
      if (myVoteRow) {
        const { error } = await supabase
          .from('user_suggestions')
          .update({ title: choice, status: 'pending' })
          .eq('id', myVoteRow.id)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('user_suggestions').insert({
          user_id: user.id,
          category: VOTE_CATEGORY,
          title: choice,
          description: 'Live vote on AI Study Buddy tab',
          status: 'pending',
        });
        if (error) throw error;
      }
      return choice;
    },
    onSuccess: (choice) => {
      queryClient.invalidateQueries({ queryKey: ['ai-buddy-poll-votes'] });
      toast.success(
        choice === 'keep'
          ? 'Voted to keep the AI Study Buddy tab!'
          : 'Voted to remove the AI Study Buddy tab!'
      );
    },
    onError: (err: any) => {
      toast.error(err.message || 'Could not record your vote.');
    },
  });

  const postComment = useMutation({
    mutationFn: async (text: string) => {
      if (!user) throw new Error('Sign in to leave feedback.');
      const mod = moderateText(text, true);
      if (!mod.allowed) {
        throw new Error(mod.reason || 'Comment violates community guidelines.');
      }
      const authorLabel = profile?.is_public && profile?.full_name
        ? profile.full_name
        : 'Student';
      const { error } = await supabase.from('user_suggestions').insert({
        user_id: user.id,
        category: COMMENT_CATEGORY,
        title: authorLabel,
        description: text.trim().slice(0, 400),
        status: myChoice || 'feedback',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['ai-buddy-poll-comments'] });
      toast.success('Feedback posted to the live poll!');
    },
    onError: (err: any) => {
      toast.error(err.message || 'Could not post comment.');
    },
  });

  const visibleComments = comments.filter((c) => !isBlocked(c.user_id));

  return (
    <>
      <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-background to-secondary/30 shadow-sm">
        <CardHeader className="py-3 px-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <Vote className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-sm sm:text-base text-foreground">
                    Community Poll: Remove AI Study Buddy Tab?
                  </h3>
                  <Badge variant="secondary" className="text-[10px] bg-primary/15 text-primary border-primary/30">
                    v1.5 Live Poll
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  The Tutor tab has been retired. Now vote on whether to keep or remove AI Study Buddy!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="outline" className="text-[11px] font-mono">
                {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setExpanded((prev) => !prev)}
                title={expanded ? 'Collapse poll' : 'Expand poll'}
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>

        {expanded && (
          <CardContent className="pt-0 pb-4 px-4 space-y-4">
            {/* Voting Options */}
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => castVote.mutate('keep')}
                disabled={castVote.isPending || !user}
                className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                  myChoice === 'keep'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-border/80 bg-card hover:border-emerald-500/50'
                } ${!user ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold text-sm">
                    <ThumbsUp className="w-4 h-4 text-emerald-500" />
                    Keep AI Study Buddy
                  </span>
                  {myChoice === 'keep' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Useful for homework help, college prep advice, and study guides.
                </p>
                <div className="flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-2.5">
                  <span>{keepCount} {keepCount === 1 ? 'vote' : 'votes'}</span>
                  <span>{keepPct}%</span>
                </div>
                <Progress value={keepPct} className="h-1.5 mt-1 bg-secondary [&>div]:bg-emerald-500" />
              </button>

              <button
                type="button"
                onClick={() => castVote.mutate('remove')}
                disabled={castVote.isPending || !user}
                className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                  myChoice === 'remove'
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-border/80 bg-card hover:border-amber-500/50'
                } ${!user ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold text-sm">
                    <ThumbsDown className="w-4 h-4 text-amber-500" />
                    Remove AI Study Buddy
                  </span>
                  {myChoice === 'remove' && (
                    <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Don’t need it — keep LunchLit focused on scheduling, wellness, and college prep.
                </p>
                <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400 mt-2.5">
                  <span>{removeCount} {removeCount === 1 ? 'vote' : 'votes'}</span>
                  <span>{removePct}%</span>
                </div>
                <Progress value={removePct} className="h-1.5 mt-1 bg-secondary [&>div]:bg-amber-500" />
              </button>
            </div>

            {!user && (
              <p className="text-xs text-muted-foreground text-center">
                Sign in to cast your verified vote (1 vote per student account).
              </p>
            )}

            {/* Real Feedback Comments */}
            <div className="space-y-2.5 pt-2 border-t border-border/50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
                  <MessageSquare className="w-3.5 h-3.5 text-primary" />
                  Real Student Feedback ({visibleComments.length})
                </span>
                <span className="text-[10px] text-muted-foreground">Live database · Moderated</span>
              </div>

              {user && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!commentText.trim()) return;
                    postComment.mutate(commentText);
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share why we should keep or remove AI Study Buddy..."
                    maxLength={400}
                    className="h-8 text-xs bg-background"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-8 px-3 gap-1 text-xs"
                    disabled={!commentText.trim() || postComment.isPending}
                  >
                    <Send className="w-3 h-3" />
                    Post
                  </Button>
                </form>
              )}

              {visibleComments.length === 0 ? (
                <p className="text-xs text-muted-foreground italic py-1">
                  No comments yet — be the first to share real feedback!
                </p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {visibleComments.map((c) => {
                    const isMine = !!user && c.user_id === user.id;
                    return (
                      <div
                        key={c.id}
                        className="p-2 rounded-lg bg-card border border-border/60 text-xs flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-foreground">{c.title}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-muted-foreground break-words mt-0.5">{c.description}</p>
                        </div>
                        {!isMine && user && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              title="Report comment"
                              onClick={() =>
                                setReportTarget({
                                  targetType: 'poll_comment',
                                  targetId: c.id,
                                  reportedUserId: c.user_id,
                                  displayLabel: c.title,
                                  preview: c.description || undefined,
                                })
                              }
                            >
                              <Flag className="w-3 h-3" />
                            </Button>
                            {c.user_id && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                title="Block user"
                                onClick={() => blockUser(c.user_id!, c.title)}
                              >
                                <Ban className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        )}
      </Card>

      <ReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
    </>
  );
}
