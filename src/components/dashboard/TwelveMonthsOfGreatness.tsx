import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Trophy,
  CheckCircle2,
  Circle,
  Plus,
  Sparkles,
  Crown,
  Trash2,
  Calendar,
  Pencil,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const MONTHS = [
  { index: 0, short: 'JAN', name: 'January', placeholder: 'e.g., Finish the YRIS essay' },
  { index: 1, short: 'FEB', name: 'February', placeholder: 'e.g., Hold a 5-min Hindi conversation (speaking focus)' },
  { index: 2, short: 'MAR', name: 'March', placeholder: 'e.g., Ace midterms or finish a coding project' },
  { index: 3, short: 'APR', name: 'April', placeholder: 'e.g., Complete AP review packets' },
  { index: 4, short: 'MAY', name: 'May', placeholder: 'e.g., Crush AP exams & finals' },
  { index: 5, short: 'JUN', name: 'June', placeholder: 'e.g., Start summer internship or passion project' },
  { index: 6, short: 'JUL', name: 'July', placeholder: 'e.g., Build portfolio & read 2 books' },
  { index: 7, short: 'AUG', name: 'August', placeholder: 'e.g., Start the new school year strong' },
  { index: 8, short: 'SEP', name: 'September', placeholder: 'e.g., Draft college essay first version' },
  { index: 9, short: 'OCT', name: 'October', placeholder: 'e.g., Submit Early Action apps' },
  { index: 10, short: 'NOV', name: 'November', placeholder: 'e.g., Finish competition submission' },
  { index: 11, short: 'DEC', name: 'December', placeholder: 'e.g., Reflect & crush semester finals' },
];

type GoalStatus = 'not_started' | 'in_progress' | 'completed';

interface MonthlyGoal {
  title: string;
  notes?: string;
  status: GoalStatus;
}

interface TwelveMonthsData {
  yearGoal: string;
  yearGoalCompleted: boolean;
  months: Record<number, MonthlyGoal>;
}

const DEFAULT_DATA: TwelveMonthsData = {
  yearGoal: '',
  yearGoalCompleted: false,
  months: {},
};

function getStorageKey(year: number, userId?: string | null) {
  return `lunchlit_12_months_${year}_${userId || 'guest'}`;
}

function loadData(year: number, userId?: string | null): TwelveMonthsData {
  try {
    const raw = localStorage.getItem(getStorageKey(year, userId));
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw);
    return {
      yearGoal: typeof parsed.yearGoal === 'string' ? parsed.yearGoal : '',
      yearGoalCompleted: !!parsed.yearGoalCompleted,
      months: parsed.months && typeof parsed.months === 'object' ? parsed.months : {},
    };
  } catch {
    return DEFAULT_DATA;
  }
}

