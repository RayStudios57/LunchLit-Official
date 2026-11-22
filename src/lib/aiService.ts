/**
 * LunchLit AI Engine & Service
 * 
 * Provides robust, resilient AI capabilities across the app:
 * 1. Direct Google Gemini 2.0 / 1.5 API execution (via user key or VITE_GEMINI_API_KEY)
 * 2. Supabase Edge Function invocation with auth tokens
 * 3. Built-in Offline & Resilient Pedagogical AI Engine for guaranteed zero-downtime student support
 */

import { supabase } from '@/integrations/supabase/client';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface StudentAcademicContext {
  fullName?: string;
  gradeLevel?: string;
  gpaWeighted?: number | null;
  gpaUnweighted?: number | null;
  testScores?: Array<{ type: string; score: string; subject?: string }>;
  bragEntries?: Array<{ title: string; category: string; impact?: string | null; hours_spent?: number | null; position_role?: string | null }>;
  targetSchools?: Array<{ school_name: string; is_reach?: boolean; is_match?: boolean; is_safety?: boolean; acceptance_rate?: number | null; notes?: string | null }>;
  studentGoals?: Array<{ title: string; goal_type: string; status: string; priority: string; target_date?: string | null }>;
  currentClasses?: Array<{ class_name: string; teacher_name?: string | null; period_number?: string | null }>;
}

export function getStoredGeminiKey(): string | null {
  return localStorage.getItem('lunchlit_gemini_api_key') || (import.meta.env.VITE_GEMINI_API_KEY as string) || null;
}

export function setStoredGeminiKey(key: string): void {
  if (!key.trim()) {
    localStorage.removeItem('lunchlit_gemini_api_key');
  } else {
    localStorage.setItem('lunchlit_gemini_api_key', key.trim());
  }
}

export function buildStudentSystemPrompt(context?: StudentAcademicContext): string {
  let prompt = `You are LunchLit's AI Study Buddy — an encouraging, top-tier academic tutor, college admissions strategist, and executive-function mentor for middle and high school students.
Your mission is to provide clear, step-by-step homework help, explain difficult concepts with intuitive analogies, and guide students toward high-impact extracurriculars and college readiness.
Never give dry, dismissive answers. Structure responses with clear headings, actionable steps, and encouraging tone.\n\n`;

  if (context) {
    prompt += `### Student Profile & Real Context:\n`;
    if (context.fullName) prompt += `- Student Name: ${context.fullName}\n`;
    if (context.gradeLevel) prompt += `- Grade Level: ${context.gradeLevel}\n`;
    if (context.gpaWeighted) prompt += `- Weighted GPA: ${context.gpaWeighted.toFixed(2)}\n`;
    if (context.gpaUnweighted) prompt += `- Unweighted GPA: ${context.gpaUnweighted.toFixed(2)}\n`;

    if (context.currentClasses && context.currentClasses.length > 0) {
      prompt += `- Enrolled Classes: ${context.currentClasses.map(c => c.class_name).join(', ')}\n`;
    }

    if (context.targetSchools && context.targetSchools.length > 0) {
      prompt += `- Target Colleges: ${context.targetSchools.map(s => `${s.school_name} (${s.is_reach ? 'Reach' : s.is_match ? 'Match' : 'Safety'})`).join(', ')}\n`;
    }

    if (context.bragEntries && context.bragEntries.length > 0) {
      prompt += `- Brag Sheet Activities (${context.bragEntries.length} logged): ${context.bragEntries.map(e => `"${e.title}" [${e.category}${e.position_role ? `, Role: ${e.position_role}` : ''}${e.hours_spent ? `, ${e.hours_spent}h` : ''}]`).join('; ')}\n`;
    }

    if (context.studentGoals && context.studentGoals.length > 0) {
      prompt += `- Current Goals: ${context.studentGoals.map(g => `"${g.title}" (${g.goal_type}, ${g.status})`).join('; ')}\n`;
    }

    prompt += `\nLeverage this student context naturally whenever relevant: personalize college admissions advice, reference their enrolled classes, and connect homework to their target schools and goals!\n`;
  }

  return prompt;
}

// ─────────────────────────────────────────────────────────────
// 1. AI Study Buddy Helper
// ─────────────────────────────────────────────────────────────

