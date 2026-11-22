import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from '@/hooks/useProfile';
import { useBragSheet } from '@/hooks/useBragSheet';
import { useBragSheetAcademics } from '@/hooks/useBragSheetAcademics';
import { useStudentGoals } from '@/hooks/useStudentGoals';
import { useTargetSchools } from '@/hooks/useTargetSchools';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { User, Mail, GraduationCap, Target, School, Trophy, TrendingUp, Lightbulb, Briefcase, ChartBar, Sparkles, DollarSign, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PortfolioOverview } from './PortfolioOverview';
import { GoalsManager } from './GoalsManager';
import { TargetSchoolsManager } from './TargetSchoolsManager';
import { CollegePredictor } from './CollegePredictor';
import { StrengthsFinder } from './StrengthsFinder';
import { ScholarshipsTab } from './ScholarshipsTab';
import { InternshipFinder } from './InternshipFinder';
import { CompetitionFinder } from './CompetitionFinder';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export function StudentPortfolioView() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { entries, stats: bragStats } = useBragSheet();
  const { academics } = useBragSheetAcademics();
  const { goals, stats: goalStats } = useStudentGoals();
  const { schools, stats: schoolStats } = useTargetSchools();
  const [activeTab, setActiveTab] = useState<'overview' | 'internships' | 'competitions' | 'scholarships' | 'goals' | 'schools' | 'predictor' | 'strengths'>('overview');

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Guest Mode Explorer Banner */}
      {!user && (
        <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-foreground">
            <Sparkles className="w-4 h-4 text-primary shrink-0" />
            <span>
              <strong>Welcome to College Prep!</strong> Explore 15+ high school internships, premier national competitions, verified scholarships, and admissions odds. Sign in anytime to sync your personal goals and target school list.
            </span>
          </div>
          <Button size="sm" variant="outline" className="h-7 text-xs shrink-0 self-start sm:self-center" asChild>
            <Link to="/auth">Sign In</Link>
          </Button>
        </div>
      )}

      {/* Header Card */}
      <Card className="card-elevated bg-gradient-to-br from-primary/5 to-primary/10">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold">{profile?.full_name || (user ? 'Student' : 'Student Explorer')}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {user?.email || 'Guest Student Mode'}
                  </span>
                  {(profile?.grade_level || !user) && (
                    <span className="flex items-center gap-1">
                      <GraduationCap className="w-4 h-4" />
                      {profile?.grade_level || 'High School'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="card-elevated">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Trophy className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{bragStats?.total ?? 0}</p>
                <p className="text-xs text-muted-foreground">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Target className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{goalStats?.total ?? 0}</p>
                <p className="text-xs text-muted-foreground">Goals Set</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <School className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{schoolStats?.total ?? 0}</p>
                <p className="text-xs text-muted-foreground">Target Schools</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-elevated">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <TrendingUp className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{academics?.gpa_weighted != null && !isNaN(Number(academics.gpa_weighted)) ? Number(academics.gpa_weighted).toFixed(2) : '—'}</p>
                <p className="text-xs text-muted-foreground">Weighted GPA</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Card className="card-elevated">
        <CardContent className="pt-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
            <TabsList className="mb-6 flex flex-wrap h-auto gap-1">
              <TabsTrigger value="overview" className="flex items-center gap-1">
                <Trophy className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="internships" className="flex items-center gap-1 font-semibold text-primary">
                <Briefcase className="w-4 h-4" />
                Internships
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-primary/20 text-[10px] font-bold">1.3</span>
              </TabsTrigger>
              <TabsTrigger value="competitions" className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                <Award className="w-4 h-4" />
                Competitions
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500/20 text-[10px] font-bold">1.3</span>
              </TabsTrigger>
              <TabsTrigger value="scholarships" className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                Scholarships
              </TabsTrigger>
              <TabsTrigger value="goals" className="flex items-center gap-1">
                <Target className="w-4 h-4" />
                Goals
              </TabsTrigger>
              <TabsTrigger value="schools" className="flex items-center gap-1">
                <School className="w-4 h-4" />
                Target Schools
              </TabsTrigger>
              <TabsTrigger value="predictor" className="flex items-center gap-1">
                <ChartBar className="w-4 h-4" />
                Predictor
              </TabsTrigger>
              <TabsTrigger value="strengths" className="flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                Strengths
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <ErrorBoundary fallbackTitle="Portfolio Overview">
                <PortfolioOverview
                  entries={entries || []}
                  academics={academics}
                  goals={goals || []}
                  schools={schools || []}
                  onSelectTab={(tab) => setActiveTab(tab)}
                />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="internships">
              <ErrorBoundary fallbackTitle="High School Internship Finder">
                <InternshipFinder />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="competitions">
              <ErrorBoundary fallbackTitle="High School Competition Finder">
                <CompetitionFinder />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="scholarships">
              <ErrorBoundary fallbackTitle="Scholarships Directory">
                <ScholarshipsTab />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="goals">
              <ErrorBoundary fallbackTitle="Student Goals">
                {!user && (
                  <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between gap-2">
                    <span>Sign in to save and sync custom goals to your profile.</span>
                    <Button size="sm" variant="outline" className="h-6 text-xs" asChild>
                      <Link to="/auth">Sign In</Link>
                    </Button>
                  </div>
                )}
                <GoalsManager />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="schools">
              <ErrorBoundary fallbackTitle="Target Schools">
                {!user && (
                  <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs flex items-center justify-between gap-2">
                    <span>Sign in to save Reach, Target, and Safety schools to your profile.</span>
                    <Button size="sm" variant="outline" className="h-6 text-xs" asChild>
                      <Link to="/auth">Sign In</Link>
                    </Button>
                  </div>
                )}
                <TargetSchoolsManager />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="predictor">
              <ErrorBoundary fallbackTitle="College Admissions Predictor">
                <CollegePredictor />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="strengths">
              <ErrorBoundary fallbackTitle="Strengths Finder">
                <StrengthsFinder />
              </ErrorBoundary>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