export function TwelveMonthsOfGreatness() {
  const { user } = useAuth();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [data, setData] = useState<TwelveMonthsData>(() => loadData(currentYear, user?.id));

  // Year goal editing
  const [editingYearGoal, setEditingYearGoal] = useState(false);
  const [yearGoalDraft, setYearGoalDraft] = useState('');

  // Month modal editing
  const [editingMonth, setEditingMonth] = useState<number | null>(null);
  const [monthTitleDraft, setMonthTitleDraft] = useState('');
  const [monthNotesDraft, setMonthNotesDraft] = useState('');
  const [monthStatusDraft, setMonthStatusDraft] = useState<GoalStatus>('not_started');

  useEffect(() => {
    setData(loadData(selectedYear, user?.id));
  }, [selectedYear, user?.id]);

  const saveData = (next: TwelveMonthsData) => {
    setData(next);
    try {
      localStorage.setItem(getStorageKey(selectedYear, user?.id), JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const openMonthEditor = (monthIndex: number) => {
    const existing = data.months[monthIndex];
    setEditingMonth(monthIndex);
    setMonthTitleDraft(existing?.title || '');
    setMonthNotesDraft(existing?.notes || '');
    setMonthStatusDraft(existing?.status || 'in_progress');
  };

  const handleSaveMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMonth === null) return;
    const trimmed = monthTitleDraft.trim();
    const nextMonths = { ...data.months };

    if (!trimmed) {
      delete nextMonths[editingMonth];
    } else {
      nextMonths[editingMonth] = {
        title: trimmed,
        notes: monthNotesDraft.trim() || undefined,
        status: monthStatusDraft,
      };
    }

    saveData({ ...data, months: nextMonths });
    setEditingMonth(null);
    if (trimmed) {
      toast.success(`${MONTHS[editingMonth].name} goal saved!`);
    }
  };

  const handleClearMonth = () => {
    if (editingMonth === null) return;
    const nextMonths = { ...data.months };
    delete nextMonths[editingMonth];
    saveData({ ...data, months: nextMonths });
    setEditingMonth(null);
    toast.info(`${MONTHS[editingMonth].name} cleared`);
  };

  const toggleMonthComplete = (e: React.MouseEvent, monthIndex: number) => {
    e.stopPropagation();
    const existing = data.months[monthIndex];
    if (!existing) {
      openMonthEditor(monthIndex);
      return;
    }
    const isNowDone = existing.status !== 'completed';
    saveData({
      ...data,
      months: {
        ...data.months,
        [monthIndex]: {
          ...existing,
          status: isNowDone ? 'completed' : 'in_progress',
        },
      },
    });
    if (isNowDone) {
      toast.success(`${MONTHS[monthIndex].name} crushed! 🎉`);
    }
  };

  const openYearGoalEditor = () => {
    setYearGoalDraft(data.yearGoal);
    setEditingYearGoal(true);
  };

  const saveYearGoal = (e: React.FormEvent) => {
    e.preventDefault();
    saveData({ ...data, yearGoal: yearGoalDraft.trim() });
    setEditingYearGoal(false);
    if (yearGoalDraft.trim()) {
      toast.success(`${selectedYear} North Star goal locked in! 🚀`);
    }
  };

  const toggleYearGoalComplete = () => {
    if (!data.yearGoal) {
      openYearGoalEditor();
      return;
    }
    const nextDone = !data.yearGoalCompleted;
    saveData({ ...data, yearGoalCompleted: nextDone });
    if (nextDone) {
      toast.success(`🏆 ${selectedYear} year-long goal achieved!`);
    }
  };

  const setGoalsCount = Object.values(data.months).filter((m) => m?.title?.trim()).length;
  const completedCount = Object.values(data.months).filter((m) => m?.status === 'completed').length;
  const progressPct = Math.round((completedCount / 12) * 100);

  return (
    <Card className="card-elevated border-primary/25 shadow-md overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="font-display text-lg sm:text-xl flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Trophy className="w-5 h-5" />
              </span>
              12 Months of Greatness
              <Badge variant="secondary" className="text-[11px] font-mono bg-primary/10 text-primary border-primary/20">
                {completedCount}/12 Done
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              One focused goal per month, anchored by your overall {selectedYear} year-long goal.
            </CardDescription>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-center">
            {[currentYear - 1, currentYear, currentYear + 1].map((yr) => (
              <Button
                key={yr}
                type="button"
                size="sm"
                variant={selectedYear === yr ? 'default' : 'outline'}
                className="h-7 px-2.5 text-xs font-mono"
                onClick={() => setSelectedYear(yr)}
              >
                {yr}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Overall Year-Long Goal Banner */}
        <div
          className={cn(
            'rounded-xl border-2 p-3.5 sm:p-4 transition-all',
            data.yearGoalCompleted
              ? 'border-emerald-500/60 bg-emerald-500/10'
              : 'border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-primary/5 to-amber-500/10'
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={toggleYearGoalComplete}
                className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400 hover:scale-110 transition-transform"
                title={data.yearGoal ? 'Toggle year goal complete' : 'Set your year goal'}
              >
                {data.yearGoalCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Crown className="w-5 h-5" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  {selectedYear} Year-Long Goal
                </p>
                {data.yearGoal ? (
                  <p
                    className={cn(
                      'text-sm sm:text-base font-bold text-foreground break-words mt-0.5',
                      data.yearGoalCompleted && 'line-through opacity-75'
                    )}
                  >
                    {data.yearGoal}
                  </p>
                ) : (
                  <p className="text-xs sm:text-sm text-muted-foreground italic mt-0.5">
                    Set your big picture goal (e.g., “Get LunchLit to 150 users”)
                  </p>
                )}
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1 shrink-0 bg-card/90"
              onClick={openYearGoalEditor}
            >
              {data.yearGoal ? (
                <>
                  <Pencil className="w-3 h-3" /> Edit
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Set Goal
                </>
              )}
            </Button>
          </div>

          <div className="mt-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium">
              <span>{setGoalsCount}/12 months planned</span>
              <span>{progressPct}% of year completed</span>
            </div>
            <Progress value={progressPct} className="h-2 bg-secondary [&>div]:bg-primary" />
          </div>
        </div>

        {/* 12 Monthly Squares Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {MONTHS.map((m) => {
            const goal = data.months[m.index];
            const isCurrent = selectedYear === currentYear && m.index === currentMonth;
            const isDone = goal?.status === 'completed';
            const hasGoal = !!goal?.title;

            return (
              <div
                key={m.index}
                role="button"
                tabIndex={0}
                onClick={() => openMonthEditor(m.index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openMonthEditor(m.index);
                  }
                }}
                className={cn(
                  'group relative rounded-xl border p-3 min-h-[112px] flex flex-col justify-between text-left cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary',
                  isDone
                    ? 'border-emerald-500/50 bg-emerald-500/10'
                    : isCurrent
                    ? 'border-primary ring-2 ring-primary/30 bg-primary/5'
                    : hasGoal
                    ? 'border-border bg-card hover:border-primary/50'
                    : 'border-dashed border-border bg-secondary/40 hover:border-primary/50 hover:bg-card'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'text-[11px] font-extrabold font-mono tracking-wider',
                        isDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isCurrent
                          ? 'text-primary'
                          : 'text-muted-foreground'
                      )}
                    >
                      {m.short}
                    </span>
                    {isCurrent && (
                      <Badge className="h-4 px-1.5 text-[9px] font-bold bg-primary text-primary-foreground">
                        NOW
                      </Badge>
                    )}
                  </div>

                  {hasGoal && (
                    <button
                      type="button"
                      onClick={(e) => toggleMonthComplete(e, m.index)}
                      className="text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      title={isDone ? 'Mark as in progress' : 'Mark as completed'}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>

                <div className="mt-2 flex-1">
                  {hasGoal ? (
                    <>
                      <p
                        className={cn(
                          'text-xs font-semibold text-foreground leading-snug line-clamp-3',
                          isDone && 'line-through opacity-75'
                        )}
                      >
                        {goal.title}
                      </p>
                      {goal.notes && (
                        <p className="text-[10px] text-muted-foreground mt-1 line-clamp-1">
                          {goal.notes}
                        </p>
                      )}
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground group-hover:text-primary transition-colors">
                      <Plus className="w-3.5 h-3.5" /> Add goal
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>

      {/* Edit Year-Long Goal Dialog */}
      <Dialog open={editingYearGoal} onOpenChange={setEditingYearGoal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              {selectedYear} Year-Long Goal
            </DialogTitle>
            <DialogDescription className="text-xs">
              Your big North Star target for the entire year.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveYearGoal} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="year-goal-input" className="text-xs font-semibold">
                Overall Goal
              </Label>
              <Input
                id="year-goal-input"
                value={yearGoalDraft}
                onChange={(e) => setYearGoalDraft(e.target.value)}
                placeholder="e.g., Get LunchLit to 150 users"
                maxLength={140}
                autoFocus
              />
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditingYearGoal(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Save Year Goal
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Monthly Goal Dialog */}
      <Dialog open={editingMonth !== null} onOpenChange={(o) => !o && setEditingMonth(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              {editingMonth !== null ? `${MONTHS[editingMonth].name} ${selectedYear}` : 'Month Goal'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Pick one clear, meaningful win to chase this month.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveMonth} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="month-goal-title" className="text-xs font-semibold">
                Monthly Goal
              </Label>
              <Input
                id="month-goal-title"
                value={monthTitleDraft}
                onChange={(e) => setMonthTitleDraft(e.target.value)}
                placeholder={editingMonth !== null ? MONTHS[editingMonth].placeholder : 'Your goal'}
                maxLength={120}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="month-goal-notes" className="text-xs font-semibold">
                Focus / Notes (optional)
              </Label>
              <Textarea
                id="month-goal-notes"
                value={monthNotesDraft}
                onChange={(e) => setMonthNotesDraft(e.target.value)}
                placeholder="Key milestones, habits, or how you’ll measure success..."
                rows={3}
                maxLength={300}
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Status</Label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'not_started', label: 'Planned' },
                  { id: 'in_progress', label: 'In Progress' },
                  { id: 'completed', label: 'Completed' },
                ] as const).map((opt) => (
                  <Button
                    key={opt.id}
                    type="button"
                    size="sm"
                    variant={monthStatusDraft === opt.id ? 'default' : 'outline'}
                    className="h-8 text-xs"
                    onClick={() => setMonthStatusDraft(opt.id)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>

            <DialogFooter className="flex items-center justify-between sm:justify-between gap-2">
              {editingMonth !== null && data.months[editingMonth] ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive gap-1"
                  onClick={handleClearMonth}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingMonth(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Goal
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
