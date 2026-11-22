import { useState, useEffect, useRef } from 'react';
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
  Star,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Bot,
  Compass,
  Trophy,
  Play,
  Pause,
  MessageCircle,
  FileText,
  Github,
  Youtube,
  Quote,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePresentationMode } from '@/contexts/PresentationModeContext';

interface LandingPageProps {
  onGetStarted?: () => void;
}

interface ReviewItem {
  id: number;
  name: string;
  role: string;
  grade: string;
  avatarText: string;
  rating: number;
  quote: string;
  highlight: string;
}

const REVIEWS: ReviewItem[] = [
  {
    id: 1,
    name: 'Sophia C.',
    role: 'AP Scholar & Student Council',
    grade: 'Junior · 4.2 GPA',
    avatarText: 'SC',
    rating: 5,
    highlight: 'Saved me 10+ hours during college app prep',
    quote:
      'LunchLit is literally the reason I survived junior year. Having my period rotation, GPA projections, and Common App brag sheet in one place saved me so much stress. The internship finder is gold!',
  },
  {
    id: 2,
    name: 'Marcus T.',
    role: 'Varsity Track & STEM Lead',
    grade: 'Senior · Class of 2026',
    avatarText: 'MT',
    rating: 5,
    highlight: 'Landed my summer research internship',
    quote:
      'Found the NASA and local hospital STEM internships directly through the High School Opportunity Finder. The Brag Sheet auto-formatted my 10 activities for Common App seamlessly.',
  },
  {
    id: 3,
    name: 'Emily R.',
    role: 'Sophomore Class Officer',
    grade: 'Sophomore · 3.9 GPA',
    avatarText: 'ER',
    rating: 5,
    highlight: 'Pomodoro + Lofi Girl keeps me locked in',
    quote:
      'The built-in Pomodoro timer hooked up to 24/7 Lofi Girl makes homework fly by. Plus the AI Study Buddy actually explains calculus and chemistry concepts step-by-step without just giving away answers!',
  },
  {
    id: 4,
    name: 'Mr. Henderson',
    role: 'High School College Counselor',
    grade: 'District Guidance Dept.',
    avatarText: 'JH',
    rating: 5,
    highlight: 'Counselor-ready recommendation PDFs',
    quote:
      'When students hand me their LunchLit Brag Sheet export, it has every volunteer hour, project impact, and leadership role pre-formatted. It makes writing compelling recommendation letters ten times easier.',
  },
  {
    id: 5,
    name: 'David K.',
    role: 'Weightlifting Club Member',
    grade: 'Freshman',
    avatarText: 'DK',
    rating: 5,
    highlight: 'AI Gym Scanner eliminated gym intimidation',
    quote:
      'I was so intimidated by the weight room freshman year. Being able to snap a photo of any machine and see safe teenager form and target muscles gave me so much confidence.',
  },
  {
    id: 6,
    name: 'Aaliyah M.',
    role: 'National Honor Society VP',
    grade: 'Senior · Dual Enrollment',
    avatarText: 'AM',
    rating: 5,
    highlight: 'Clean, fast, private, and 100% free',
    quote:
      'Everything about LunchLit is student-centric. No ads, no bloated logins, just quick access to your day, wellness resets, and academic goals. Every high schooler needs this on their phone.',
  },
];

const LINKEDIN_ARTICLE_URL =
  'https://www.linkedin.com/pulse/from-scattered-strategic-how-students-built-lunchlit-power-0xvtc/';

