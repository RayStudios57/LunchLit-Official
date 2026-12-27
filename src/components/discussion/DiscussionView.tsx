import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useDiscussions, useDiscussionReplies } from '@/hooks/useDiscussions';
import { useProfile } from '@/hooks/useProfile';
import { useUserRoles } from '@/hooks/useUserRoles';
import { useCustomRoles } from '@/hooks/useCustomRoles';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { MessageSquare, Send, Plus, ArrowLeft, Trash2, Pin, School, Eye, EyeOff, Flag, Ban, MoreVertical, ShieldCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RoleIcon } from './RoleIcon';
import { useQuery } from '@tanstack/react-query';
import { useUserSafety } from '@/hooks/useUserSafety';
import { ReportDialog, type ReportTarget } from '@/components/safety/ReportDialog';
import { BlockedUsersCard } from '@/components/safety/BlockedUsersCard';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'general', label: 'General' },
  { id: 'homework', label: 'Homework Help' },
  { id: 'study', label: 'Study Groups' },
  { id: 'events', label: 'Events' },
];

// Generate anonymous names
const anonymousNames = [
  'Curious Cat', 'Wise Owl', 'Clever Fox', 'Brave Lion', 'Swift Eagle',
  'Gentle Deer', 'Playful Otter', 'Silent Wolf', 'Bright Falcon', 'Calm Turtle'
];

const getAnonymousName = (userId: string) => {
  const hash = userId.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0);
  return anonymousNames[Math.abs(hash) % anonymousNames.length];
};

const getAnonymousAvatar = (userId: string) => {
  const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899'];
  const hash = userId.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0);
  return colors[Math.abs(hash) % colors.length];
};

const OWNER_USER_ID = '724c21f3-d6ba-497a-8ad9-a80dab24b55d';

// Bot accounts used to seed community question posts — always render anonymously
const BOT_USER_IDS = new Set([
  'b07b0001-0000-0000-0000-000000000001',
  'b07b0002-0000-0000-0000-000000000002',
  'b07b0003-0000-0000-0000-000000000003',
  'b07b0004-0000-0000-0000-000000000004',
]);

const BASE_ROLE_PRIORITIES: Record<string, number> = {
  admin: 100,
  teacher: 50,
  counselor: 50,
  student: 10,
};

// Fetch public profile info for a set of author user_ids
function usePublicAuthors(userIds: string[]) {
  return useQuery({
    queryKey: ['discussion-public-authors', [...userIds].sort().join(',')],
    queryFn: async () => {
      const map: Record<string, { full_name: string | null; avatar_url: string | null; grade_level: string | null; school_name: string | null }> = {};
      if (userIds.length === 0) return map;
      const realIds = userIds.filter(id => !BOT_USER_IDS.has(id));
      if (realIds.length === 0) return map;
      const { data } = await supabase
        .from('profiles')
        .select('user_id, full_name, avatar_url, grade_level, school_name')
        .in('user_id', realIds)
        .eq('is_public', true);
      for (const p of data || []) {
        map[p.user_id] = {
          full_name: p.full_name,
          avatar_url: p.avatar_url,
          grade_level: p.grade_level,
          school_name: p.school_name,
        };
      }
      return map;
    },
    enabled: userIds.length > 0,
  });
}

