import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  GraduationCap,
  Flame,
  Palette,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useTasks } from '@/hooks/useTasks';
import { useBragSheet } from '@/hooks/useBragSheet';
import { useTargetSchools } from '@/hooks/useTargetSchools';
import { useAchievements, ALL_BADGES_INCLUDING_MASTER } from '@/hooks/useAchievements';
import { useTheme } from '@/contexts/ThemeContext';
import { ProfileFlairBadge, useProfileFlair } from '@/components/ProfileFlairBadge';
import { toast } from 'sonner';

interface YearEndWrappedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function YearEndWrappedModal({ open, onOpenChange }: YearEndWrappedModalProps) {
  const [slide, setSlide] = useState(0);
  const [copied, setCopied] = useState(false);

  const { user } = useAuth();
  const { profile } = useProfile();
  const { tasks } = useTasks();
  const { entries } = useBragSheet();
  const { schools } = useTargetSchools();
  const { unlocked } = useAchievements();
  const { theme, animatedBackground, themes } = useTheme();
  const { flair } = useProfileFlair(user?.id);

  // 100% real stats pulled straight from the user's live data
  const safeTasks = tasks || [];
  const completedTasks = safeTasks.filter((t) => t.is_completed).length;
  const safeEntries = entries || [];
  const totalHours = safeEntries.reduce((sum, e) => sum + (e.hours_spent || 0), 0);
  const safeSchools = schools || [];
  const badgeCount = unlocked.length;
  const totalBadges = ALL_BADGES_INCLUDING_MASTER.length;
  const taskStreak = parseInt(localStorage.getItem('lunchlit_task_streak') || '0', 10) || 0;
  const activeThemeName = themes.find((t) => t.id === theme)?.name || theme;
  const displayName = profile?.full_name?.split(' ')[0] || 'Student';

  const handleCopySummary = async () => {
    const text = [
      `✨ My 2026 LunchLit Recap`,
      `🏅 Badges Unlocked: ${badgeCount}/${totalBadges}`,
      `✅ Tasks Completed: ${completedTasks}`,
      `🏆 Brag Sheet Wins: ${safeEntries.length}${totalHours > 0 ? ` (${totalHours} hrs)` : ''}`,
      `🎓 Target Colleges: ${safeSchools.length}`,
      `🔥 Current Streak: ${taskStreak} days`,
      `🎨 Theme: ${activeThemeName}${animatedBackground ? ' (Animated Scenic)' : ''}`,
      flair ? `${flair.emoji} Flair: ${flair.label}` : null,
      `— LunchLit v1.5 (https://lunchlit.vercel.app)`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('2026 Recap copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy recap');
    }
  };

  const slides = [
    // Slide 0: Welcome
    <div key="welcome" className="py-6 text-center space-y-4">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-400 text-xs font-bold uppercase tracking-wide">
        <Sparkles className="w-3.5 h-3.5" />
        2026 Year-End Recap
      </div>
      <h2 className="font-display text-3xl font-extrabold bg-gradient-to-r from-cyan-400 via-primary to-amber-400 bg-clip-text text-transparent">
        That’s a wrap, {displayName}!
      </h2>
      <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
        Here’s a snapshot of your real progress on LunchLit as we close out 2026 and head into 2027.
      </p>
      <div className="flex items-center justify-center gap-2 pt-1">
        <Badge variant="outline" className="text-xs">v1.5 Safety &amp; Community Edition</Badge>
        <ProfileFlairBadge userId={user?.id} />
      </div>
    </div>,

    // Slide 1: Productivity & Badges
    <div key="productivity" className="py-4 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Grind &amp; Momentum
        </p>
        <h3 className="font-display text-xl font-bold">Your Daily Progress</h3>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-1">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto" />
          <p className="text-2xl font-extrabold font-mono text-foreground">{completedTasks}</p>
          <p className="text-[11px] text-muted-foreground">Tasks Done</p>
        </div>
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
          <Trophy className="w-5 h-5 text-amber-500 mx-auto" />
          <p className="text-2xl font-extrabold font-mono text-foreground">{badgeCount}</p>
          <p className="text-[11px] text-muted-foreground">of {totalBadges} Badges</p>
        </div>
        <div className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-center space-y-1">
          <Flame className="w-5 h-5 text-orange-500 mx-auto" />
          <p className="text-2xl font-extrabold font-mono text-foreground">{taskStreak}</p>
          <p className="text-[11px] text-muted-foreground">Day Streak</p>
        </div>
      </div>
    </div>,

    // Slide 2: College Prep & Brag Sheet
    <div key="college" className="py-4 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Future Ready
        </p>
        <h3 className="font-display text-xl font-bold">Brag Sheet &amp; College Prep</h3>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 text-center space-y-1">
          <Sparkles className="w-5 h-5 text-primary mx-auto" />
          <p className="text-2xl font-extrabold font-mono text-foreground">{safeEntries.length}</p>
          <p className="text-[11px] text-muted-foreground">Brag Wins</p>
        </div>
        <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-center space-y-1">
          <CheckCircle2 className="w-5 h-5 text-sky-500 mx-auto" />
          <p className="text-2xl font-extrabold font-mono text-foreground">{totalHours}</p>
          <p className="text-[11px] text-muted-foreground">Logged Hrs</p>
        </div>
        <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center space-y-1">
          <GraduationCap className="w-5 h-5 text-purple-500 mx-auto" />
          <p className="text-2xl font-extrabold font-mono text-foreground">{safeSchools.length}</p>
          <p className="text-[11px] text-muted-foreground">Target Schools</p>
        </div>
      </div>
    </div>,

    // Slide 3: Vibe & Share
    <div key="vibe" className="py-5 text-center space-y-4">
      <Palette className="w-8 h-8 text-primary mx-auto" />
      <h3 className="font-display text-2xl font-bold">Your 2026 Aesthetic</h3>
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <Badge variant="secondary" className="text-xs px-3 py-1">
          🎨 {activeThemeName} Theme
        </Badge>
        <Badge variant="outline" className="text-xs px-3 py-1">
          {animatedBackground ? '🌌 Animated Scenic' : '🎯 Classic Solid'}
        </Badge>
        {flair && <ProfileFlairBadge userId={user?.id} />}
      </div>
      <p className="text-xs text-muted-foreground max-w-xs mx-auto">
        Here’s to an even stronger 2027! Share your recap with friends or on Discord.
      </p>
      <Button size="sm" onClick={handleCopySummary} className="gap-1.5 font-semibold">
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        {copied ? 'Copied!' : 'Copy Recap Summary'}
      </Button>
    </div>,
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        if (!val) setSlide(0);
      }}
    >
      <DialogContent className="max-w-md overflow-hidden bg-gradient-to-br from-card via-card to-primary/10 border-primary/30">
        <DialogHeader className="sr-only">
          <DialogTitle>Your 2026 LunchLit Recap</DialogTitle>
        </DialogHeader>

        {slides[slide]}

        {/* Dots & Navigation */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
            disabled={slide === 0}
            className="gap-1 text-xs"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setSlide(i)}
                className={`h-2 rounded-full transition-all ${
                  i === slide ? 'w-5 bg-primary' : 'w-2 bg-muted-foreground/30'
                }`}
              />
            ))}
          </div>
          {slide < slides.length - 1 ? (
            <Button
              size="sm"
              onClick={() => setSlide((s) => Math.min(slides.length - 1, s + 1))}
              className="gap-1 text-xs"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => onOpenChange(false)} className="text-xs">
              Done
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
