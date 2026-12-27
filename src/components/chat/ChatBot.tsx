import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Link } from 'react-router-dom';
import { Send, Bot, User, Sparkles, LogIn, Loader2, History, Plus, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePresentationMode } from '@/contexts/PresentationModeContext';
import { dummyChatHistory } from '@/data/presentationDummyData';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useProfile } from '@/hooks/useProfile';
import { useBragSheet } from '@/hooks/useBragSheet';
import { useBragSheetAcademics } from '@/hooks/useBragSheetAcademics';
import { useTargetSchools } from '@/hooks/useTargetSchools';
import { useStudentGoals } from '@/hooks/useStudentGoals';
import { useClassSchedule } from '@/hooks/useClassSchedule';
import {
  generateLocalStudyBuddyResponse,
  getStoredGeminiKey,
  buildStudentSystemPrompt,
  StudentAcademicContext,
} from '@/lib/aiService';
import { AiBuddyPollBanner } from './AiBuddyPollBanner';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  date: string;
  messages: Message[];
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/study-chat`;

export function ChatBot() {
  const { user } = useAuth();
  const { isPresentationMode } = usePresentationMode();
  const { profile } = useProfile();
  const { entries } = useBragSheet();
  const { academics } = useBragSheetAcademics();
  const { schools } = useTargetSchools();
  const { goals } = useStudentGoals();
  const { classes } = useClassSchedule();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const studentContext: StudentAcademicContext = {
    fullName: profile?.full_name || undefined,
    gradeLevel: profile?.grade_level || undefined,
    gpaWeighted: academics?.gpa_weighted ?? null,
    gpaUnweighted: academics?.gpa_unweighted ?? null,
    testScores: academics?.test_scores || [],
    bragEntries: (entries || []).map(e => ({
      title: e.title,
      category: e.category,
      impact: e.impact,
      hours_spent: e.hours_spent,
      position_role: e.position_role,
    })),
    targetSchools: (schools || []).map(s => ({
      school_name: s.school_name,
      is_reach: s.is_reach,
      is_match: s.is_match,
      is_safety: s.is_safety,
      acceptance_rate: s.acceptance_rate,
      notes: s.notes,
    })),
    studentGoals: (goals || []).map(g => ({
      title: g.title,
      goal_type: g.goal_type,
      status: g.status,
      priority: g.priority,
      target_date: g.target_date,
    })),
    currentClasses: (classes || []).map(c => ({
      class_name: c.class_name,
      teacher_name: c.teacher_name,
      period_number: c.period_number,
    })),
  };

  // Fetch past chat sessions from DB
  const { data: dbChatSessions = [] } = useQuery({
    queryKey: ['chat-sessions', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) return [];

      // Group messages into sessions (by gaps > 30 min)
      const sessions: ChatSession[] = [];
      let currentSession: Message[] = [];
      let sessionStart = '';
      let lastTime = 0;

      for (const msg of data) {
        const msgTime = new Date(msg.created_at).getTime();
        if (lastTime && msgTime - lastTime > 30 * 60 * 1000) {
          // New session
          if (currentSession.length > 0) {
            const firstUserMsg = currentSession.find(m => m.role === 'user');
            sessions.push({
              id: `db-${sessions.length}`,
              title: firstUserMsg?.content.slice(0, 50) || 'Chat',
              date: sessionStart,
              messages: [...currentSession],
            });
          }
          currentSession = [];
        }
        if (currentSession.length === 0) sessionStart = msg.created_at;
        currentSession.push({ role: msg.role as 'user' | 'assistant', content: msg.content });
        lastTime = msgTime;
      }

      if (currentSession.length > 0) {
        const firstUserMsg = currentSession.find(m => m.role === 'user');
        sessions.push({
          id: `db-${sessions.length}`,
          title: firstUserMsg?.content.slice(0, 50) || 'Chat',
          date: sessionStart,
          messages: [...currentSession],
        });
      }

      return sessions.reverse();
    },
    enabled: !!user,
  });

  const chatSessions: ChatSession[] = isPresentationMode ? dummyChatHistory : dbChatSessions;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const queryClient = useQueryClient();

  const simulateLocalStream = async (fullText: string) => {
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);
    let displayed = '';
    const chunkSize = 8;
    for (let i = 0; i < fullText.length; i += chunkSize) {
      displayed += fullText.slice(i, i + chunkSize);
      setMessages(prev => {
        const next = [...prev];
        next[next.length - 1] = { role: 'assistant', content: displayed };
        return next;
      });
      await new Promise(r => setTimeout(r, 12));
    }

    // Persist to Supabase if authenticated
    if (user?.id) {
      try {
        await supabase.from('chat_messages').insert([
          { user_id: user.id, role: 'assistant', content: fullText }
        ]);
        queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
      } catch {
        // ignore offline storage errors
      }
    }
  };

  const streamChat = async (userMessages: Message[]) => {
    const { data: { session } } = await supabase.auth.getSession();
    const geminiKey = getStoredGeminiKey();

    // 1. Direct Gemini API if key is present
    if (geminiKey) {
      try {
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: userMessages.map(m => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content }]
            })),
            systemInstruction: {
              parts: [{ text: buildStudentSystemPrompt(studentContext) }]
            }
          })
        });

        if (resp.ok) {
          const data = await resp.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            await simulateLocalStream(text);
            return;
          }
        }
      } catch (geminiErr) {
        console.warn('Direct Gemini call failed, attempting backend or local fallback:', geminiErr);
      }
    }
    
    // 2. Attempt Supabase Edge Function
    let edgeSuccess = false;
    try {
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: userMessages }),
      });

      if (resp.ok && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let textBuffer = '';
        let assistantContent = '';

        setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          textBuffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
            let line = textBuffer.slice(0, newlineIndex);
            textBuffer = textBuffer.slice(newlineIndex + 1);

            if (line.endsWith('\r')) line = line.slice(0, -1);
            if (line.startsWith(':') || line.trim() === '') continue;
            if (!line.startsWith('data: ')) continue;

            const jsonStr = line.slice(6).trim();
            if (jsonStr === '[DONE]') break;

            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content as string | undefined;
              if (content) {
                assistantContent += content;
                setMessages(prev => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1] = { role: 'assistant', content: assistantContent };
                  return newMessages;
                });
              }
            } catch {
              textBuffer = line + '\n' + textBuffer;
              break;
            }
          }
        }

        if (assistantContent.trim()) {
          edgeSuccess = true;
          if (user?.id) {
            await supabase.from('chat_messages').insert([
              { user_id: user.id, role: 'assistant', content: assistantContent }
            ]);
            queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
          }
        }
      }
    } catch (edgeErr) {
      console.warn('Backend edge function unavailable, activating built-in pedagogical AI tutor:', edgeErr);
    }

    // 3. Guaranteed intelligent local study assistant fallback
    if (!edgeSuccess) {
      const latestUserMsg = userMessages[userMessages.length - 1]?.content || '';
      const fallbackResponse = generateLocalStudyBuddyResponse(latestUserMsg, userMessages, studentContext);
      await simulateLocalStream(fallbackResponse);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userMessage: Message = { role: 'user', content: userText };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    // Save user message to database
    if (user?.id) {
      try {
        await supabase.from('chat_messages').insert([
          { user_id: user.id, role: 'user', content: userText }
        ]);
        queryClient.invalidateQueries({ queryKey: ['chat-sessions'] });
      } catch {
        // non-blocking
      }
    }

    try {
      await streamChat(updatedMessages);
    } catch (error) {
      // Graceful local study fallback with full student context
      const fallbackResponse = generateLocalStudyBuddyResponse(userText, updatedMessages, studentContext);
      await simulateLocalStream(fallbackResponse);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSession = (session: ChatSession) => {
    setMessages(session.messages);
    setActiveSessionId(session.id);
    setShowHistory(false);
  };

  const startNewChat = () => {
    setMessages([]);
    setActiveSessionId(null);
    setShowHistory(false);
  };

  const quickPrompts = [
    { text: "🎯 Analyze my college admission chances based on my Brag Sheet & GPA", icon: "🎓" },
    { text: "📋 Review my extracurriculars and recommend high school internships", icon: "💼" },
    { text: "🏆 What competitions should I enter to strengthen my college application?", icon: "🏆" },
    { text: "📐 Help me step-by-step with my math or science homework", icon: "📐" },
    { text: "📚 Give me a personalized study schedule for my upcoming exams", icon: "📅" },
    { text: "✍️ Help me brainstorm and outline my college admissions essay", icon: "✍️" },
  ];

  return (
    <div className="space-y-6">
      {/* Live Community Poll for AI Study Buddy Tab */}
      <AiBuddyPollBanner />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold mb-1 flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Study & College Buddy
          </h2>
          <p className="text-muted-foreground text-sm">
            Personalized guidance for classes, test prep, Brag Sheet reviews, and college admissions.
          </p>
          {user && (entries.length > 0 || schools.length > 0 || academics?.gpa_unweighted) && (
            <div className="flex items-center gap-2 mt-2 text-xs text-primary font-medium bg-primary/10 px-2.5 py-1 rounded-full w-fit">
              <span>🎓 Context Active:</span>
              <span>
                {academics?.gpa_unweighted ? `GPA: ${academics.gpa_unweighted} • ` : ''}
                {entries.length} Brag Sheet entries • {schools.length} Target Schools
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!user && (
            <Button variant="outline" size="sm" asChild className="gap-1.5 text-xs">
              <Link to="/auth">
                <LogIn className="h-3.5 w-3.5" />
                Sign In to Save Chats
              </Link>
            </Button>
          )}
          {user && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="gap-2"
            >
              <History className="h-4 w-4" />
              Past Chats
            </Button>
          )}
          {messages.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={startNewChat}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              New Chat
            </Button>
          )}
        </div>
      </div>

      {/* Past Chats Panel */}
      {showHistory && (
        <Card className="card-elevated animate-fade-up">
          <CardContent className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <History className="h-4 w-4" />
              Chat History
            </h3>
            {chatSessions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No past chats yet. Start a conversation!
              </p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {chatSessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => loadSession(session)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      activeSessionId === session.id
                        ? 'bg-primary/10 border border-primary/20'
                        : 'bg-secondary/50 hover:bg-secondary'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <MessageSquare className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{session.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(session.date), 'MMM d, yyyy')} · {session.messages.length} messages
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="card-elevated">
        <CardContent className="p-0">
          {/* Chat Messages */}
          <ScrollArea className="h-[400px] p-4" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <Bot className="h-12 w-12 text-info mb-4" />
                <h3 className="font-display font-bold text-lg mb-2">How can I help you study?</h3>
                <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                  Ask me anything about studying, homework, or preparing for tests!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
                  {quickPrompts.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(prompt.text)}
                      className="p-3 rounded-lg bg-secondary/50 hover:bg-secondary text-left text-sm transition-colors"
                    >
                      <span className="mr-2">{prompt.icon}</span>
                      {prompt.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-info/20 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-info" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        msg.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-secondary text-secondary-foreground rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-info/20 flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-info" />
                    </div>
                    <div className="bg-secondary rounded-2xl rounded-bl-md px-4 py-3">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Input Area */}
          <div className="p-4 border-t border-border space-y-3">
            {/* Quick Prompt Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <span className="text-muted-foreground whitespace-nowrap text-[11px] font-medium pr-1">Try asking:</span>
              {quickPrompts.slice(0, 4).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInput(p.text)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-secondary/80 hover:bg-secondary text-secondary-foreground text-xs transition-colors border border-border/50 shrink-0 flex items-center gap-1"
                >
                  <span>{p.icon}</span>
                  <span className="truncate max-w-[180px]">{p.text}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Ask about studying, college prep, ECs, or homework..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                disabled={isLoading}
              />
              <Button onClick={sendMessage} disabled={!input.trim() || isLoading} size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}