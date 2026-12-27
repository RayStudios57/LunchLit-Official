import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, Flag, AlertTriangle, Trash2, Loader2, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

const REPORT_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'resolved', label: 'Action Taken' },
  { value: 'dismissed', label: 'Dismissed' },
];

interface ParsedReport {
  targetType?: string;
  targetId?: string;
  reportedUserId?: string | null;
  reason?: string;
  details?: string;
  preview?: string;
  reportedAt?: string;
}

function parseReportDescription(desc: string | null): ParsedReport {
  if (!desc) return {};
  try {
    return JSON.parse(desc) as ParsedReport;
  } catch {
    return { details: desc };
  }
}

export function AdminModeration() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: reports = [], isLoading: loadingReports } = useQuery({
    queryKey: ['admin-ugc-reports'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_suggestions')
        .select('*')
        .eq('category', 'ugc_report')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const { data: flaggedMessages = [], isLoading: loadingFlagged } = useQuery({
    queryKey: ['admin-flagged-messages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('direct_messages')
        .select('*')
        .eq('is_flagged', true)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) return [];
      return data || [];
    },
  });

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    const { error } = await supabase
      .from('user_suggestions')
      .update({ status: newStatus })
      .eq('id', reportId);
    if (error) {
      toast({ title: 'Error updating report', description: error.message, variant: 'destructive' });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-ugc-reports'] });
    toast({ title: 'Report status updated' });
  };

  const handleDeleteReportedDiscussion = async (targetId: string, reportId: string) => {
    const { error } = await supabase.from('discussions').delete().eq('id', targetId);
    if (error) {
      toast({ title: 'Could not delete post', description: error.message, variant: 'destructive' });
      return;
    }
    await handleStatusChange(reportId, 'resolved');
    queryClient.invalidateQueries({ queryKey: ['discussions'] });
    toast({ title: 'Reported content deleted & report resolved' });
  };

  const handleClearFlag = async (messageId: string) => {
    const { error } = await supabase
      .from('direct_messages')
      .update({ is_flagged: false, flag_reason: null })
      .eq('id', messageId);
    if (error) {
      toast({ title: 'Error clearing flag', description: error.message, variant: 'destructive' });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-flagged-messages'] });
    toast({ title: 'Message flag cleared' });
  };

  const handleDeleteMessage = async (messageId: string) => {
    const { error } = await supabase.from('direct_messages').delete().eq('id', messageId);
    if (error) {
      toast({ title: 'Error deleting message', description: error.message, variant: 'destructive' });
      return;
    }
    queryClient.invalidateQueries({ queryKey: ['admin-flagged-messages'] });
    toast({ title: 'Flagged message deleted' });
  };

  const pendingCount = reports.filter((r) => (r.status || 'pending') === 'pending').length;

  return (
    <div className="space-y-6">
      {/* User & Content Reports */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-destructive" />
                User &amp; Content Reports ({reports.length})
              </CardTitle>
              <CardDescription>
                Review submitted reports from Community discussions, Friend Chat, and Profiles.
              </CardDescription>
            </div>
            {pendingCount > 0 && (
              <Badge variant="destructive">{pendingCount} Pending</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loadingReports ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm flex flex-col items-center gap-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p>No user or content reports right now. Everything looks clean!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => {
                const parsed = parseReportDescription(report.description);
                const canDeleteDiscussion =
                  (parsed.targetType === 'discussion' || parsed.targetType === 'reply') &&
                  !!parsed.targetId &&
                  report.status !== 'resolved';

                return (
                  <Card key={report.id} className="border-border/80">
                    <CardContent className="pt-4 space-y-2">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs capitalize">
                              {parsed.targetType || 'content'}
                            </Badge>
                            <span className="font-semibold text-sm">
                              {parsed.reason || report.title}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              • {format(new Date(report.created_at), 'MMM d, yyyy h:mm a')}
                            </span>
                          </div>
                          {parsed.preview && (
                            <p className="text-xs text-muted-foreground bg-secondary/50 p-2 rounded border border-border/50 italic">
                              "{parsed.preview}"
                            </p>
                          )}
                          {parsed.details && (
                            <p className="text-xs text-foreground">
                              <span className="text-muted-foreground font-medium">Reporter note:</span>{' '}
                              {parsed.details}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {canDeleteDiscussion && (
                            <Button
                              variant="destructive"
                              size="sm"
                              className="h-8 text-xs gap-1"
                              onClick={() => handleDeleteReportedDiscussion(parsed.targetId!, report.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete Post
                            </Button>
                          )}
                          <Select
                            value={report.status || 'pending'}
                            onValueChange={(v) => handleStatusChange(report.id, v)}
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {REPORT_STATUSES.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value} className="text-xs">
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Auto-Flagged Direct Messages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
            Auto-Flagged Chat Messages ({flaggedMessages.length})
          </CardTitle>
          <CardDescription>
            Messages automatically caught by LunchLit's chat moderation filter.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingFlagged ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : flaggedMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No flagged chat messages awaiting review.
            </p>
          ) : (
            <div className="space-y-2.5">
              {flaggedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 flex items-start justify-between gap-3 flex-wrap"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{msg.flag_reason || 'Flagged for review'}</span>
                      <span className="text-muted-foreground font-normal">
                        • {format(new Date(msg.created_at), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <p className="text-sm text-foreground break-words">{msg.content}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => handleClearFlag(msg.id)}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="h-8 text-xs gap-1"
                      onClick={() => handleDeleteMessage(msg.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
