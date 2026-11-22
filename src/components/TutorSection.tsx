import { useState, useEffect } from 'react';
import { GraduationCap, Vote, CheckCircle2, MessageSquare, Plus, Trash2, Globe, School, Sparkles, Send, ThumbsUp, ThumbsDown, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useTutors } from '@/hooks/useTutors';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface PollVote {
  choice: 'keep' | 'remove';
  comment?: string;
  timestamp: string;
}

const STORAGE_VOTE_KEY = 'lunchlit_tutor_poll_vote';
const STORAGE_COMMENTS_KEY = 'lunchlit_tutor_poll_comments';

const INITIAL_BASE_VOTES = {
  keep: 0,
  remove: 0,
};

const DEFAULT_COMMENTS: Array<{ text: string; choice: string; author: string }> = [];

export function TutorSection() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { tutors, isLoading, addTutor, deleteTutor } = useTutors(profile?.school_id);
  const [open, setOpen] = useState(false);
  const [userVote, setUserVote] = useState<'keep' | 'remove' | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_VOTE_KEY);
      return stored ? (JSON.parse(stored).choice as 'keep' | 'remove') : null;
    } catch {
      return null;
    }
  });

  const [voteCounts, setVoteCounts] = useState(() => {
    try {
      const storedExtra = localStorage.getItem('lunchlit_tutor_poll_counts');
      if (storedExtra) {
        const parsed = JSON.parse(storedExtra);
        if (parsed.keep === 86 && parsed.remove === 54) {
          localStorage.removeItem('lunchlit_tutor_poll_counts');
          return INITIAL_BASE_VOTES;
        }
        return parsed;
      }
      return INITIAL_BASE_VOTES;
    } catch {
      return INITIAL_BASE_VOTES;
    }
  });

  const [commentInput, setCommentInput] = useState('');
  const [comments, setComments] = useState<Array<{ text: string; choice: string; author: string }>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_COMMENTS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.some(c => c.author === 'High School Senior' || c.author === 'AP Student')) {
          localStorage.removeItem(STORAGE_COMMENTS_KEY);
          return [];
        }
        return parsed;
      }
      return [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    name: '',
    subject: '',
    availability: '',
    description: '',
    is_online: false,
    contact_info: '',
  });

  const totalVotes = voteCounts.keep + voteCounts.remove;
  const keepPct = totalVotes > 0 ? Math.round((voteCounts.keep / totalVotes) * 100) : 0;
  const removePct = totalVotes > 0 ? 100 - keepPct : 0;

  const handleVote = (choice: 'keep' | 'remove') => {
    const prev = userVote;
    const newCounts = { ...voteCounts };

    if (prev === choice) return;

    if (prev) {
      newCounts[prev] = Math.max(0, newCounts[prev] - 1);
    }
    newCounts[choice] += 1;

    setUserVote(choice);
    setVoteCounts(newCounts);

    try {
      localStorage.setItem(STORAGE_VOTE_KEY, JSON.stringify({ choice, timestamp: new Date().toISOString() }));
      localStorage.setItem('lunchlit_tutor_poll_counts', JSON.stringify(newCounts));
    } catch {}

    toast.success(`🗳️ Your vote to ${choice.toUpperCase()} the Tutoring tab has been recorded!`);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const newComment = {
      text: commentInput.trim(),
      choice: userVote || 'feedback',
      author: profile?.full_name || (user ? 'Student' : 'Guest Student'),
    };

    const updated = [newComment, ...comments];
    setComments(updated);
    setCommentInput('');

    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(updated));
    } catch {}

    toast.success('💬 Feedback submitted! Thank you for helping shape LunchLit.');
  };

  const handleSubmitTutor = () => {
    if (!form.name || !form.subject) return;
    addTutor.mutate(
      {
        name: form.name,
        subject: form.subject,
        availability: form.availability || null,
        description: form.description || null,
        is_online: form.is_online,
        contact_info: form.contact_info || null,
        rating: 5.0,
        school_id: form.is_online ? null : (profile?.school_id || null),
      },
      {
        onSuccess: () => {
          setOpen(false);
          setForm({ name: '', subject: '', availability: '', description: '', is_online: false, contact_info: '' });
          toast.success('Tutor listed in directory!');
        },
      }
    );
  };

  return (
    <section className="space-y-6 max-w-3xl mx-auto animate-fade-up">
      {/* Hero Banner with Poll Announcement */}
      <Card className="card-elevated border-primary/30 bg-gradient-to-br from-primary/10 via-background to-secondary/30 shadow-md">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-primary flex items-center justify-center text-white shadow-md">
                <Vote className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-extrabold text-xl text-foreground">
                    Community Poll: Tutoring Tab
                  </h2>
                  <Badge variant="secondary" className="text-[10px] bg-primary/20 text-primary border-primary/30">
                    Active Vote
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Should we keep this tab or replace it with other tools? Have your say below!
                </p>
              </div>
            </div>

            <Badge variant="outline" className="text-xs font-mono self-start sm:self-center px-3 py-1">
              📊 {totalVotes} Votes Cast
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-2">
          {/* Voting Options */}
          <div className="grid sm:grid-cols-2 gap-3.5">
            {/* Option A: Keep */}
            <div
              onClick={() => handleVote('keep')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer relative ${
                userVote === 'keep'
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-sm'
                  : 'border-border/80 bg-card hover:border-emerald-500/50 hover:bg-card/80'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <ThumbsUp className="w-4 h-4" />
                  </span>
                  <h3 className="font-bold text-sm text-foreground">Keep Tutoring Tab</h3>
                </div>
                {userVote === 'keep' && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Valuable for connecting with school peers, finding local tutors, and study groups.
              </p>
              <div className="mt-3 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>{voteCounts.keep} votes</span>
                <span>{keepPct}%</span>
              </div>
              <Progress value={keepPct} className="h-2 mt-1.5 bg-secondary [&>div]:bg-emerald-500" />
            </div>

            {/* Option B: Remove */}
            <div
              onClick={() => handleVote('remove')}
              className={`p-4 rounded-xl border-2 transition-all cursor-pointer relative ${
                userVote === 'remove'
                  ? 'border-amber-500 bg-amber-500/10 shadow-sm'
                  : 'border-border/80 bg-card hover:border-amber-500/50 hover:bg-card/80'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <ThumbsDown className="w-4 h-4" />
                  </span>
                  <h3 className="font-bold text-sm text-foreground">Remove / Replace Tab</h3>
                </div>
                {userVote === 'remove' && (
                  <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                Rarely used; replace with more college prep tools, scholarship alerts, or essay feedback.
              </p>
              <div className="mt-3 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
                <span>{voteCounts.remove} votes</span>
                <span>{removePct}%</span>
              </div>
              <Progress value={removePct} className="h-2 mt-1.5 bg-secondary [&>div]:bg-amber-500" />
            </div>
          </div>

          {/* User Vote Status */}
          {userVote ? (
            <div className="p-3 rounded-lg bg-secondary/50 border border-border/70 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                You voted to <strong className="text-foreground capitalize">{userVote}</strong> the tab.
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleVote(userVote === 'keep' ? 'remove' : 'keep')}
                className="h-6 text-[11px] underline text-primary hover:text-primary/80"
              >
                Change to {userVote === 'keep' ? 'Remove' : 'Keep'}
              </Button>
            </div>
          ) : (
            <div className="text-center py-1 text-xs text-muted-foreground font-medium flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Click an option above to cast your vote!
            </div>
          )}

          {/* Feedback Submission Box */}
          <form onSubmit={handleAddComment} className="pt-2 space-y-2">
            <Label className="text-xs font-semibold">
              What would you replace it with or how can we improve it? (Optional Feedback)
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. Add essay review, study buddy matchmaking, or replace with SAT prep..."
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className="text-xs bg-card"
              />
              <Button type="submit" size="sm" disabled={!commentInput.trim()} className="gap-1 shrink-0 text-xs">
                <Send className="w-3 h-3" /> Submit
              </Button>
            </div>
          </form>

          {/* Community Feedback Snippets */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> Recent Student Feedback
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-xs text-muted-foreground italic py-2 text-center">
                  No feedback submitted yet. Cast your vote or share your suggestion above!
                </p>
              ) : (
                comments.map((c, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-secondary/30 border border-border/40 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground text-[11px]">{c.author}</span>
                      <Badge variant="outline" className={`text-[10px] ${c.choice === 'keep' ? 'text-emerald-600 border-emerald-500/20' : 'text-amber-600 border-amber-500/20'}`}>
                        {c.choice === 'keep' ? 'Voted Keep' : 'Voted Remove'}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{c.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Collapsible Tutor Directory (Under Evaluation) */}
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="tutors" className="border rounded-2xl px-4 bg-card shadow-sm">
          <AccordionTrigger className="hover:no-underline py-4">
            <div className="flex items-center gap-3 text-left">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-foreground">Current Tutor Directory (Under Review)</h3>
                <p className="text-xs text-muted-foreground">Preview active peer tutors while the community poll is open</p>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-4 space-y-4">
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-muted-foreground">
                {tutors?.length || 0} peer tutors listed
              </span>
              {user && (
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline" className="text-xs h-7 gap-1">
                      <Plus className="w-3.5 h-3.5" /> Add Tutor Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>List as a Peer Tutor</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 pt-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Your Name</Label>
                        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Alex Chen" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Subject / Specialization</Label>
                        <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. AP Calculus BC, Biology, Chemistry" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Availability</Label>
                        <Input value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} placeholder="e.g. Weekday afternoons, lunch blocks" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Contact Information</Label>
                        <Input value={form.contact_info} onChange={(e) => setForm({ ...form, contact_info: e.target.value })} placeholder="e.g. Discord handle or school email" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Bio / Qualifications</Label>
                        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Scored 5 on AP exam, 800 Math SAT..." rows={2} />
                      </div>
                      <Button onClick={handleSubmitTutor} className="w-full text-xs font-bold">
                        Publish Tutor Listing
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {tutors && tutors.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {tutors.map((t) => (
                  <Card key={t.id} className="p-3 bg-secondary/20 border-border/60">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-xs text-foreground">{t.name}</h4>
                        <Badge variant="secondary" className="text-[10px] mt-0.5">{t.subject}</Badge>
                      </div>
                      {user?.id === t.user_id && (
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => deleteTutor.mutate(t.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                    {t.description && <p className="text-[11px] text-muted-foreground mt-1.5">{t.description}</p>}
                    {t.contact_info && (
                      <p className="text-[10px] font-mono text-primary mt-2">Contact: {t.contact_info}</p>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-muted-foreground border border-dashed rounded-xl">
                No active tutors currently listed.
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
export default TutorSection;