// Hook to get user role displays for discussions
function useUserRoleDisplays(userIds: string[]) {
  const { customRoles } = useCustomRoles();
  
  return useQuery({
    queryKey: ['user-role-displays', userIds.join(',')],
    queryFn: async () => {
      if (userIds.length === 0) return {};
      
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role, custom_role_id')
        .in('user_id', userIds);
      
      const displays: Record<string, { icon: string; color: string; name: string }> = {};
      
      for (const userId of userIds) {
        // Owner always gets special display
        if (userId === OWNER_USER_ID) {
          displays[userId] = { icon: 'crown', color: '#eab308', name: 'Owner' };
          continue;
        }

        const userRoles = (roles || []).filter(r => r.user_id === userId);
        let highestPriority = 0;
        let displayIcon = '';
        let displayColor = '';
        let displayName = '';
        
        for (const roleEntry of userRoles) {
          const basePriority = BASE_ROLE_PRIORITIES[roleEntry.role] || 0;
          
          if (basePriority > highestPriority) {
            highestPriority = basePriority;
            displayName = roleEntry.role;
            displayIcon = roleEntry.role === 'admin' ? 'crown' : 'shield';
            displayColor = roleEntry.role === 'admin' ? '#eab308' : '#6366f1';
          }
          
          if (roleEntry.custom_role_id) {
            const customRole = customRoles.find((r: any) => r.id === roleEntry.custom_role_id);
            if (customRole && customRole.is_active) {
              const customPriority = (customRole.priority || 0) * 10;
              if (customPriority >= highestPriority) {
                highestPriority = customPriority;
                displayName = customRole.display_name;
                displayIcon = customRole.icon || 'shield';
                displayColor = customRole.color || '#6366f1';
              }
            }
          }
        }
        
        if (displayIcon) {
          displays[userId] = { icon: displayIcon, color: displayColor, name: displayName };
        }
      }
      
      return displays;
    },
    enabled: userIds.length > 0 && customRoles.length >= 0,
  });
}