export function LandingPage({ onGetStarted }: LandingPageProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enablePresentationMode } = usePresentationMode();

  // Revolving reviews state
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Robust hover popover states (mouse in card or trigger keeps it active)
  const [logoHovered, setLogoHovered] = useState(false);
  const [badgeHovered, setBadgeHovered] = useState(false);

  // Auto-advance reviews every 4.5 seconds
  useEffect(() => {
    if (!isAutoPlaying) return;
    timerRef.current = setInterval(() => {
      setCurrentReviewIndex((prev) => (prev + 1) % REVIEWS.length);
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAutoPlaying]);

  const handleNextReview = () => {
    setCurrentReviewIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  const handlePrevReview = () => {
    setCurrentReviewIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  const handleLaunch = () => {
    sessionStorage.setItem('lunchlit_entered', 'true');
    if (onGetStarted) {
      onGetStarted();
    } else {
      navigate('/');
    }
  };

  const handleLaunchDemo = () => {
    sessionStorage.setItem('lunchlit_entered', 'true');
    enablePresentationMode();
    if (onGetStarted) {
      onGetStarted();
    } else {
      navigate('/');
    }
  };

  const currentReview = REVIEWS[currentReviewIndex];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary flex flex-col">
      {/* Top Release Banner */}
      <div className="w-full bg-gradient-to-r from-primary/15 via-amber-500/15 to-primary/15 border-b border-primary/20 py-2 px-4 text-center text-xs font-medium">
        <div className="container mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Badge
            variant="outline"
            className="bg-primary/20 border-primary/40 text-primary text-[10px] font-bold tracking-wider uppercase px-2 py-0.5"
          >
            v1.3 College Prep Overhaul
          </Badge>
          <span className="font-semibold text-foreground">
            High School Internship &amp; Competition Finder Now Live!
          </span>
          <span className="text-muted-foreground hidden sm:inline">•</span>
          <button
            onClick={handleLaunchDemo}
            className="text-xs font-semibold text-primary underline hover:text-primary/80 transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            Try Live Demo Mode <ArrowRight className="w-3 h-3" />
          </button>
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
                  v1.3
                </span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-muted-foreground tracking-tight -mt-0.5">
                your school companion
              </span>
            </div>
          </div>

          {/* Quick Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <a href="#award-section" className="hover:text-foreground transition-colors">Award &amp; Reviews</a>
            <a href="#features-section" className="hover:text-foreground transition-colors">Core Features</a>
            <a href="#college-prep" className="hover:text-foreground transition-colors">College Prep 1.3</a>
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
                  variant="outline"
                  size="sm"
                  onClick={handleLaunchDemo}
                  className="text-xs sm:text-sm font-medium hidden sm:inline-flex"
                >
                  Guest Demo
                </Button>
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
      <section className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="container mx-auto px-4 sm:px-6 text-center max-w-4xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/80 border border-border/80 text-foreground text-xs sm:text-sm font-medium mb-6 shadow-sm">
            <Sparkles className="w-4 h-4 text-primary" />
            <span>Built by students, for students in grades 5 through 12</span>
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

          <div className="mt-8 flex flex-col sm:flex-row gap-3.5 justify-center items-center">
            <Button
              size="lg"
              onClick={handleLaunch}
              className="w-full sm:w-auto px-8 py-6 text-base font-semibold shadow-lg shadow-primary/25 gap-2.5"
            >
              Enter LunchLit Free <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleLaunchDemo}
              className="w-full sm:w-auto px-7 py-6 text-base font-semibold border-border/80 hover:bg-secondary/60 gap-2"
            >
              <Compass className="w-4 h-4 text-amber-500" />
              Try Interactive Guest Demo
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center items-center gap-y-2 gap-x-6 text-xs text-muted-foreground font-medium">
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

      {/* SECTION 2: Winter of Code Award Winner & Revolving Reviews */}
      <section
        id="award-section"
        className="py-14 sm:py-20 bg-card/60 border-y border-border/60 relative overflow-hidden"
      >
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge variant="outline" className="mb-2.5 text-primary border-primary/30">
              National Recognition &amp; Community Praise
            </Badge>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-foreground">
              Award-Winning Impact, Loved by Students
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Recognized in competitive tech showcases and trusted daily across middle and high schools.
            </p>
          </div>

          {/* Grid: Left Column = Award Badge + Hover Article, Right Column = Revolving Reviews */}
          <div className="grid lg:grid-cols-12 gap-8 items-center max-w-6xl mx-auto">
            {/* Left Column: Winter of Code Award Winner */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative p-6 rounded-3xl bg-gradient-to-b from-primary/10 via-card to-card border-2 border-primary/30 shadow-xl text-center w-full max-w-md">
                <div className="flex flex-col items-center">
                  <Badge className="bg-amber-500/15 text-amber-500 border-amber-500/30 uppercase tracking-widest text-[11px] font-bold px-3 py-1 mb-4 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" />
                    Winter of Code Social Winner
                  </Badge>

                  {/* Award Badge Image with Rock-Solid Hover Card */}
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
                    <div className="mt-2 bg-foreground text-background text-[11px] font-bold px-3 py-1 rounded-full shadow-lg border border-border inline-flex items-center gap-1.5 opacity-90 hover:opacity-100 transition-opacity">
                      <ExternalLink className="w-3 h-3 text-primary" />
                      <span>Hover or tap for article</span>
                    </div>

                    {/* Popover on hover over badge */}
                    {badgeHovered && (
                      <div
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 p-3.5 rounded-xl bg-card border-2 border-primary/40 shadow-2xl text-left w-72 sm:w-80 animate-fade-in"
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

                  <h3 className="font-display font-extrabold text-xl text-foreground mt-5">
                    Winter of Code Award Winner
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs leading-relaxed">
                    Celebrated for empowering students from scattered to strategic academic and health tracking.
                  </p>

                  {/* Explicit Clickable Article Link as requested */}
                  <div className="mt-4 pt-4 border-t border-border/60 w-full text-center">
                    <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider mb-1.5">
                      old article link:
                    </p>
                    <a
                      href={LINKEDIN_ARTICLE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold transition-colors border border-primary/20 break-all text-center"
                    >
                      <span>{LINKEDIN_ARTICLE_URL}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Revolving Reviews of LunchLit */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div
                className="relative bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xl overflow-hidden"
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => setIsAutoPlaying(true)}
              >
                {/* Decorative background element */}
                <Quote className="absolute top-4 right-6 w-20 h-20 text-primary/10 pointer-events-none" />

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex text-amber-400">
                      {[...Array(currentReview.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">
                      Verified Student Review
                    </span>
                  </div>

                  {/* Carousel controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                      className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors text-xs"
                      title={isAutoPlaying ? 'Pause review rotation' : 'Resume review rotation'}
                    >
                      {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={handlePrevReview}
                      className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                      title="Previous review"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextReview}
                      className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                      title="Next review"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Review Highlight Badge */}
                <div className="mb-3">
                  <Badge className="bg-primary/15 text-primary border-primary/30 text-xs font-semibold">
                    "{currentReview.highlight}"
                  </Badge>
                </div>

                {/* Review Quote Body */}
                <div className="min-h-[110px] flex items-center">
                  <p className="text-base sm:text-lg text-foreground/95 font-normal leading-relaxed italic">
                    "{currentReview.quote}"
                  </p>
                </div>

                {/* Reviewer Details */}
                <div className="mt-6 pt-5 border-t border-border/70 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-amber-500 text-primary-foreground font-bold text-sm flex items-center justify-center shadow-md">
                      {currentReview.avatarText}
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-sm text-foreground">
                        {currentReview.name}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {currentReview.role} • <span className="text-primary font-medium">{currentReview.grade}</span>
                      </p>
                    </div>
                  </div>

                  {/* Dot Indicators */}
                  <div className="flex items-center gap-1.5">
                    {REVIEWS.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentReviewIndex(idx)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          idx === currentReviewIndex
                            ? 'w-6 bg-primary'
                            : 'w-2 bg-secondary hover:bg-muted-foreground/40'
                        }`}
                        title={`Review ${idx + 1}`}
                      />
                    ))}
                  </div>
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

          {/* Feature 2: College Prep 1.3 */}
          <Card id="college-prep" className="card-elevated border-primary/40 bg-gradient-to-b from-primary/5 to-card hover:-translate-y-1 transition-all duration-300 group relative">
            <div className="absolute top-4 right-4">
              <Badge className="bg-primary text-primary-foreground text-[10px] font-bold">1.3 Overhaul</Badge>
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

          {/* Feature 4: Pomodoro & Lofi Girl */}
          <Card className="card-elevated border-border/80 bg-card hover:-translate-y-1 transition-all duration-300 group">
            <CardContent className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Timer className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">
                Pomodoro Focus &amp; 24/7 Lofi Girl
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Supercharge your study sessions with clean intervals and the official Lofi Girl 24/7 chill radio player with customizable station presets.
              </p>
              <ul className="text-xs text-foreground/80 space-y-1.5 pt-2 border-t border-border/50">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  Official Lofi Girl Beats stream &amp; sleep station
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
          <div className="flex flex-col sm:flex-row gap-3.5 justify-center items-center pt-2">
            <Button
              size="lg"
              onClick={handleLaunch}
              className="w-full sm:w-auto px-8 py-6 text-base font-semibold shadow-lg shadow-primary/25 gap-2"
            >
              Launch LunchLit Free <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={handleLaunchDemo}
              className="w-full sm:w-auto px-7 py-6 text-base font-semibold border-border/80"
            >
              Guest Demo Mode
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
