import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { PROFILE_FLAIRS, setStoredFlairId } from '@/lib/flairs';
import { ProfileFlairBadge, useProfileFlair } from '@/components/ProfileFlairBadge';
import { GoldName } from '@/components/GoldName';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function FlairPickerCard() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { flairId } = useProfileFlair(user?.id);

  const handleSelect = (id: string | null) => {
    setStoredFlairId(user?.id, id);
    if (!id) {
      toast.info('Profile flair cleared');
    } else {
      const found = PROFILE_FLAIRS.find((f) => f.id === id);
      toast.success(`Flair updated to ${found?.emoji} ${found?.label}!`);
    }
  };

  return (
    <Card className="card-elevated">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="font-display text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Profile Flairs
            </CardTitle>
            <CardDescription className="text-xs">
              Pick a flair pill to display right beside your name and showcase badge.
            </CardDescription>
          </div>
          {flairId && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs gap-1 text-muted-foreground"
              onClick={() => handleSelect(null)}
            >
              <X className="w-3 h-3" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Live Preview */}
        <div className="p-3 rounded-xl border border-border/70 bg-secondary/40 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide font-semibold">
            Live Preview
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <GoldName
              name={profile?.full_name || 'Student'}
              email={user?.email}
              showcaseBadge={profile?.showcase_badge}
              className="font-semibold text-sm"
            />
            <ProfileFlairBadge userId={user?.id} />
          </div>
        </div>

        {/* Flair Grid */}
        <div className="flex flex-wrap gap-2">
          {PROFILE_FLAIRS.map((flair) => {
            const selected = flairId === flair.id;
            return (
              <button
                key={flair.id}
                type="button"
                onClick={() => handleSelect(selected ? null : flair.id)}
                title={flair.description}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all',
                  selected
                    ? `${flair.className} ring-2 ring-primary ring-offset-2 ring-offset-background scale-[1.03]`
                    : 'bg-card border-border hover:border-primary/50 text-foreground hover:bg-secondary/60'
                )}
              >
                <span aria-hidden="true">{flair.emoji}</span>
                <span>{flair.label}</span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