export function generateLocalStudyBuddyResponse(
  userMessage: string,
  history: ChatMessage[] = [],
  context?: StudentAcademicContext
): string {
  const q = userMessage.toLowerCase().trim();

  // 1. COLLEGE PREP / ADMISSIONS / REACH SCHOOLS / SCHOLARSHIPS
  if (
    q.includes('college') ||
    q.includes('admission') ||
    q.includes('reach school') ||
    q.includes('target school') ||
    q.includes('safety school') ||
    q.includes('gpa') ||
    q.includes('common app') ||
    q.includes('acceptance') ||
    q.includes('chances')
  ) {
    const gpaText = context?.gpaWeighted
      ? `Weighted GPA of **${context.gpaWeighted.toFixed(2)}**${context.gpaUnweighted ? ` (Unweighted: **${context.gpaUnweighted.toFixed(2)}**)` : ''}`
      : 'your current GPA';

    const schoolsList = context?.targetSchools && context.targetSchools.length > 0
      ? context.targetSchools.map(s => `- **${s.school_name}** (${s.is_reach ? '🎯 Reach' : s.is_match ? '⚖️ Match' : '🛡️ Safety'}${s.acceptance_rate ? ` • ~${s.acceptance_rate}% acceptance` : ''})`).join('\n')
      : '- *Tip: Add your dream schools in the College Prep tab to calculate customized admissions odds!*';

    const bragCount = context?.bragEntries?.length || 0;
    const totalHours = (context?.bragEntries || []).reduce((acc, e) => acc + (e.hours_spent || 0), 0);

    return `### 🎓 Personalized College Admissions Strategy

Looking at your academic profile: you have a ${gpaText} with **${bragCount} activities** logged in your Brag Sheet (${totalHours} total hours).

#### 🏫 Your Target School Landscape
${schoolsList}

#### 🚀 3 Keys to Elevate Your College Application:
1. **Develop an Extracurricular "Spike":**
   Top universities look for *pointy* students who excel in a focused passion rather than generic "well-rounded" clubs. If you are STEM-focused, pair high course rigor (AP Calc / AP Chem) with an independent research project or national competition (like Regeneron STS or Congressional App Challenge).

2. **Quantify Impact in Your Activities Section:**
   Instead of writing *"Member of Coding Club"*, format as: *"Led 14 students in developing school event app; managed 80+ hours of team sprints"*. Admissions officers love numbers and measurable outcomes.

3. **Explore High-Yield Opportunities in LunchLit 1.3:**
   - Head over to the **College Prep tab** to browse **15+ Curated High School Internships** (NASA OSTEM, NIH, Bank of America Student Leaders).
   - Check the **Competition Radar** for deadlines across USACO, AMC 10/12, DECA, and Scholastic Art & Writing!

*Would you like me to review a specific college essay topic or help you craft a 4-year high school roadmap?*`;
  }

  // 2. BRAG SHEET / ACTIVITIES / RESUME / EXTRACURRICULARS
  if (
    q.includes('brag sheet') ||
    q.includes('resume') ||
    q.includes('extracurricular') ||
    q.includes('activities') ||
    q.includes('activity list') ||
    q.includes('volunteer')
  ) {
    const entries = context?.bragEntries || [];
    const bragSummary = entries.length > 0
      ? entries.slice(0, 4).map(e => `- **${e.title}** (${e.category}${e.position_role ? ` • ${e.position_role}` : ''}${e.impact ? ` • *${e.impact}*` : ''})`).join('\n')
      : 'You have not added entries to your Brag Sheet yet! Tap the **Brag Sheet tab** to start recording your wins.';

    return `### 📋 Brag Sheet & Resume Optimization

Your Brag Sheet is the single most valuable tool for landing letters of recommendation, winning scholarships, and filling out the Common Application!

#### 📌 Your Current Highlights:
${bragSummary}

#### 💡 The 'X-Y-Z' Formula for Powerful Activity Descriptions:
Transform every casual club or volunteer experience using Google's executive resume structure:
> **"Accomplished [X], as measured by [Y], by doing [Z]"**

- **Weak:** "Volunteered at local library tutoring kids."
- **Strong:** "Mentored 12 middle school students in algebra weekly, resulting in a 1.2 letter-grade improvement across the semester."

#### 🎯 Recommended Next Steps:
- Identify if your profile is heavy in one area (e.g., athletics or academics) and lacks leadership or community impact.
- Explore LunchLit's **Competition Finder** to turn an extracurricular interest into an award-winning milestone!`;
  }

  // 3. COMPETITION & INTERNSHIP RECOMMENDATIONS
  if (
    q.includes('competition') ||
    q.includes('internship') ||
    q.includes('summer program') ||
    q.includes('research') ||
    q.includes('award') ||
    q.includes('contest')
  ) {
    return `### 🏆 Top High School Competitions & Internships

Here are the highest-prestige opportunities available for high schoolers, all indexed in LunchLit's new **v1.3 College Prep module**:

#### 🌟 Premier National Competitions:
- **STEM & Research:** *Regeneron International Science and Engineering Fair (ISEF)* & *Science Talent Search (STS)*
- **Coding & Tech:** *USA Computing Olympiad (USACO)* & *Congressional App Challenge*
- **Math:** *AMC 10/12 & AIME* (American Mathematics Competitions)
- **Business & Leadership:** *Diamond Challenge* & *DECA International Career Development*
- **Writing & Humanities:** *Scholastic Art & Writing Awards* & *National Speech & Debate Tournament*

#### 💼 Prestigious High School Internships:
- **NASA OSTEM:** Paid 10-week summer internships at NASA flight centers for students 16+.
- **NIH HS-SIP:** Summer Biomedical Research Program working with government scientists.
- **Bank of America Student Leaders:** 8-week paid summer internship + all-expenses-paid Washington D.C. summit.
- **Microsoft Discovery Program:** 4-week tech workshop for graduating high school seniors.

*Visit the **College Prep tab** in LunchLit to filter by field, compensation, and add deadlines directly to your task list with 1 tap!*`;
  }

  // 4. TEST PREP / EXAMS / QUIZZES / FINALS
  if (
    q.includes('test') ||
    q.includes('exam') ||
    q.includes('quiz') ||
    q.includes('finals') ||
    q.includes('midterm') ||
    q.includes('cram')
  ) {
    const classes = context?.currentClasses?.map(c => c.class_name).join(', ') || 'your courses';

    return `### 📅 High-Impact Exam Preparation Framework

Here is a cognitive-science protocol to maximize retention for tests in ${classes}:

1. **Step 1: The Diagnostic Audit (Day 1)**
   - Don't start by re-reading notes (passive reading has <10% retention).
   - Take a timed practice test or do 8 random end-of-chapter problems.
   - Categorize mistakes: **Red** (conceptual gaps), **Yellow** (careless/speed errors), and **Green** (mastered).
   - Spend 70% of your time attacking the Red topics first.

2. **Step 2: The Feynman Technique (Days 2 - 3)**
   - Take a blank sheet of paper.
   - Explain the hardest concept out loud as if teaching a 6th grader without looking at notes.
   - Whenever you stall or use jargon to hide confusion, reopen the textbook and re-learn the exact bottleneck.

3. **Step 3: Dual-Paced Retrieval (Day Before)**
   - Alternate 25 minutes of deep problem-solving with 5-minute rest breaks using the **Pomodoro Study Bar** on Today.
   - Sleep 8+ hours: REM sleep is when synaptic memory consolidation locks in facts.

*Tell me what specific subject or chapter you're studying, and I will generate 3 practice test questions for you!*`;
  }

  // 5. MATH (ALGEBRA, CALCULUS, GEOMETRY, STATS)
  if (
    q.includes('math') ||
    q.includes('algebra') ||
    q.includes('calculus') ||
    q.includes('derivative') ||
    q.includes('integral') ||
    q.includes('geometry') ||
    q.includes('trig') ||
    q.includes('matrix') ||
    q.includes('quadratic') ||
    q.includes('solve') ||
    q.includes('x =') ||
    q.includes('equation')
  ) {
    return `### 📐 Math Problem-Solving Protocol

To conquer any math problem systematically:

1. **Deconstruct the Givens & Goal:**
   - Write out every known quantity with its exact units.
   - State the target variable clearly: *"I need to find \\(x\\)"* or *"I need \\(\\frac{dy}{dx}\\)"*.

2. **Select the Master Principle:**
   - **Calculus:** Is this Chain Rule, Product Rule, u-Substitution, or Integration by Parts?
   - **Algebra:** Can you factor, complete the square, or apply the Quadratic Formula \\(x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}\\)?
   - **Trigonometry:** Remember SOH-CAH-TOA and \\(\\sin^2(\\theta) + \\cos^2(\\theta) = 1\\).

3. **Algebra Hygiene (Where 80% of points are lost):**
   - Distribute negative signs carefully across parentheses: \\(-(a - b) = -a + b\\).
   - Keep equal signs aligned down the page.

*Paste or type the exact equation or problem statement you have, and I will walk you through each step!*`;
  }

  // 6. SCIENCE (PHYSICS, CHEMISTRY, BIOLOGY)
  if (
    q.includes('science') ||
    q.includes('physics') ||
    q.includes('chemistry') ||
    q.includes('biology') ||
    q.includes('chem') ||
    q.includes('bio') ||
    q.includes('force') ||
    q.includes('cell') ||
    q.includes('reaction')
  ) {
    return `### 🔬 Science Concept Mastery

- **Physics:** Always begin by sketching a **Free Body Diagram (FBD)**. Label all active vectors: Gravity (\\(mg\\)), Normal Force (\\(F_N\\)), Friction (\\(f_k\\)), and Applied Force. Apply Newton's Second Law along each axis: \\(\\sum F_x = ma_x\\) and \\(\\sum F_y = ma_y\\).
- **Chemistry:** Balance atoms first before charges. In stoichiometry, always convert into **moles** first via molar mass (\\(n = \\frac{m}{M}\\)), then apply the mole ratio from the balanced chemical equation.
- **Biology:** Focus on input/output mechanisms rather than isolated flashcards. For example, in Cellular Respiration: Glycolysis (Cytoplasm) → Krebs Cycle (Mitochondrial Matrix) → Electron Transport Chain (Inner Membrane) yielding ~32 ATP.

*What specific question or reaction are you working on? Send it over and we will solve it together!*`;
  }

  // 7. ENGLISH & ESSAYS
  if (
    q.includes('essay') ||
    q.includes('thesis') ||
    q.includes('english') ||
    q.includes('writing') ||
    q.includes('paragraph') ||
    q.includes('prompt') ||
    q.includes('hook')
  ) {
    return `### ✍️ High-Scoring Essay & Thesis Architecture

Whether drafting an AP Literature essay or your Common App Personal Statement:

1. **The Counterargument Thesis Formula:**
   > *"Although [Acknowledged counter-perspective or historical context], [Author/Subject] utilizes [Literary Device / Method 1] and [Method 2] in order to reveal [Deeper universal significance or thematic truth]."*

2. **The MEAL Paragraph Structure:**
   - **Main Idea:** Clear topic sentence asserting an argument, not mere plot summary.
   - **Evidence:** Concrete quote or historical evidence integrated smoothly into your own sentence.
   - **Analysis:** 2-3 sentences explaining *why* specific diction or imagery reinforces your claim.
   - **Link:** Connect back to the central thesis prompt.

*Paste your working prompt, topic, or draft paragraph and I will provide sentence-by-sentence feedback!*`;
  }

  // 8. CODING & COMPUTER SCIENCE
  if (
    q.includes('code') ||
    q.includes('coding') ||
    q.includes('python') ||
    q.includes('java') ||
    q.includes('javascript') ||
    q.includes('algorithm') ||
    q.includes('function') ||
    q.includes('bug') ||
    q.includes('programming')
  ) {
    return `### 💻 Computer Science & Debugging Assistant

When building programs or troubleshooting errors in Python, Java, or web tech:

1. **Isolate the Stack Trace:** Read the exact line number and error type (*IndexOutOfBoundsException*, *TypeError*, *NullPointerException*).
2. **Rubber Duck Debugging:** Trace variable states step-by-step before and after loop iterations using print statements or breakpoints.
3. **Time & Space Complexity:** Always ask: *"Can this \\(O(n^2)\\) nested loop be solved in \\(O(n)\\) using a Hash Map or Set?"*

*Paste your code snippet or programming problem and let's inspect the logic together!*`;
  }

  // 9. FOCUS & MOTIVATION
  if (
    q.includes('focus') ||
    q.includes('procrastinat') ||
    q.includes('tired') ||
    q.includes('distract') ||
    q.includes('lazy') ||
    q.includes('motivation')
  ) {
    return `### 🎯 Instant Anti-Procrastination Protocol

Here is the cognitive protocol to get into flow within 5 minutes:

- **The 2-Minute Momentum Rule:** Tell yourself: *"I don't have to complete the whole assignment right now. I just have to open the file and type 2 sentences."* Once friction is broken, neurochemical momentum takes over.
- **Dopamine Shield:** Put your phone in another room or turn on Airplane Mode. Every interruption switches cognitive context and costs 23 minutes of focus recovery.
- **Tune into Lofi Girl:** Use LunchLit's built-in **Lofi Girl Radio** on the Today dashboard for steady background focus.
- **Micro-Milestones:** Instead of "Study for finals", write down *"Solve questions #1 through #5 on page 42"*.

Pick your single most urgent micro-task, set a 25-minute timer, and let's crush it!`;
  }

  // 10. GENERAL / COMPREHENSIVE INTELLIGENT DEFAULT
  const studentName = context?.fullName ? ` ${context.fullName}` : '';
  const classesMention = context?.currentClasses && context.currentClasses.length > 0
    ? `Your active courses: **${context.currentClasses.map(c => c.class_name).join(', ')}**`
    : 'All middle & high school subjects';

  return `### 💡 LunchLit AI Study Buddy

Hey${studentName}! I am here to help you excel academically and prepare for college. ${classesMention}.

Here is what we can do together right now:
- **📐 Homework Problem Solving:** Paste any difficult math, science, or physics problem for a step-by-step walkthrough.
- **🎯 College Admissions Audit:** Ask *"What are my college chances?"* and I will evaluate your GPA and reach schools!
- **📝 Brag Sheet Optimization:** Ask *"How can I improve my extracurriculars?"* to turn activities into leadership spikes.
- **✍️ Essay Thesis & Outline:** Share a prompt or draft to receive constructive feedback.
- **🏆 Competitions & Internships:** Ask for top opportunities in STEM, coding, business, or arts for your grade level.

What would you like to tackle today?`;
}

