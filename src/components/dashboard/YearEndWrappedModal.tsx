import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  Timer,
  Award,
  Crown,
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
  const totalTasks = safeTasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const safeEntries = entries || [];
  const totalHours = safeEntries.reduce((sum, e) => sum + (e.hours_spent || 0), 0);

  const safeSchools = schools || [];
  const reachCount = safeSchools.filter((s) => s.is_reach).length;
  const matchCount = safeSchools.filter((s) => s.is_match).length;
  const safetyCount = safeSchools.filter((s) => s.is_safety).length;

  const badgeCount = unlocked.length;
  const totalBadges = ALL_BADGES_INCLUDING_MASTER.length;
  const badgePct = totalBadges > 0 ? Math.round((badgeCount / totalBadges) * 100) : 0;
  const unlockedBadgeObjs = ALL_BADGES_INCLUDING_MASTER.filter((b) => unlocked.includes(b.key)).slice(0, 6);

  const taskStreak = parseInt(localStorage.getItem('lunchlit_task_streak') || '0', 10) || 0;
  const totalPomodoros = parseInt(localStorage.getItem('lunchlit_pomodoro_total_sessions') || '0', 10) || 0;
  const focusMinutes = totalPomodoros * 25;

  const activeThemeName = themes.find((t) => t.id === theme)?.name || theme;
  const displayName = profile?.full_name?.split(' ')[0] || 'Student';

  const didNothing =
    completedTasks === 0 &&
    safeEntries.length === 0 &&
    safeSchools.length === 0 &&
    badgeCount === 0 &&
    taskStreak === 0 &&
    totalPomodoros === 0;

  const getArchetype = () => {
    if (didNothing) return { title: 'Ghost Mode', emoji: '🌵', desc: "broski this account is dryer than my dm's" };
    if (safeSchools.length >= 5 && safeEntries.length >= 3) return { title: 'Admissions Architect', emoji: '🎓', desc: 'Building a standout college portfolio step by step.' };
    if (completedTasks >= 15 || taskStreak >= 7) return { title: 'Locked-In Legend', emoji: '🔥', desc: 'Relentless consistency all year long.' };
    if (totalPomodoros >= 5) return { title: 'Deep Focus Scholar', emoji: '🎧', desc: 'Master of timers, focus blocks, and chill study beats.' };
    if (badgeCount >= 10) return { title: 'Badge Hunter', emoji: '🏅', desc: 'Collecting LunchLit achievements like trophies.' };
    return { title: 'Rising Star', emoji: '✨', desc: 'Great start — 2027 is going to be huge.' };
  };

  const archetype = getArchetype();

  const handleCopySummary = async () => {
    const text = didNothing
      ? `✨ My 2026 LunchLit Recap\n🌵 "broski this account is dryer than my dm's"\n— LunchLit v1.5 (https://lunchlit.vercel.app)`
      : [
          `✨ My 2026 LunchLit Recap — ${archetype.emoji} ${archetype.title}`,
          `✅ Tasks Completed: ${completedTasks}/${totalTasks} (${completionRate}%)`,
          `🔥 Streak: ${taskStreak} days • ⏱️ Focus Sessions: ${totalPomodoros} (${focusMinutes} min)`,
          `🏅 Badges Unlocked: ${badgeCount}/${totalBadges} (${badgePct}%)`,
          `🏆 Brag Sheet Wins: ${safeEntries.length}${totalHours > 0 ? ` (${totalHours} hrs)` : ''}`,
          `🎓 Target Colleges: ${safeSchools.length} (${reachCount} Reach / ${matchCount} Match / ${safetyCount} Safety)`,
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
    // Slide 0: Intro / Instant Dry-Account Roast
    <div key="welcome" className="py-6 text-center space-y-4">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-400 text-xs font-bold uppercase tracking-wide">
        <Sparkles className="w-3.5 h-3.5" />
        2026 Year-End Wrapped
      </div>
      {didNothing ? (
        <>
          <div className="text-5xl">🌵</div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground leading-tight">
            broski this account is dryer than my dm&apos;s
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
            Zero tasks done, zero brag sheet wins, zero focus sessions... not a single crumb of productivity yet. Let&apos;s fix that in 2027, {displayName}.
          </p>
        </>
      ) : (
        <>
          <h2 className="font-display text-3xl font-extrabold bg-gradient-to-r from-cyan-400 via-primary to-amber-400 bg-clip-text text-transparent">
            That’s a wrap, {displayName}!
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
            Swipe through your 2026 LunchLit journey — every number here is 100% real from your account.
          </p>
        </>
      )}
      <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
        <Badge variant="outline" className="text-xs">v1.5 Year-End Edition</Badge>
        <ProfileFlairBadge userId={user?.id} />
      </div>
    </div>,

    // Slide 1: Tasks & Grind
    <div key="tasks" className="py-5 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Chapter 1 · Getting Things Done
        </p>
        <h3 className="font-display text-2xl font-bold">Your Task Grind</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-1">
          <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
          <p className="text-3xl font-extrabold font-mono text-foreground">{completedTasks}</p>
          <p className="text-xs text-muted-foreground">Completed Tasks</p>
        </div>
        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 text-center space-y-1">
          <Sparkles className="w-6 h-6 text-primary mx-auto" />
          <p className="text-3xl font-extrabold font-mono text-foreground">{completionRate}%</p>
          <p className="text-xs text-muted-foreground">Completion Rate</p>
        </div>
      </div>
      <div className="space-y-1.5">
        <Progress value={completionRate} className="h-2.5 bg-secondary [&>div]:bg-emerald-500" />
        <p className="text-xs text-center text-muted-foreground">
          {completedTasks === 0
            ? "broski this account is dryer than my dm's — check off at least one task!"
            : `${completedTasks} of ${totalTasks} tracked tasks crushed.`}
        </p>
      </div>
    </div>,

    // Slide 2: Streak & Pomodoro Focus
    <div key="focus" className="py-5 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Chapter 2 · Locked-In Energy
        </p>
        <h3 className="font-display text-2xl font-bold">Streaks &amp; Deep Focus</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-center space-y-1">
          <Flame className="w-6 h-6 text-orange-500 mx-auto" />
          <p className="text-3xl font-extrabold font-mono text-foreground">{taskStreak}</p>
          <p className="text-xs text-muted-foreground">Day Streak</p>
        </div>
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-center space-y-1">
          <Timer className="w-6 h-6 text-cyan-400 mx-auto" />
          <p className="text-3xl font-extrabold font-mono text-foreground">{totalPomodoros}</p>
          <p className="text-xs text-muted-foreground">Focus Sessions</p>
        </div>
      </div>
      <p className="text-xs text-center text-muted-foreground">
        {focusMinutes > 0
          ? `That’s roughly ${focusMinutes} minutes of pure Pomodoro focus.`
          : 'Try launching one 25-minute Pomodoro timer with Study Beats Radio.'}
      </p>
    </div>,

    // Slide 3: Achievements & Badges
    <div key="badges" className="py-5 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Chapter 3 · Trophy Case
        </p>
        <h3 className="font-display text-2xl font-bold">
          {badgeCount} / {totalBadges} Badges
        </h3>
      </div>
      <Progress value={badgePct} className="h-2.5 bg-secondary [&>div]:bg-amber-500" />
      {unlockedBadgeObjs.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          {unlockedBadgeObjs.map((b) => (
            <Badge key={b.key} variant="secondary" className="text-xs py-1 px-2.5 gap-1">
              <span>{b.icon}</span>
              <span>{b.name}</span>
            </Badge>
          ))}
        </div>
      ) : (
        <div className="text-center py-2 text-xs text-muted-foreground flex items-center justify-center gap-1.5">
          <Award className="w-4 h-4 text-muted-foreground" />
          <span>No badges unlocked yet — your trophy case is waiting!</span>
        </div>
      )}
    </div>,

    // Slide 4: Brag Sheet Wins
    <div key="brag" className="py-5 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Chapter 4 · Real Impact
        </p>
        <h3 className="font-display text-2xl font-bold">Brag Sheet Highlights</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center space-y-1">
          <Trophy className="w-6 h-6 text-amber-500 mx-auto" />
          <p className="text-3xl font-extrabold font-mono text-foreground">{safeEntries.length}</p>
          <p className="text-xs text-muted-foreground">Logged Wins</p>
        </div>
        <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/20 text-center space-y-1">
          <CheckCircle2 className="w-6 h-6 text-sky-400 mx-auto" />
          <p className="text-3xl font-extrabold font-mono text-foreground">{totalHours}</p>
          <p className="text-xs text-muted-foreground">Total Hours</p>
        </div>
      </div>
      <p className="text-xs text-center text-muted-foreground">
        {safeEntries.length > 0
          ? 'Keep logging wins — future recommendation letters will thank you.'
          : 'Log clubs, volunteer hours, or awards anytime in the Brag Sheet tab.'}
      </p>
    </div>,

    // Slide 5: College Prep
    <div key="college" className="py-5 space-y-4">
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          Chapter 5 · Looking Ahead
        </p>
        <h3 className="font-display text-2xl font-bold">
          {safeSchools.length} Target {safeSchools.length === 1 ? 'School' : 'Schools'}
        </h3>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-center">
          <p className="text-2xl font-extrabold font-mono text-destructive">{reachCount}</p>
          <p className="text-[11px] text-muted-foreground">Reach</p>
        </div>
        <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 text-center">
          <p className="text-2xl font-extrabold font-mono text-warning">{matchCount}</p>
          <p className="text-[11px] text-muted-foreground">Match</p>
        </div>
        <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-center">
          <p className="text-2xl font-extrabold font-mono text-success">{safetyCount}</p>
          <p className="text-[11px] text-muted-foreground">Safety</p>
        </div>
      </div>
      <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1.5">
        <GraduationCap className="w-4 h-4 text-primary shrink-0" />
        <span>
          {safeSchools.length > 0
            ? 'Your dream list is taking shape!'
            : 'Use the new 62+ College Directory in College Prep to quick-add schools.'}
        </span>
      </p>
    </div>,

    // Slide 6: Aesthetic
    <div key="vibe" className="py-5 text-center space-y-4">
      <Palette className="w-8 h-8 text-primary mx-auto" />
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        Chapter 6 · Your Study Vibe
      </p>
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
        Switch between Classic Solid and Animated Scenic backgrounds anytime in Settings or the top header icon.
      </p>
    </div>,

    // Slide 7: Archetype & Share
    <div key="finale" className="py-6 text-center space-y-4">
      <Crown className="w-8 h-8 text-amber-400 mx-auto" />
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
        Your 2026 Title
      </p>
      <h2 className="font-display text-3xl font-extrabold text-foreground">
        {archetype.emoji} {archetype.title}
      </h2>
      <p className="text-sm text-muted-foreground max-w-xs mx-auto font-medium">
        {didNothing ? `"${archetype.desc}"` : archetype.desc}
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
