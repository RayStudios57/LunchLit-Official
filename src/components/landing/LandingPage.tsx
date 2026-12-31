import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ThemeLogo } from '@/components/ThemeLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  HeartPulse,
  CalendarDays,
  Sparkles,
  Award,
  GraduationCap,
  Timer,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  Bot,
  Trophy,
  MessageCircle,
  FileText,
  Github,
  Youtube,
  LayoutDashboard,
  Landmark,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface LandingPageProps {
  onGetStarted?: () => void;
}

const LINKEDIN_ARTICLE_URL =
  'https://www.linkedin.com/pulse/from-scattered-strategic-how-students-built-lunchlit-power-0xvtc/';

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Robust hover popover states
  const [logoHovered, setLogoHovered] = useState(false);
  const [badgeHovered, setBadgeHovered] = useState(false);

  const handleLaunch = () => {
    sessionStorage.setItem('lunchlit_entered', 'true');
    if (onGetStarted) {
      onGetStarted();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary flex flex-col">
      {/* Top Release Banner */}
      <div className="w-full bg-gradient-to-r from-primary/15 via-amber-500/15 to-primary/15 border-b border-primary/20 py-2 px-4 text-center text-xs font-medium">
        <div className="container mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Badge
            variant="outline"
            className="bg-primary/20 border-primary/40 text-primary text-[10px] font-bold tracking-wider uppercase px-2 py-0.5"
          >
            v1.5 Safety &amp; Community Edition
          </Badge>
          <span className="font-semibold text-foreground">
            Congressional App Challenge 2026 Submission &amp; College Prep Opportunity Engine
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/90 border-b border-border/60">
        <div className="container mx-auto flex items-center justify-between py-3.5 px-4 sm:px-6">
          {/* Logo on the left of Title + Subtitle under it smaller */}
          <div className="relative flex items-center gap-3">
            {/* Logo container with hover card */}
            <div
              className="relative cursor-pointer group"
              onMouseEnter={() => setLogoHovered(true)}
              onMouseLeave={() => setLogoHovered(false)}
              onClick={handleLaunch}
            >
              <ThemeLogo size="lg" className="group-hover:scale-105 transition-transform duration-300 drop-shadow-sm" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-background" />

              {/* Hover Tooltip / Popover over Logo */}
              {logoHovered && (
                <div
                  className="absolute left-0 top-full mt-2 z-50 p-3 rounded-xl bg-card border-2 border-primary/40 shadow-2xl text-left w-72 sm:w-80 animate-fade-in"
                  onMouseEnter={() => setLogoHovered(true)}
                  onMouseLeave={() => setLogoHovered(false)}
                >
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    old article link:
                  </p>
                  <a
                    href={LINKEDIN_ARTICLE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-primary underline break-all hover:text-primary/80 flex items-center gap-1.5"
                  >
                    <span>{LINKEDIN_ARTICLE_URL}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              )}
            </div>

            {/* Title and subtitle */}
            <div className="flex flex-col cursor-pointer" onClick={handleLaunch}>
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-2xl sm:text-3xl tracking-tight text-foreground bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text">
                  LunchLIT
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30 uppercase tracking-widest hidden sm:inline-block">
                  v1.5
                </span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-muted-foreground tracking-tight -mt-0.5">
                your school companion
              </span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#award-section" className="hover:text-foreground transition-colors">Awards &amp; Recognition</a>
            <a href="#features-section" className="hover:text-foreground transition-colors">Core Features</a>
            <a href="#college-prep" className="hover:text-foreground transition-colors">College Prep</a>
            <a href="#community" className="hover:text-foreground transition-colors">Community</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Button
                variant="default"
                size="sm"
                onClick={handleLaunch}
                className="text-xs sm:text-sm font-semibold shadow-md shadow-primary/20 gap-1.5"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/auth')}
                  className="text-xs sm:text-sm font-medium"
                >
                  Sign In
                </Button>
                <Button
                  size="sm"
                  onClick={handleLaunch}
                  className="text-xs sm:text-sm font-semibold shadow-md shadow-primary/20 gap-1.5"
                >
                  Launch App <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Welcome Pitch */}
      <section className="relative pt-12 pb-14 sm:pt-16 sm:pb-20 overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 sm:px-6 text-center max-w-4xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/80 border border-border/80 text-foreground text-xs sm:text-sm font-medium mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Built by a student, for students </span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl lg:text-7xl leading-[1.08] tracking-tight text-foreground">
            Your all-in-one school companion for{' '}
            <span className="bg-gradient-to-r from-primary via-amber-500 to-primary bg-clip-text text-transparent">
              academics, wellness &amp; college prep.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Stop juggling 8 disconnected apps. LunchLit organizes your daily class schedule, tracks GPA and goals, guides homework with an intelligent AI tutor, boosts personal fitness, and prepares your Common App Brag Sheet.
          </p>

          <div className="mt-8 flex justify-center items-center">
            <Button
              size="lg"
              onClick={handleLaunch}
              className="w-full sm:w-auto px-10 py-6 text-base font-semibold shadow-lg shadow-primary/25 gap-2.5"
            >
              Enter LunchLit Free <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap justify-center items-center gap-y-2 gap-x-6 text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> 100% Free &amp; Ad-Free
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Progressive Web App (PWA)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Common App PDF Ready
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Private &amp; Secure
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: Winter of Code Award Winner & Congressional App Challenge */}
      <section
        id="award-section"
        className="py-14 sm:py-20 bg-card/60 border-y border-border/60 relative overflow-hidden"
      >
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge variant="outline" className="mb-2.5 text-primary border-primary/30">
              National Recognition &amp; STEM Leadership
            </Badge>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-foreground">
              Award-Winning Impact &amp; Congressional Recognition
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Recognized in premier tech showcases and submitted for America's top congressional STEM competition.
            </p>
          </div>

          {/* Two-Column Grid: Left = Winter of Code Award, Right = Congressional App Challenge */}
          <div className="grid lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
            {/* Left Column (5 cols): Winter of Code Award Winner */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="relative p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-primary/10 via-card to-card border-2 border-primary/30 shadow-xl text-center h-full flex flex-col justify-between">
                <div className="flex flex-col items-center">
                  <Badge className="bg-amber-500/15 text-amber-500 border-amber-500/30 uppercase tracking-widest text-[11px] font-bold px-3 py-1 mb-4 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" />
                    Winter of Code Social Winner
                  </Badge>

                  {/* Award Badge Image with Hover Card */}
                  <div
                    className="relative cursor-pointer transition-transform duration-300 hover:scale-105"
                    onMouseEnter={() => setBadgeHovered(true)}
                    onMouseLeave={() => setBadgeHovered(false)}
                  >
                    <img
                      src="/winter-of-code-award.png"
                      alt="Winter of Code Social Award Winner Badge"
                      className="w-48 sm:w-56 h-auto object-contain drop-shadow-2xl mx-auto rounded-2xl"
                    />

                    {/* Hover indicator pill */}
                    <div className="mt-2.5 bg-foreground text-background text-[11px] font-bold px-3 py-1 rounded-full shadow-lg border border-border inline-flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
                      <ExternalLink className="w-3 h-3 text-primary" />
                      <span>Hover or tap for article</span>
                    </div>

                    {/* Popover on hover over badge */}
                    {badgeHovered && (
                      <div
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-50 p-4 rounded-xl bg-card border-2 border-primary/40 shadow-2xl text-left w-72 sm:w-80 animate-fade-in"
                        onMouseEnter={() => setBadgeHovered(true)}
                        onMouseLeave={() => setBadgeHovered(false)}
                      >
                        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                          old article link:
                        </p>
                        <a
                          href={LINKEDIN_ARTICLE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-primary underline break-all hover:text-primary/80 flex items-center gap-1.5"
                        >
                          <span>{LINKEDIN_ARTICLE_URL}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    )}
                  </div>

                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-foreground mt-5">
                    Winter of Code Award Winner
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    Celebrated by Code Social &amp; Code Your Dreams for student-driven educational software and community impact.
                  </p>
                </div>

                {/* Explicit Clickable Article Link */}
                <div className="mt-5 pt-4 border-t border-border/60 w-full text-center">
                  <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">
                    old article link:
                  </p>
                  <a
                    href={LINKEDIN_ARTICLE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold transition-colors border border-primary/20 break-all text-center"
                  >
                    <span>{LINKEDIN_ARTICLE_URL}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column (7 cols): How I Applied to Congressional App Challenge */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-blue-500/10 via-card to-card border-2 border-blue-500/30 shadow-xl text-left h-full flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <Badge className="bg-blue-500/15 text-blue-500 border-blue-500/30 uppercase tracking-widest text-[11px] font-bold px-3 py-1 flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5" />
                      2026 CAC — 7th Place (20.40/25)
                    </Badge>
                    <span className="text-[11px] text-muted-foreground font-semibold">U.S. House of Representatives STEM</span>
                  </div>

                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0 shadow-sm">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-xl sm:text-2xl text-foreground">
                        Congressional App Challenge 2026
                      </h3>
                      <p className="text-xs text-muted-foreground font-medium mt-0.5">
                        Created &amp; Submitted by Student Developer Ramakrishna Krishna
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    <p>
                      I officially applied and submitted <strong>LunchLit</strong> to the <strong>Congressional App Challenge</strong> for Illinois&apos; 7th Congressional District (Office of Rep. Danny K. Davis), earning <strong>7th place with an average judging score of 20.40 out of 25 points</strong>.
                    </p>
                    <p>
                      <strong>Why I built LunchLit:</strong> High school students are overwhelmed having to juggle 6 to 8 disparate apps for bell rotations, GPA calculations, homework help, mental health, and college admissions. LunchLit brings all of these essential tools into a single, unified, privacy-first platform that is 100% free and accessible to every student.
                    </p>
                  </div>

                  {/* Submission Pillars */}
                  <div className="mt-5 pt-4 border-t border-border/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-secondary/50 border border-border/50">
                      <CalendarDays className="w-4 h-4 text-primary mx-auto mb-1" />
                      <span className="font-bold text-foreground text-xs block">Schedule</span>
                      <span className="text-[10px] text-muted-foreground">Bell Countdown</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-secondary/50 border border-border/50">
                      <FileText className="w-4 h-4 text-blue-500 mx-auto mb-1" />
                      <span className="font-bold text-foreground text-xs block">Brag Sheet</span>
                      <span className="text-[10px] text-muted-foreground">Common App PDF</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-secondary/50 border border-border/50">
                      <GraduationCap className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                      <span className="font-bold text-foreground text-xs block">College Prep</span>
                      <span className="text-[10px] text-muted-foreground">Internships &amp; ECs</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-secondary/50 border border-border/50">
                      <HeartPulse className="w-4 h-4 text-emerald-500 mx-auto mb-1" />
                      <span className="font-bold text-foreground text-xs block">Wellness</span>
                      <span className="text-[10px] text-muted-foreground">Water &amp; Fitness</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <a
                    href="https://www.congressionalappchallenge.us/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-500 text-xs font-semibold transition-colors border border-blue-500/30"
                  >
                    <span>Congressional App Challenge Official Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-[11px] text-muted-foreground font-medium">Nationwide U.S. House STEM Initiative</span>
                </div>
              </div>
            </div>

                <div className="mt-6 pt-4 border-t border-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <a
                    href="https://www.congressionalappchallenge.us/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-500 text-xs font-semibold transition-colors border border-blue-500/30"
                  >
                    <span>Congressional App Challenge Official Site</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <span className="text-[11px] text-muted-foreground font-medium">Nationwide U.S. House STEM Initiative</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Main Features of LunchLit Showcase */}
      <section id="features-section" className="py-16 sm:py-24 container mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge variant="outline" className="mb-2.5 text-primary border-primary/30">
            Engineered for High School &amp; Middle School
          </Badge>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-foreground">
            The Complete Student Power Suite
          </h2>
          <p className="mt-3 text-muted-foreground text-sm sm:text-base">
            Every feature is tailor-made to reduce friction, boost grades, and build an unforgettable high school resume.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {/* Feature 1: Today Hub & Schedule */}
          <Card className="card-elevated border-border/80 bg-card hover:-translate-y-1 transition-all duration-300 group">
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <CalendarDays className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                Today Dashboard &amp; Class Schedule
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Live countdown to the next class period, weekly bell rotation, room numbers, teacher names, and quick-win daily habit check-ins.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  Live period timer with passing period alerts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  Quick-action assignments &amp; homework due dates
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 2: College Prep 1.4 */}
          <Card id="college-prep" className="card-elevated border-primary/40 bg-gradient-to-b from-primary/5 to-card hover:-translate-y-1 transition-all duration-300 group relative">
            <div className="absolute top-4 right-4">
              <Badge className="bg-primary text-primary-foreground text-[10px] font-bold">1.4 Overhaul</Badge>
            </div>
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                College Prep &amp; HS Opportunity Finder
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Explore verified high school internships and national academic competitions. Categorize reach, match, and safety schools with real-time admission predictions.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  High School Internship Finder (NASA, NIH, Banks)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                  STEM &amp; Humanities High School Competition Finder
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 3: AI Study Buddy */}
          <Card className="card-elevated border-border/80 bg-card hover:-translate-y-1 transition-all duration-300 group">
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                Personalized AI Study &amp; College Buddy
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                A pedagogical AI tutor that knows your GPA and Brag Sheet activities. Guides you step-by-step through tough homework and evaluates your admissions profile.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  Socratic method homework explanation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  College admissions chance &amp; Brag Sheet analysis
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 4: Pomodoro & Study Radio */}
          <Card className="card-elevated border-border/80 bg-card hover:-translate-y-1 transition-all duration-300 group">
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Timer className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                Pomodoro Focus &amp; 24/7 Study Radio
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Supercharge your study sessions with clean intervals and the built-in 24/7 lo-fi chill radio player with customizable station presets.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  24/7 Focus Beats stream &amp; ambient chill stations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  Configurable work &amp; rest intervals with notifications
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 5: Brag Sheet */}
          <Card className="card-elevated border-border/80 bg-card hover:-translate-y-1 transition-all duration-300 group">
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                Common App Brag Sheet &amp; PDF Export
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Track leadership positions, volunteer hours, awards, and impact metrics. Generate polished counselor-ready PDFs formatted for Common App 10-activity lists.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                  Auto-formatted Common App activity descriptions
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                  1-Click PDF export for teacher recommendation letters
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Feature 6: Wellness & Gym Scanner */}
          <Card className="card-elevated border-border/80 bg-card hover:-translate-y-1 transition-all duration-300 group">
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                Wellness, Hydration &amp; AI Gym Scanner
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Daily hydration tracker, mood check-in, box breathing resets, and an AI Gym Scanner that teaches safe machine form with step-by-step guidance.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Camera-based weight room machine form guide
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  Mindfulness breathing and daily school hydration
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* SECTION 4: Community & Social Links Hub (YouTube, Discord, GitHub) */}
      <section
        id="community"
        className="py-16 sm:py-24 bg-card/40 border-t border-border/60 relative"
      >
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="mb-2.5 text-primary border-primary/30">
              Join the Movement
            </Badge>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-foreground">
              Connect With the LunchLit Community
            </h2>
            <p className="mt-2 text-muted-foreground text-sm sm:text-base">
              Follow our official development tutorials, chat with fellow students in Discord, and contribute on GitHub.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {/* YouTube */}
            <a
              href="https://www.youtube.com/@Raystudios"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 rounded-3xl bg-card border border-border/80 hover:border-red-500/50 hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-red-500 group-hover:text-white transition-all duration-300">
                <Youtube className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground group-hover:text-red-500 transition-colors">
                YouTube Channel
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Watch devlogs, feature tutorials, and student productivity breakdowns on @Raystudios.
              </p>
              <div className="pt-2 text-xs font-semibold text-red-500 inline-flex items-center gap-1">
                <span>Subscribe on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>

            {/* Discord */}
            <a
              href="https://discord.com/invite/kadwmd6xp4"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 rounded-3xl bg-card border border-border/80 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300">
                <MessageCircle className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground group-hover:text-indigo-500 transition-colors">
                Discord Community
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Join our student lounge: share feedback, request features, vote on polls, and study together.
              </p>
              <div className="pt-2 text-xs font-semibold text-indigo-500 inline-flex items-center gap-1">
                <span>Join Student Discord</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>

            {/* GitHub */}
            <a
              href="https://github.com/RayStudios57/LunchLit-Official"
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 rounded-3xl bg-card border border-border/80 hover:border-foreground/50 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-secondary text-foreground flex items-center justify-center group-hover:scale-110 group-hover:bg-foreground group-hover:text-background transition-all duration-300">
                <Github className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                GitHub Repository
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                LunchLit is open and transparent. View source code, submit issues, and star our repository.
              </p>
              <div className="pt-2 text-xs font-semibold text-foreground inline-flex items-center gap-1">
                <span>Star on GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Final Launch CTA */}
      <section className="py-14 sm:py-20 container mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-primary/20 via-primary/5 to-card border border-primary/30 p-8 sm:p-14 text-center max-w-4xl mx-auto shadow-2xl space-y-6">
          <ThemeLogo size="lg" className="mx-auto" />
          <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-foreground">
            Start Your Organized School Journey Today
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Join students using LunchLit to simplify their class schedule, ace their college prep, and stay on top of their health.
          </p>
          <div className="flex justify-center items-center pt-2">
            <Button
              size="lg"
              onClick={handleLaunch}
              className="w-full sm:w-auto px-10 py-6 text-base font-semibold shadow-lg shadow-primary/25 gap-2"
            >
              Launch LunchLit Free <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/60 py-8 bg-background/90 text-xs text-muted-foreground">
        <div className="container mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ThemeLogo size="sm" />
            <span className="font-extrabold text-foreground tracking-tight">LunchLIT</span>
            <span>• Built by Ramakrishna Krishna</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
            <a href="https://www.youtube.com/@Raystudios" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">YouTube</a>
            <a href="https://discord.com/invite/kadwmd6xp4" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">Discord</a>
            <a href="https://github.com/RayStudios57/LunchLit-Official" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">GitHub</a>
            <Link to="/auth" className="hover:text-foreground transition-colors">Sign In</Link>
          </div>

          <div className="text-center md:text-right">
            © {new Date().getFullYear()} LunchLit. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