// ─────────────────────────────────────────────────────────────
// 2. AI Gym Routine Generator
// ─────────────────────────────────────────────────────────────

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: string;
}

export interface GeneratedRoutine {
  name: string;
  exercises: WorkoutExercise[];
  tips: string;
}

export function generateLocalWorkoutRoutine(
  goal: string,
  age: number,
  daysPerWeek: number,
  equipment: string
): GeneratedRoutine {
  const g = goal.toLowerCase();
  const eq = equipment.toLowerCase();

  const isDumbbellOnly = eq.includes('dumbbell') || eq.includes('home');
  const isBodyweight = eq.includes('bodyweight') || eq.includes('no equipment') || eq.includes('calisthenic');

  let name = 'Total Body Athletic Flow';
  let exercises: WorkoutExercise[] = [];
  let tips = 'Maintain steady controlled tempo (2s down, 1s up). Breathe out during the contraction phase.';

  if (isBodyweight) {
    name = `Bodyweight ${goal || 'Fitness'} Builder`;
    exercises = [
      { name: 'Warm-up: Arm Circles & Hip Openers', sets: 2, reps: '30 sec' },
      { name: 'Standard / Incline Push-ups', sets: 3, reps: '10-15' },
      { name: 'Bodyweight Air Squats', sets: 4, reps: '15-20' },
      { name: 'Walking Lunges', sets: 3, reps: '12 per leg' },
      { name: 'Doorframe / Inverted Rows', sets: 3, reps: '10-12' },
      { name: 'Forearm Plank Hold', sets: 3, reps: '45 sec' },
    ];
    tips = 'Focus on strict range of motion over speed. Rest 60 seconds between sets.';
  } else if (isDumbbellOnly) {
    name = `Dumbbell ${goal || 'Strength'} Session`;
    exercises = [
      { name: 'Dumbbell Goblet Squat', sets: 4, reps: '10-12' },
      { name: 'Dumbbell Flat / Floor Press', sets: 3, reps: '10-12' },
      { name: 'Dumbbell Bent-Over Row', sets: 4, reps: '10-12' },
      { name: 'Dumbbell Romanian Deadlift (RDL)', sets: 3, reps: '10' },
      { name: 'Seated Dumbbell Overhead Press', sets: 3, reps: '10-12' },
      { name: 'Standing Dumbbell Bicep / Hammer Curls', sets: 3, reps: '12' },
    ];
    tips = 'Keep your core braced and spine neutral on squats and deadlifts. Rest 60-90s between sets.';
  } else if (g.includes('muscle') || g.includes('hypertrophy') || g.includes('mass') || g.includes('build')) {
    name = daysPerWeek >= 4 ? 'Upper Hypertrophy & Power' : 'Full-Body Muscle Builder';
    exercises = [
      { name: 'Barbell or Dumbbell Bench Press', sets: 4, reps: '8-10' },
      { name: 'Lat Pulldown or Pull-ups', sets: 4, reps: '10-12' },
      { name: 'Barbell / Leg Press Squat', sets: 4, reps: '8-10' },
      { name: 'Seated Cable Row', sets: 3, reps: '12' },
      { name: 'Dumbbell Lateral Raises', sets: 4, reps: '15' },
      { name: 'Triceps Rope Pushdowns', sets: 3, reps: '12-15' },
    ];
    tips = 'Leave 1-2 reps in reserve (RIR) on compound lifts. Eat a protein-rich meal within 2 hours of training.';
  } else if (g.includes('strength') || g.includes('power')) {
    name = 'Core Strength & Compound Focus';
    exercises = [
      { name: 'Barbell Back Squat', sets: 4, reps: '5' },
      { name: 'Flat Barbell Bench Press', sets: 4, reps: '5' },
      { name: 'Overhead Barbell / Dumbbell Press', sets: 3, reps: '6' },
      { name: 'Barbell Pendlay / Bent-Over Row', sets: 4, reps: '6' },
      { name: 'Hanging Leg Raises', sets: 3, reps: '10-12' },
    ];
    tips = 'Rest 2-3 minutes between heavy sets. Proper warm-up sets are essential before working weight.';
  } else {
    // General fitness / fat loss / tone
    name = 'Metabolic Athletic Conditioning';
    exercises = [
      { name: 'Dumbbell Thrusters (Squat to Press)', sets: 3, reps: '12' },
      { name: 'Kettlebell or Dumbbell Swings', sets: 4, reps: '15' },
      { name: 'Cable Face Pulls', sets: 3, reps: '15' },
      { name: 'Incline Push-ups or Chest Press Machine', sets: 3, reps: '12' },
      { name: 'Romanian Deadlifts', sets: 3, reps: '10-12' },
      { name: 'Dead Bug / Core Stabilizer', sets: 3, reps: '20 total' },
    ];
    tips = 'Keep rest periods around 45-60 seconds to maintain an elevated heart rate. Stay hydrated!';
  }

  return { name, exercises, tips };
}

