import { useState, useMemo } from 'react';
import { useTargetSchools, TargetSchool, TargetSchoolInsert } from '@/hooks/useTargetSchools';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  School, 
  Trash2, 
  Edit2, 
  MapPin, 
  Calendar, 
  Search, 
  Sparkles, 
  CheckCircle2
} from 'lucide-react';
import { COLLEGE_DATABASE, CollegeRecord } from '@/data/collegesDatabase';

const statusLabels: Record<string, { label: string; color: string }> = {
  researching: { label: 'Researching', color: 'bg-muted' },
  applying: { label: 'Applying', color: 'bg-warning/10 text-warning' },
  applied: { label: 'Applied', color: 'bg-primary/10 text-primary' },
  accepted: { label: 'Accepted', color: 'bg-success/10 text-success' },
  rejected: { label: 'Rejected', color: 'bg-destructive/10 text-destructive' },
  waitlisted: { label: 'Waitlisted', color: 'bg-warning/10 text-warning' },
  enrolled: { label: 'Enrolled', color: 'bg-success/10 text-success font-bold' },
};

const STATE_NAMES: Record<string, string> = {
  CA: 'California',
  CT: 'Connecticut',
  DC: 'District of Columbia',
  FL: 'Florida',
  GA: 'Georgia',
  IL: 'Illinois',
  IN: 'Indiana',
  MA: 'Massachusetts',
  MD: 'Maryland',
  MI: 'Michigan',
  MO: 'Missouri',
  NC: 'North Carolina',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NY: 'New York',
  OH: 'Ohio',
  PA: 'Pennsylvania',
  RI: 'Rhode Island',
  TN: 'Tennessee',
  TX: 'Texas',
  VA: 'Virginia',
  WA: 'Washington',
};

