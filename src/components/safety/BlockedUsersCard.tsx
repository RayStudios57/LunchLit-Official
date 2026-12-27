import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Ban, ShieldCheck, Unlock } from 'lucide-react';
import { useUserSafety } from '@/hooks/useUserSafety';
import { formatDistanceToNow } from 'date-fns';

export function BlockedUsersCard() {
  const { blockedUsers, unblockUser } = useUserSafety();

  return (
    <Card className="card-elevated">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-display text-base flex items-center gap-2">
            <Ban className="w-4 h-4 text-destructive" />
            Blocked Users &amp; Safety
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {blockedUsers.length} Blocked
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Posts, replies, and messages from blocked users are hidden across Community and Friends.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {blockedUsers.length === 0 ? (
          <div className="flex items-center gap-2.5 text-xs text-muted-foreground p-3 rounded-lg bg-secondary/40 border border-border/50">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>You haven’t blocked anyone. You can block or report any user or post directly from Community or Friends chat.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {blockedUsers.map((entry) => (
              <div
                key={entry.userId}
                className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border bg-secondary/30"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{entry.label}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Blocked {formatDistanceToNow(new Date(entry.blockedAt), { addSuffix: true })}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs gap-1 shrink-0"
                  onClick={() => unblockUser(entry.userId)}
                >
                  <Unlock className="w-3.5 h-3.5" />
                  Unblock
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