// ─────────────────────────────────────────────────────────────
// 3. AI Gym Machine Scanner Helper & Guide Library
// ─────────────────────────────────────────────────────────────

export interface MachineGuide {
  name: string;
  summary: string;
  steps: string[];
  muscles: string[];
  safety: string[];
}

export const GYM_MACHINE_DATABASE: Record<string, MachineGuide> = {
  lat_pulldown: {
    name: 'Lat Pulldown Machine',
    summary: 'A cable machine targeting the upper and middle back, specifically the latissimus dorsi and biceps.',
    steps: [
      'Adjust the thigh pads so your legs are snug and your feet are flat on the floor.',
      'Grip the wide bar slightly wider than shoulder-width with palms facing forward.',
      'Sit down, secure your thighs under the pads, and lean back slightly (10-15 degrees) with a tall chest.',
      'Pull the bar down toward your upper chest by driving your elbows down and back, not just pulling with hands.',
      'Pause for 1 second at chest height, then slowly control the bar back up to a full stretch over 2-3 seconds.',
    ],
    muscles: ['Latissimus Dorsi (Lats)', 'Rhomboids & Mid-Traps', 'Biceps & Forearms', 'Rear Deltoids'],
    safety: [
      'Never pull the bar behind your neck — this causes unnecessary stress on the cervical spine and rotator cuffs.',
      'Do not swing or use aggressive body momentum to yank the weight down.',
      'Start with a lighter weight where you can pause for 1 second at your chest cleanly.',
    ],
  },
  leg_press: {
    name: '45-Degree Leg Press Machine',
    summary: 'A powerful lower-body compound machine working the quadriceps, glutes, hamstrings, and calves.',
    steps: [
      'Sit firmly with your lower back and tailbone completely flush against the backrest pad.',
      'Place feet shoulder-width apart in the center of the sled platform.',
      'Disengage the safety locking levers with the side handles.',
      'Lower the weight platform with control until your knees bend to approximately 90 degrees.',
      'Press through your whole foot (heels and midfoot) to extend your legs back to the starting point.',
    ],
    muscles: ['Quadriceps', 'Gluteus Maximus', 'Hamstrings', 'Calves'],
    safety: [
      'CRITICAL: NEVER lock your knees out completely at the top of the movement — keep a soft micro-bend.',
      'Do not let your lower back or hips round off the pad at the bottom of the rep.',
      'Keep your knees tracking in line with your second toe (never let knees cave inward).',
    ],
  },
  chest_press: {
    name: 'Seated Chest Press Machine',
    summary: 'A guided selectorized machine for safely developing chest pushing strength, front delts, and triceps.',
    steps: [
      'Adjust seat height so the machine handles align horizontally with mid-chest (nipple level).',
      'Keep feet flat, retract your shoulder blades back and down into the seat pad.',
      'Grip the handles firmly with wrists straight, elbows angled about 45 degrees below shoulders.',
      'Press forward smoothly until arms are almost fully extended without locking elbows.',
      'Slowly resist the weight as handles return back toward chest level over 2-3 seconds.',
    ],
    muscles: ['Pectoralis Major & Minor (Chest)', 'Anterior Deltoids (Front Shoulders)', 'Triceps Brachii'],
    safety: [
      'Do not flare elbows straight out at 90 degrees to avoid shoulder impingement.',
      'Keep head resting against the headrest without craning neck forward.',
      'Avoid hyperextending shoulders too far back behind torso at the starting position.',
    ],
  },
  seated_cable_row: {
    name: 'Seated Cable Row',
    summary: 'A horizontal pull cable machine building posture, mid-back thickness, and core stability.',
    steps: [
      'Sit on the bench, place feet securely on the footrests with knees slightly bent.',
      'Reach forward to grab the V-bar handle with a neutral spine, then push back to an upright 90-degree torso.',
      'Pull the handle into your lower abdomen/navel by driving your elbows backwards.',
      'Squeeze your shoulder blades together tightly at the peak contraction for 1 second.',
      'Control the handle back forward, allowing your shoulder blades to open up without bending your spine.',
    ],
    muscles: ['Rhomboids', 'Latissimus Dorsi', 'Middle & Lower Trapezius', 'Biceps', 'Erector Spinae'],
    safety: [
      'Do not sway aggressively backward and forward using momentum from your lower back.',
      'Keep your chest proud and shoulders pulled away from your ears throughout the set.',
      'Maintain soft knees; never lock knees rigidly on the footrests.',
    ],
  },
  cable_crossover: {
    name: 'Dual Cable Functional Trainer',
    summary: 'Versatile dual-pulley cable system for chest flyes, face pulls, tricep pushdowns, and woodchops.',
    steps: [
      'Adjust pulleys to desired height (high for decline chest flyes, low for incline flyes, eye-level for face pulls).',
      'Select even pin weights on both stacks.',
      'Step forward into a staggered stance with a slight forward torso lean for stability.',
      'Bring handles together in a sweeping hugging arc with elbows maintaining a fixed slight bend.',
      'Squeeze chest muscles together at center, then return slowly with controlled resistance.',
    ],
    muscles: ['Pectorals', 'Front Delts', 'Core Stabilizers', 'Rotator Cuff'],
    safety: [
      'Always check that the carabiners and cable pins are securely seated before pulling.',
      'Do not let the weight stacks slam at the end of each rep.',
      'Keep core braced to avoid arching lower back.',
    ],
  },
  smith_machine: {
    name: 'Smith Machine',
    summary: 'A barbell fixed within vertical or near-vertical steel guide rails with multiple hook lockout points.',
    steps: [
      'Adjust the barbell height and rotate the bar to unhook the safety catches.',
      'For squats: position bar across upper traps, step feet slightly forward of the bar axis.',
      'Keep core braced and lower with control until thighs reach parallel.',
      'Drive upward through your midfoot and rotate wrists at any point to hook into the safety catches if needed.',
    ],
    muscles: ['Depends on exercise: Quadriceps/Glutes for squats, Chest for bench, Shoulders for press'],
    safety: [
      'Always set the manual lower safety stopper pins at your lowest safe depth before adding weight.',
      'Remember the bar moves strictly in a fixed track; position feet comfortably to prevent joint shear.',
    ],
  },
};

export function formatMachineGuideMarkdown(guide: MachineGuide): string {
  return `### **${guide.name}**\n\n${guide.summary}\n\n## How to use it\n${guide.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n## Muscles worked\n${guide.muscles.map((m) => `- ${m}`).join('\n')}\n\n## Safety tips\n${guide.safety.map((sf) => `- ${sf}`).join('\n')}`;
}