export function TargetSchoolsManager() {
  const { schools, stats, addSchool, updateSchool, deleteSchool, isLoading } = useTargetSchools();
  const [isAdding, setIsAdding] = useState(false);
  const [dialogTab, setDialogTab] = useState<'directory' | 'manual'>('directory');
  const [editingSchool, setEditingSchool] = useState<TargetSchool | null>(null);

  // College Directory filters
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState<'all' | 't20' | 'reach' | 'match' | 'safety'>('all');

  const [formData, setFormData] = useState<TargetSchoolInsert>({
    school_name: '',
    location: null,
    application_deadline: null,
    admission_type: 'regular',
    status: 'researching',
    notes: null,
    is_reach: false,
    is_safety: false,
    is_match: false,
  });

  const availableStates = useMemo(() => {
    return Array.from(new Set(COLLEGE_DATABASE.map(c => c.state))).sort();
  }, []);

  const isAlreadyInList = (college: CollegeRecord) => {
    const fullName = college.name.toLowerCase().trim();
    const baseName = fullName.replace(/\s*\([^)]*\)\s*/g, '').trim();
    const short = college.shortName?.toLowerCase().trim();
    return (schools || []).some(s => {
      const existing = s.school_name.toLowerCase().trim();
      const existingBase = existing.replace(/\s*\([^)]*\)\s*/g, '').trim();
      return (
        existing === fullName ||
        existingBase === baseName ||
        (short !== undefined && (existing === short || existingBase === short))
      );
    });
  };

  const filteredColleges = useMemo(() => {
    return COLLEGE_DATABASE.filter(college => {
      // Tier filter
      if (tierFilter === 't20' && !college.isT20) return false;
      if (tierFilter === 'reach' && college.category !== 'reach') return false;
      if (tierFilter === 'match' && college.category !== 'match') return false;
      if (tierFilter === 'safety' && college.category !== 'safety') return false;

      // State filter
      if (stateFilter !== 'all' && college.state !== stateFilter) return false;

      // Text query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const stateFullName = STATE_NAMES[college.state] || '';
        const matchName = college.name.toLowerCase().includes(q);
        const matchShort = college.shortName?.toLowerCase().includes(q) || false;
        const matchCity = college.city.toLowerCase().includes(q);
        const matchState = college.state.toLowerCase() === q || stateFullName.toLowerCase().includes(q);
        const matchNotes = college.notes.toLowerCase().includes(q);
        if (!matchName && !matchShort && !matchCity && !matchState && !matchNotes) return false;
      }

      return true;
    });
  }, [tierFilter, stateFilter, searchQuery]);

  const resetForm = () => {
    setFormData({
      school_name: '',
      location: null,
      application_deadline: null,
      admission_type: 'regular',
      status: 'researching',
      notes: null,
      is_reach: false,
      is_safety: false,
      is_match: false,
    });
  };

  const handleQuickAdd = async (college: CollegeRecord) => {
    await addSchool.mutateAsync({
      school_name: college.name,
      location: college.address,
      application_deadline: college.regularDeadline,
      admission_type: college.admissionType,
      status: 'researching',
      notes: college.notes,
      is_reach: college.category === 'reach',
      is_match: college.category === 'match',
      is_safety: college.category === 'safety',
    });
  };

  const selectForCustomization = (college: CollegeRecord) => {
    setFormData({
      school_name: college.name,
      location: college.address,
      application_deadline: college.regularDeadline,
      admission_type: college.admissionType,
      status: 'researching',
      notes: college.notes,
      is_reach: college.category === 'reach',
      is_match: college.category === 'match',
      is_safety: college.category === 'safety',
    });
    setDialogTab('manual');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.school_name.trim()) return;

    if (editingSchool) {
      await updateSchool.mutateAsync({ id: editingSchool.id, ...formData });
      setEditingSchool(null);
    } else {
      await addSchool.mutateAsync(formData);
      setIsAdding(false);
    }
    resetForm();
  };

  const openEdit = (school: TargetSchool) => {
    setEditingSchool(school);
    setFormData({
      school_name: school.school_name,
      location: school.location,
      application_deadline: school.application_deadline,
      admission_type: school.admission_type,
      status: school.status,
      notes: school.notes,
      is_reach: school.is_reach,
      is_safety: school.is_safety,
      is_match: school.is_match,
    });
  };

  const setSchoolCategory = (category: 'reach' | 'match' | 'safety') => {
    setFormData({
      ...formData,
      is_reach: category === 'reach',
      is_match: category === 'match',
      is_safety: category === 'safety',
    });
  };

  const getSchoolCategory = () => {
    if (formData.is_reach) return 'reach';
    if (formData.is_match) return 'match';
    if (formData.is_safety) return 'safety';
    return '';
  };

  const manualFormContent = (
    <form onSubmit={handleSubmit} className="space-y-4 pt-1">
      {/* Quick Autofill Selector */}
      <div className="p-3 bg-secondary/50 rounded-xl border border-border/70 space-y-1.5">
        <Label className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Autofill from College Directory:
        </Label>
        <Select
          onValueChange={(val) => {
            const found = COLLEGE_DATABASE.find((c) => c.id === val);
            if (found) selectForCustomization(found);
          }}
        >
          <SelectTrigger className="h-8 text-xs bg-background">
            <SelectValue placeholder="Choose a university (e.g. MIT, Stanford, Harvard, UIUC)..." />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {COLLEGE_DATABASE.map((c) => (
              <SelectItem key={c.id} value={c.id} className="text-xs">
                {c.isT20 ? '🏆 ' : ''}{c.name} ({c.state} • {c.category.toUpperCase()})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-[10px] text-muted-foreground">
          Selecting a school fills in its official address, typical deadline, and Reach/Match tier. You can still edit anything below!
        </p>
      </div>

      <div>
        <Label className="text-xs">School Name *</Label>
        <Input
          value={formData.school_name}
          onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
          placeholder="e.g., Massachusetts Institute of Technology"
          className="text-xs h-9"
          required
        />
      </div>

      <div>
        <Label className="text-xs">Official Address / Location</Label>
        <Input
          value={formData.location || ''}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          placeholder="e.g., 77 Massachusetts Ave, Cambridge, MA 02139"
          className="text-xs h-9"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Admission Type</Label>
          <Select 
            value={formData.admission_type} 
            onValueChange={(v) => setFormData({ ...formData, admission_type: v as any })}
          >
            <SelectTrigger className="text-xs h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="early_decision" className="text-xs">Early Decision (Binding)</SelectItem>
              <SelectItem value="early_action" className="text-xs">Early Action (Non-Binding)</SelectItem>
              <SelectItem value="regular" className="text-xs">Regular Decision</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs">Application Deadline</Label>
          <Input
            type="date"
            value={formData.application_deadline || ''}
            onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value || null })}
            className="text-xs h-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Current Application Status</Label>
          <Select 
            value={formData.status} 
            onValueChange={(v) => setFormData({ ...formData, status: v as any })}
          >
            <SelectTrigger className="text-xs h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="researching" className="text-xs">Researching</SelectItem>
              <SelectItem value="applying" className="text-xs">Applying</SelectItem>
              <SelectItem value="applied" className="text-xs">Applied</SelectItem>
              <SelectItem value="accepted" className="text-xs">Accepted</SelectItem>
              <SelectItem value="rejected" className="text-xs">Rejected</SelectItem>
              <SelectItem value="waitlisted" className="text-xs">Waitlisted</SelectItem>
              <SelectItem value="enrolled" className="text-xs">Enrolled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-xs">School Category</Label>
          <Select 
            value={getSchoolCategory()} 
            onValueChange={(v) => setSchoolCategory(v as any)}
          >
            <SelectTrigger className="text-xs h-9">
              <SelectValue placeholder="Select tier..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="reach" className="text-xs">🎯 Reach (Harder to get in / T20)</SelectItem>
              <SelectItem value="match" className="text-xs">⚖️ Match (Solid academic match)</SelectItem>
              <SelectItem value="safety" className="text-xs">🛡️ Safety (High probability of admission)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-xs">Notes &amp; Programs of Interest</Label>
        <Textarea
          value={formData.notes || ''}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Why this school? Target majors, faculty labs, financial aid, or campus vibe..."
          className="text-xs"
          rows={3}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" size="sm" className="h-9 font-semibold text-xs" disabled={addSchool.isPending || updateSchool.isPending}>
          {editingSchool ? 'Update School' : 'Save School to List'}
        </Button>
        <Button 
          type="button" 
          variant="outline" 
          size="sm"
          className="h-9 text-xs"
          onClick={() => {
            setIsAdding(false);
            setEditingSchool(null);
            resetForm();
          }}
        >
          Cancel
        </Button>
      </div>
    </form>
  );

  // Group schools by category
  const reaches = schools.filter(s => s.is_reach);
  const matches = schools.filter(s => s.is_match);
  const safeties = schools.filter(s => s.is_safety);
  const uncategorized = schools.filter(s => !s.is_reach && !s.is_match && !s.is_safety);

  const SchoolCard = ({ school }: { school: TargetSchool }) => {
    const statusInfo = statusLabels[school.status] || statusLabels.researching;
    
    return (
      <Card className="border-border/80 hover:border-primary/40 transition-colors">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h5 className="font-semibold text-foreground text-sm sm:text-base flex items-center gap-1.5">
                <School className="w-4 h-4 text-primary shrink-0" />
                {school.school_name}
              </h5>
              {school.location && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-muted-foreground/80 shrink-0" />
                  {school.location}
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                <Badge variant="outline" className={`text-[10px] font-medium py-0.5 px-2 ${statusInfo.color}`}>
                  {statusInfo.label}
                </Badge>
                <Badge variant="outline" className="text-[10px] capitalize py-0.5 px-2">
                  {school.admission_type.replace('_', ' ')}
                </Badge>
                {school.application_deadline && (
                  <Badge variant="outline" className="text-[10px] py-0.5 px-2 text-muted-foreground">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(
                      school.application_deadline.includes('T')
                        ? school.application_deadline
                        : `${school.application_deadline}T00:00:00`
                    ).toLocaleDateString()}
                  </Badge>
                )}
              </div>
              {school.notes && (
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2 bg-secondary/30 p-2 rounded-lg border border-border/40">
                  {school.notes}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => openEdit(school)}>
                <Edit2 className="w-3.5 h-3.5" />
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => deleteSchool.mutate(school.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-lg flex items-center gap-2">
            Target Colleges &amp; Universities
            <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-primary/20">
              Directory Enabled
            </Badge>
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Build your balanced college application list: Reach, Match, and Safety.
          </p>
        </div>

        {/* Add School Modal Dialog */}
        <Dialog open={isAdding} onOpenChange={(open) => {
          setIsAdding(open);
          if (!open) {
            resetForm();
            setSearchQuery('');
            setStateFilter('all');
            setTierFilter('all');
          }
        }}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 shadow-sm font-semibold text-xs">
              <Plus className="w-4 h-4" />
              Add College to List
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-4 sm:p-6 overflow-hidden">
            <DialogHeader className="pb-2 border-b border-border/60">
              <DialogTitle className="text-base sm:text-lg flex items-center gap-2 font-display">
                <School className="w-5 h-5 text-primary" />
                Add Target College
              </DialogTitle>
              <p className="text-xs text-muted-foreground">
                Browse our verified database of T20s and state universities with accurate addresses and tiers, or enter a custom school manually.
              </p>
            </DialogHeader>

            <Tabs value={dialogTab} onValueChange={(v) => setDialogTab(v as any)} className="w-full flex-1 flex flex-col min-h-0 pt-2">
              <TabsList className="grid w-full grid-cols-2 mb-3 bg-secondary/80">
                <TabsTrigger value="directory" className="text-xs font-semibold gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Sparkles className="w-3.5 h-3.5" />
                  College Directory (Quick Add)
                </TabsTrigger>
                <TabsTrigger value="manual" className="text-xs font-semibold gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Edit2 className="w-3.5 h-3.5" />
                  Custom / Manual Entry
                </TabsTrigger>
              </TabsList>

              {/* DIRECTORY TAB */}
              <TabsContent value="directory" className="flex-1 flex flex-col min-h-0 space-y-3 m-0">
                {/* Search & Filter Controls */}
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search colleges by name, state, or city (e.g. MIT, Stanford, California, Illinois, NYU)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 h-9 text-xs bg-background"
                    />
                  </div>

                  {/* Filter Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1">
                      <Button
                        size="sm"
                        variant={tierFilter === 'all' ? 'default' : 'outline'}
                        className="h-7 text-[11px] px-2.5 rounded-full"
                        onClick={() => setTierFilter('all')}
                      >
                        All ({COLLEGE_DATABASE.length})
                      </Button>
                      <Button
                        size="sm"
                        variant={tierFilter === 't20' ? 'default' : 'outline'}
                        className="h-7 text-[11px] px-2.5 rounded-full border-amber-500/30 text-amber-500 hover:text-amber-400"
                        onClick={() => setTierFilter('t20')}
                      >
                        🏆 T20 &amp; Ivies (Reaches)
                      </Button>
                      <Button
                        size="sm"
                        variant={tierFilter === 'reach' ? 'default' : 'outline'}
                        className="h-7 text-[11px] px-2.5 rounded-full border-destructive/30 text-destructive hover:text-destructive"
                        onClick={() => setTierFilter('reach')}
                      >
                        🎯 Reaches
                      </Button>
                      <Button
                        size="sm"
                        variant={tierFilter === 'match' ? 'default' : 'outline'}
                        className="h-7 text-[11px] px-2.5 rounded-full border-warning/30 text-warning hover:text-warning"
                        onClick={() => setTierFilter('match')}
                      >
                        ⚖️ Matches
                      </Button>
                      <Button
                        size="sm"
                        variant={tierFilter === 'safety' ? 'default' : 'outline'}
                        className="h-7 text-[11px] px-2.5 rounded-full border-success/30 text-success hover:text-success"
                        onClick={() => setTierFilter('safety')}
                      >
                        🛡️ Safeties
                      </Button>
                    </div>

                    {/* State Selector */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap">State:</span>
                      <Select value={stateFilter} onValueChange={setStateFilter}>
                        <SelectTrigger className="h-7 text-[11px] w-36 bg-background">
                          <SelectValue placeholder="All States" />
                        </SelectTrigger>
                        <SelectContent className="max-h-56">
                          <SelectItem value="all" className="text-xs">All States ({availableStates.length})</SelectItem>
                          {availableStates.map((st) => (
                            <SelectItem key={st} value={st} className="text-xs">
                              {st} — {STATE_NAMES[st] || st}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* College Cards Scroll Area */}
                <div className="flex-1 overflow-y-auto max-h-[46vh] border border-border/60 rounded-xl p-2 bg-card/60">
                  {filteredColleges.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground text-xs">
                      No colleges match your current search or state filter. Try adjusting your query or{' '}
                      <button
                        type="button"
                        onClick={() => setDialogTab('manual')}
                        className="text-primary underline font-medium hover:text-primary/80"
                      >
                        add this school manually
                      </button>
                      .
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredColleges.map((college) => {
                        const inList = isAlreadyInList(college);

                        return (
                          <div
                            key={college.id}
                            className="p-3 rounded-xl border border-border/70 bg-card hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                          >
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-xs sm:text-sm text-foreground">
                                  {college.name}
                                </span>
                                {college.isT20 && (
                                  <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-500 border-amber-500/30 py-0">
                                    🏆 T20
                                  </Badge>
                                )}
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] py-0 ${
                                    college.category === 'reach'
                                      ? 'bg-destructive/10 text-destructive border-destructive/20'
                                      : college.category === 'match'
                                      ? 'bg-warning/10 text-warning border-warning/20'
                                      : 'bg-success/10 text-success border-success/20'
                                  }`}
                                >
                                  {college.category === 'reach' ? '🎯 Reach' : college.category === 'match' ? '⚖️ Match' : '🛡️ Safety'}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground font-mono">
                                  ~{college.acceptanceRate}% Acceptance
                                </span>
                              </div>

                              <p className="text-[11px] text-muted-foreground flex items-center gap-1 truncate">
                                <MapPin className="w-3 h-3 text-muted-foreground/80 shrink-0" />
                                <span>{college.address}</span>
                              </p>

                              <p className="text-[10px] text-muted-foreground/90 line-clamp-1">
                                {college.notes}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                              {inList ? (
                                <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 py-1 gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> In Your List
                                </Badge>
                              ) : (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-8 text-xs px-2.5 text-muted-foreground hover:text-foreground"
                                    onClick={() => selectForCustomization(college)}
                                    title="Edit details before adding"
                                  >
                                    Customize
                                  </Button>
                                  <Button
                                    size="sm"
                                    className="h-8 text-xs font-semibold px-3 gap-1 shadow-xs"
                                    onClick={() => handleQuickAdd(college)}
                                    disabled={addSchool.isPending}
                                  >
                                    <Plus className="w-3.5 h-3.5" /> Quick Add
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* MANUAL TAB */}
              <TabsContent value="manual" className="flex-1 overflow-y-auto max-h-[55vh] pr-1 m-0">
                {manualFormContent}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Bar */}
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 font-medium">
          🎯 {stats.reaches} Reach{stats.reaches !== 1 && 'es'}
        </Badge>
        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20 font-medium">
          ⚖️ {stats.matches} Match{stats.matches !== 1 && 'es'}
        </Badge>
        <Badge variant="outline" className="bg-success/10 text-success border-success/20 font-medium">
          🛡️ {stats.safeties} Safet{stats.safeties !== 1 ? 'ies' : 'y'}
        </Badge>
        {stats.accepted > 0 && (
          <Badge variant="outline" className="bg-success/10 text-success font-bold border-success/30">
            ✓ {stats.accepted} Accepted
          </Badge>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingSchool} onOpenChange={(open) => !open && setEditingSchool(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-2">
              <Edit2 className="w-4 h-4 text-primary" /> Edit School Entry
            </DialogTitle>
          </DialogHeader>
          {manualFormContent}
        </DialogContent>
      </Dialog>

      {/* School Cards Lists */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : schools.length === 0 ? (
        <div className="text-center py-12 bg-muted/20 border border-dashed border-border rounded-xl">
          <School className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
          <h3 className="font-semibold text-base mb-1">No target colleges added yet</h3>
          <p className="text-muted-foreground text-xs sm:text-sm mb-4 max-w-sm mx-auto">
            Build your balanced college application list using our directory of T20s and state flagships, or enter custom schools!
          </p>
          <Button onClick={() => setIsAdding(true)} size="sm" className="gap-1.5">
            <Plus className="w-4 h-4" />
            Add Your First College
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {reaches.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-destructive">
                <School className="w-4 h-4" />
                Reach Schools
                <Badge variant="outline" className="text-xs bg-destructive/10 border-destructive/20">{reaches.length}</Badge>
              </h4>
              <div className="space-y-2">
                {reaches.map((school) => <SchoolCard key={school.id} school={school} />)}
              </div>
            </div>
          )}

          {matches.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-warning">
                <School className="w-4 h-4" />
                Match Schools
                <Badge variant="outline" className="text-xs bg-warning/10 border-warning/20">{matches.length}</Badge>
              </h4>
              <div className="space-y-2">
                {matches.map((school) => <SchoolCard key={school.id} school={school} />)}
              </div>
            </div>
          )}

          {safeties.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-success">
                <School className="w-4 h-4" />
                Safety Schools
                <Badge variant="outline" className="text-xs bg-success/10 border-success/20">{safeties.length}</Badge>
              </h4>
              <div className="space-y-2">
                {safeties.map((school) => <SchoolCard key={school.id} school={school} />)}
              </div>
            </div>
          )}

          {uncategorized.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-muted-foreground">
                <School className="w-4 h-4" />
                Uncategorized
                <Badge variant="outline" className="text-xs">{uncategorized.length}</Badge>
              </h4>
              <div className="space-y-2">
                {uncategorized.map((school) => <SchoolCard key={school.id} school={school} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