export function DiscussionView() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const { isAdmin } = useUserRoles();
  const [category, setCategory] = useState('all');
  const [selectedDiscussion, setSelectedDiscussion] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [showSchoolOnly, setShowSchoolOnly] = useState(false);
  
  const { discussions, isLoading, createDiscussion, deleteDiscussion } = useDiscussions(category);
  const { toast } = useToast();
  const { isBlocked, blockUser, blockedUsers } = useUserSafety();
  
  const [peekedUserId, setPeekedUserId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [showBlockedModal, setShowBlockedModal] = useState(false);

  // Get unique user IDs from discussions for role display
  const discussionUserIds = [...new Set(discussions.map(d => d.user_id))];
  const { data: roleDisplays = {} } = useUserRoleDisplays(discussionUserIds);
  const { data: publicAuthors = {} } = usePublicAuthors(discussionUserIds);

  // Filter discussions by school if toggled, and hide posts from blocked users
  const schoolFilteredDiscussions = showSchoolOnly && profile?.school_id
    ? discussions.filter(d => d.school_id === profile.school_id || !d.school_id)
    : discussions;
  const filteredDiscussions = schoolFilteredDiscussions.filter(d => !isBlocked(d.user_id));
  const hiddenBlockedCount = schoolFilteredDiscussions.length - filteredDiscussions.length;

  const handlePinToggle = async (discussionId: string) => {
    if (!isAdmin) return;
    
    const { error } = await supabase.rpc('toggle_discussion_pin', { _discussion_id: discussionId });
    if (error) {
      toast({ title: 'Error toggling pin', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Pin updated!' });
      // Refresh happens via realtime subscription
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="font-display text-xl mb-2">Join the Discussion</h2>
        <p className="text-muted-foreground mb-4">Sign in to access LunchLit</p>
        <Button asChild>
          <a href="/auth">Sign In</a>
        </Button>
      </div>
    );
  }

  if (selectedDiscussion) {
    return (
      <DiscussionThread
        discussionId={selectedDiscussion}
        onBack={() => setSelectedDiscussion(null)}
        isAdmin={isAdmin}
      />
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Tabs value={category} onValueChange={setCategory} className="flex-1">
          <TabsList className="w-full justify-start overflow-x-auto">
            {CATEGORIES.map(cat => (
              <TabsTrigger key={cat.id} value={cat.id} className="shrink-0">
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-4">
          {profile?.school_id && (
            <div className="flex items-center gap-2">
              <Switch
                id="school-filter"
                checked={showSchoolOnly}
                onCheckedChange={setShowSchoolOnly}
              />
              <Label htmlFor="school-filter" className="text-sm flex items-center gap-1 cursor-pointer">
                <School className="h-4 w-4" />
                My School
              </Label>
            </div>
          )}

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-1" />
                New Post
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a Post</DialogTitle>
              </DialogHeader>
              <CreatePostForm
                onSubmit={async (title, content, cat) => {
                  await createDiscussion.mutateAsync({ 
                    title, 
                    content, 
                    category: cat,
                  });
                  setIsCreateOpen(false);
                }}
                isSubmitting={createDiscussion.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Anonymous Mode & Community Safety Notice */}
      <div className="flex items-center justify-between gap-3 flex-wrap text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          <span className="text-xs sm:text-sm">
            Moderated community · Posts appear anonymously unless your profile is Public. Use <strong>⋮</strong> on any post to report or block.
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs gap-1.5 shrink-0"
          onClick={() => setShowBlockedModal(true)}
        >
          <Ban className="w-3.5 h-3.5" />
          Blocked ({blockedUsers.length})
        </Button>
      </div>

      {hiddenBlockedCount > 0 && (
        <div className="text-xs text-muted-foreground flex items-center justify-between bg-muted/40 px-3 py-2 rounded-lg border border-border/50">
          <span>{hiddenBlockedCount} post{hiddenBlockedCount !== 1 ? 's' : ''} hidden from blocked users.</span>
          <button
            type="button"
            className="text-primary hover:underline font-medium"
            onClick={() => setShowBlockedModal(true)}
          >
            Manage blocked users
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredDiscussions.length === 0 ? (
        <Card className="p-8 text-center">
          <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-medium mb-2">No discussions yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Be the first to start a conversation!</p>
          <Button onClick={() => setIsCreateOpen(true)}>Create Post</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredDiscussions.map((discussion, index) => (
            <Card
              key={discussion.id}
              className="card-interactive cursor-pointer animate-fade-up"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => setSelectedDiscussion(discussion.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {(() => {
                    const pub = publicAuthors[discussion.user_id];
                    const isAnon = !pub || BOT_USER_IDS.has(discussion.user_id);
                    const displayName = isAnon ? getAnonymousName(discussion.user_id) : (pub!.full_name || 'Student');
                    return (
                      <>
                        {isAnon ? (
                          <Avatar className="w-10 h-10" style={{ backgroundColor: getAnonymousAvatar(discussion.user_id) }}>
                            <AvatarFallback className="text-white">{displayName.charAt(0)}</AvatarFallback>
                          </Avatar>
                        ) : (
                          <Avatar className="w-10 h-10 cursor-pointer hover:ring-2 hover:ring-primary transition" onClick={(e) => { e.stopPropagation(); setPeekedUserId(discussion.user_id); }}>
                            <AvatarImage src={pub!.avatar_url || undefined} />
                            <AvatarFallback className="bg-primary text-primary-foreground">{displayName.charAt(0)}</AvatarFallback>
                          </Avatar>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {discussion.is_pinned && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Pin className="w-3 h-3 text-primary fill-primary" />
                                  </TooltipTrigger>
                                  <TooltipContent>Pinned by admin</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                            <h3 className="font-medium truncate">{discussion.title || 'Untitled'}</h3>
                            {roleDisplays[discussion.user_id] && (
                              <RoleIcon
                                icon={roleDisplays[discussion.user_id].icon}
                                color={roleDisplays[discussion.user_id].color}
                                roleName={roleDisplays[discussion.user_id].name}
                                size="sm"
                              />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{discussion.content}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              {isAnon ? (
                                displayName
                              ) : (
                                <button
                                  className="font-medium text-primary hover:underline"
                                  onClick={(e) => { e.stopPropagation(); setPeekedUserId(discussion.user_id); }}
                                >
                                  {displayName}
                                </button>
                              )}
                              {roleDisplays[discussion.user_id] && (
                                <span className="text-primary capitalize">
                                  • {roleDisplays[discussion.user_id].name}
                                </span>
                              )}
                            </span>
                            <span>•</span>
                            <span>{formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {discussion.reply_count} replies
                            </span>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                  <div className="flex items-center gap-1 shrink-0">
                    <Badge variant="secondary">{discussion.category}</Badge>
                    {isAdmin && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePinToggle(discussion.id);
                        }}
                      >
                        <Pin className={`w-4 h-4 ${discussion.is_pinned ? 'text-primary fill-primary' : ''}`} />
                      </Button>
                    )}
                    {discussion.user_id !== user.id && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => e.stopPropagation()}
                            title="Safety options"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenuItem
                            onClick={() => {
                              const pub = publicAuthors[discussion.user_id];
                              const isAnon = !pub || BOT_USER_IDS.has(discussion.user_id);
                              const displayName = isAnon ? getAnonymousName(discussion.user_id) : (pub!.full_name || 'Student');
                              setReportTarget({
                                targetType: 'discussion',
                                targetId: discussion.id,
                                reportedUserId: BOT_USER_IDS.has(discussion.user_id) ? null : discussion.user_id,
                                displayLabel: displayName,
                                preview: `${discussion.title || ''}: ${discussion.content}`.slice(0, 140),
                              });
                            }}
                          >
                            <Flag className="w-4 h-4 mr-2 text-destructive" />
                            Report Post
                          </DropdownMenuItem>
                          {!BOT_USER_IDS.has(discussion.user_id) && (
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => {
                                const pub = publicAuthors[discussion.user_id];
                                const displayName = pub?.full_name || getAnonymousName(discussion.user_id);
                                blockUser(discussion.user_id, displayName);
                              }}
                            >
                              <Ban className="w-4 h-4 mr-2" />
                              Block User
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ProfilePeekDialog userId={peekedUserId} onClose={() => setPeekedUserId(null)} />
      <ReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
      <Dialog open={showBlockedModal} onOpenChange={setShowBlockedModal}>
        <DialogContent className="max-w-lg">
          <BlockedUsersCard />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProfilePeekDialog({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const { data: profile } = useQuery({
    queryKey: ['profile-peek', userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data } = await supabase
        .from('profiles')
        .select('full_name, avatar_url, grade_level, school_name, is_public, custom_status')
        .eq('user_id', userId)
        .eq('is_public', true)
        .maybeSingle();
      return data;
    },
    enabled: !!userId,
  });

  return (
    <Dialog open={!!userId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Profile</DialogTitle>
        </DialogHeader>
        {profile ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <Avatar className="w-20 h-20">
              <AvatarImage src={profile.avatar_url || undefined} />
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                {profile.full_name?.charAt(0) || '?'}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <h3 className="font-display text-xl font-semibold">{profile.full_name || 'Student'}</h3>
                {userId === OWNER_USER_ID && (
                  <Badge className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white gap-1 text-[10px]">Owner</Badge>
                )}
                <Badge variant="default" className="gap-1 text-[10px]">
                  <Eye className="w-3 h-3" /> Public
                </Badge>
              </div>
              {profile.grade_level && <p className="text-sm text-muted-foreground mt-1">{profile.grade_level}</p>}
              {profile.school_name && <p className="text-xs text-muted-foreground">{profile.school_name}</p>}
              {profile.custom_status && <p className="text-sm mt-2 italic">"{profile.custom_status}"</p>}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-6">Profile unavailable.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreatePostForm({
  onSubmit,
  isSubmitting,
}: {
  onSubmit: (title: string, content: string, category: string) => Promise<void>;
  isSubmitting: boolean;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    await onSubmit(title, content, category);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          placeholder="Post title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
        />
      </div>
      <div>
        <Textarea
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          maxLength={2000}
        />
      </div>
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
          <Badge
            key={cat.id}
            variant={category === cat.id ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </Badge>
        ))}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <EyeOff className="h-3 w-3" />
        <span>Your post will be displayed anonymously</span>
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting || !title.trim() || !content.trim()}>
        {isSubmitting ? 'Posting...' : 'Post'}
      </Button>
    </form>
  );
}

function DiscussionThread({ 
  discussionId, 
  onBack,
  isAdmin 
}: { 
  discussionId: string; 
  onBack: () => void;
  isAdmin: boolean;
}) {
  const { user } = useAuth();
  const { discussions } = useDiscussions();
  const { replies, isLoading } = useDiscussionReplies(discussionId);
  const { createDiscussion, deleteDiscussion } = useDiscussions();
  const { isBlocked, blockUser } = useUserSafety();
  const [replyContent, setReplyContent] = useState('');
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);

  const discussion = discussions.find(d => d.id === discussionId);
  const visibleReplies = replies.filter(r => !isBlocked(r.user_id));

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    await createDiscussion.mutateAsync({
      content: replyContent,
      parent_id: discussionId,
    });
    setReplyContent('');
  };

  if (!discussion) {
    return (
      <div className="text-center py-12">
        <p>Discussion not found</p>
        <Button variant="link" onClick={onBack}>Go back</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <Button variant="ghost" onClick={onBack} className="mb-2">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back
      </Button>

      <Card className="card-elevated">
        <CardHeader>
          <div className="flex items-start gap-3">
            <Avatar 
              className="w-10 h-10"
              style={{ backgroundColor: getAnonymousAvatar(discussion.user_id) }}
            >
              <AvatarFallback className="text-white">
                {getAnonymousName(discussion.user_id).charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="font-display text-lg">{discussion.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {getAnonymousName(discussion.user_id)} • {formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {discussion.user_id !== user?.id && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8" title="Safety options">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() =>
                        setReportTarget({
                          targetType: 'discussion',
                          targetId: discussionId,
                          reportedUserId: BOT_USER_IDS.has(discussion.user_id) ? null : discussion.user_id,
                          displayLabel: getAnonymousName(discussion.user_id),
                          preview: `${discussion.title || ''}: ${discussion.content}`.slice(0, 140),
                        })
                      }
                    >
                      <Flag className="w-4 h-4 mr-2 text-destructive" />
                      Report Post
                    </DropdownMenuItem>
                    {!BOT_USER_IDS.has(discussion.user_id) && (
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => {
                          blockUser(discussion.user_id, getAnonymousName(discussion.user_id));
                          onBack();
                        }}
                      >
                        <Ban className="w-4 h-4 mr-2" />
                        Block User
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {(discussion.user_id === user?.id || isAdmin) && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    deleteDiscussion.mutate(discussionId);
                    onBack();
                  }}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap">{discussion.content}</p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h3 className="font-medium text-sm text-muted-foreground">
          {visibleReplies.length} {visibleReplies.length === 1 ? 'Reply' : 'Replies'}
        </h3>

        {visibleReplies.map((reply, index) => (
          <Card key={reply.id} className="animate-fade-up" style={{ animationDelay: `${index * 0.05}s` }}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Avatar 
                  className="w-8 h-8"
                  style={{ backgroundColor: getAnonymousAvatar(reply.user_id) }}
                >
                  <AvatarFallback className="text-white text-xs">
                    {getAnonymousName(reply.user_id).charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{getAnonymousName(reply.user_id)}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{reply.content}</p>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {reply.user_id !== user?.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="Safety options">
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            setReportTarget({
                              targetType: 'reply',
                              targetId: reply.id,
                              reportedUserId: reply.user_id,
                              displayLabel: getAnonymousName(reply.user_id),
                              preview: reply.content.slice(0, 140),
                            })
                          }
                        >
                          <Flag className="w-4 h-4 mr-2 text-destructive" />
                          Report Reply
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => blockUser(reply.user_id, getAnonymousName(reply.user_id))}
                        >
                          <Ban className="w-4 h-4 mr-2" />
                          Block User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                  {(reply.user_id === user?.id || isAdmin) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => deleteDiscussion.mutate(reply.id)}
                    >
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <form onSubmit={handleReply} className="flex gap-2">
        <Input
          placeholder="Write a reply (anonymous, moderated)..."
          value={replyContent}
          onChange={(e) => setReplyContent(e.target.value)}
          maxLength={1000}
        />
        <Button type="submit" disabled={!replyContent.trim() || createDiscussion.isPending}>
          <Send className="w-4 h-4" />
        </Button>
      </form>

      <ReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
    </div>
  );
}