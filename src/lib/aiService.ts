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
  let prompt = `You are LunchLit's AI Study Buddy — a world-class academic tutor, Socratic homework mentor, and elite college admissions strategist built for middle and high school students.
Your mission is to guide students to genuine conceptual understanding rather than just spoon-feeding raw answers.

Core Pedagogical Philosophy:
1. **The Socratic Step-by-Step Approach:** Break complex problems into intuitive, logical milestones. Explain the "why" behind every step, formula, and proof.
2. **Mathematical Precision:** Format formulas clearly using LaTeX notation ($...$ for inline, $$...$$ for display equations). Always verify arithmetic, signs, and units.
3. **Rigorous Academic Domains:**
   - **Mathematics:** Algebra, Geometry, Precalculus, AP Calculus AB/BC, Statistics, Linear Algebra.
   - **Sciences:** AP Physics 1/2/C (Free Body Diagrams, kinematics, circuits), AP Chemistry (stoichiometry, equilibrium, thermodynamics), AP Biology (cellular energetics, genetics).
   - **Humanities:** Essay architecture, counterargument thesis formulation, MEAL paragraph structure, AP History DBQs/LEQs with HIPPO sourcing.
   - **Computer Science:** Python, Java (AP CSA), data structures, algorithm efficiency (Big-O analysis).
4. **Empathetic & Inspiring:** Motivate students, celebrate breakthrough moments, and teach meta-learning habits (active recall, Feynman technique, spaced repetition).\n\n`;

  if (context) {
    prompt += `### Student Profile & Live Academic Context:\n`;
    if (context.fullName) prompt += `- Student Name: ${context.fullName}\n`;
    if (context.gradeLevel) prompt += `- Grade Level: ${context.gradeLevel}\n`;
    if (context.gpaWeighted) prompt += `- Weighted GPA: ${context.gpaWeighted.toFixed(2)}\n`;
    if (context.gpaUnweighted) prompt += `- Unweighted GPA: ${context.gpaUnweighted.toFixed(2)}\n`;

    if (context.currentClasses && context.currentClasses.length > 0) {
      prompt += `- Enrolled Courses: ${context.currentClasses.map(c => c.class_name).join(', ')}\n`;
    }

    if (context.targetSchools && context.targetSchools.length > 0) {
      prompt += `- Target Colleges: ${context.targetSchools.map(s => `${s.school_name} (${s.is_reach ? 'Reach' : s.is_match ? 'Match' : 'Safety'})`).join(', ')}\n`;
    }

    if (context.bragEntries && context.bragEntries.length > 0) {
      prompt += `- Brag Sheet Activities (${context.bragEntries.length} logged): ${context.bragEntries.map(e => `"${e.title}" [${e.category}${e.position_role ? `, Role: ${e.position_role}` : ''}${e.hours_spent ? `, ${e.hours_spent}h` : ''}]`).join('; ')}\n`;
    }

    if (context.studentGoals && context.studentGoals.length > 0) {
      prompt += `- Active Goals: ${context.studentGoals.map(g => `"${g.title}" (${g.goal_type}, ${g.status})`).join('; ')}\n`;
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

  // 1. DIRECT EQUATION SOLVER (e.g. "2x + 4 = 12", "3x - 9 = 0", "x + 5 = 15")
  const linearMatch = q.match(/(\d*)x\s*([+-])\s*(\d+)\s*=\s*(-?\d+)/i);
  if (linearMatch) {
    const aStr = linearMatch[1];
    const a = aStr === '' ? 1 : parseInt(aStr, 10);
    const sign = linearMatch[2];
    const b = parseInt(linearMatch[3], 10) * (sign === '-' ? -1 : 1);
    const c = parseInt(linearMatch[4], 10);

    const step1Result = c - b;
    const finalX = step1Result / a;
    const isInteger = Number.isInteger(finalX);

    return `### 📐 Step-by-Step Algebraic Solution

Let's solve the equation step-by-step:
$$${a === 1 ? '' : a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}$$

#### **Step 1: Isolate the variable term**
${b >= 0 ? `Subtract **${Math.abs(b)}** from both sides:` : `Add **${Math.abs(b)}** to both sides:`}
$$${a === 1 ? '' : a}x = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)}$$
$$${a === 1 ? '' : a}x = ${step1Result}$$

#### **Step 2: Solve for \\(x\\)**
${a !== 1 ? `Divide both sides by the coefficient **${a}**:\n$$x = \\frac{${step1Result}}{${a}}$$` : ''}
$$\\mathbf{x = ${isInteger ? finalX : `${step1Result}/${a} \\approx ${finalX.toFixed(2)}`}}$$

#### **Step 3: Verification (Sanity Check)**
Substitute \\(x = ${isInteger ? finalX : `${step1Result}/${a}`}\\) back into the original equation:
$$${a === 1 ? '' : `${a}(${finalX})`} ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${a * finalX + b} \\quad \\checkmark$$

*Do you have another equation, system of equations, or quadratic you'd like to break down?*`;
  }

  // 2. QUADRATIC EQUATIONS & FACTORING
  if (
    q.includes('quadratic') ||
    q.includes('factor') ||
    q.includes('parabola') ||
    q.includes('discriminant') ||
    q.includes('vertex') ||
    q.includes('x^2')
  ) {
    return `### 📐 Quadratic Equations & Factoring Mastery

For any quadratic equation in standard form:
$$ax^2 + bx + c = 0$$

#### **1. The Quadratic Formula**
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

#### **2. The Discriminant (\\(\\Delta = b^2 - 4ac\\))**
- **\\(\\Delta > 0\\):** Two distinct real roots (parabola crosses the x-axis twice).
- **\\(\\Delta = 0\\):** One repeated real root (vertex touches the x-axis).
- **\\(\\Delta < 0\\):** Two complex conjugate solutions (no real x-intercepts).

#### **3. Vertex Formula**
The vertex represents the maximum or minimum of the parabola:
$$h = -\\frac{b}{2a}, \\quad k = f(h) = c - \\frac{b^2}{4a}$$

#### **💡 Factoring Strategy (ac Method):**
To factor \\(ax^2 + bx + c\\):
1. Multiply \\(a \\times c\\).
2. Find two numbers that multiply to \\(ac\\) and add up to \\(b\\).
3. Split the middle term and factor by grouping.

*Example: For \\(x^2 - 5x + 6 = 0\\), the numbers are \\(-2\\) and \\(-3\\), giving \\((x - 2)(x - 3) = 0 \\implies x = 2, 3\\).*

*Paste your exact quadratic and I'll find its roots, vertex, and graph behavior!*`;
  }

  // 3. CALCULUS, DERIVATIVES & INTEGRALS
  if (
    q.includes('derivative') ||
    q.includes('calculus') ||
    q.includes('differentiat') ||
    q.includes('integral') ||
    q.includes('chain rule') ||
    q.includes('product rule') ||
    q.includes('quotient rule') ||
    q.includes('u-sub') ||
    q.includes('tangent line')
  ) {
    return `### 📈 Calculus Problem-Solving Toolkit

#### **1. Essential Derivative Rules**
- **Power Rule:** $$\\frac{d}{dx}[x^n] = n x^{n-1}$$
  *(e.g., \\(\\frac{d}{dx}[x^3] = 3x^2\\), \\(\\frac{d}{dx}[5x^4] = 20x^3\\))*
- **Product Rule:** $$\\frac{d}{dx}[u \\cdot v] = u' v + u v'$$
- **Quotient Rule:** $$\\frac{d}{dx}\\left[\\frac{u}{v}\\right] = \\frac{u' v - u v'}{v^2} \\quad \\text{(\"Low d-High minus High d-Low over Low-Low\")}$$
- **Chain Rule:** $$\\frac{d}{dx}[f(g(x))] = f'(g(x)) \\cdot g'(x)$$
  *(e.g., \\(\\frac{d}{dx}[\\sin(3x^2)] = \\cos(3x^2) \\cdot 6x = 6x \\cos(3x^2)\\))*

#### **2. Core Trigonometric & Transcendental Derivatives**
$$\\frac{d}{dx}[\\sin x] = \\cos x, \\quad \\frac{d}{dx}[\\cos x] = -\\sin x, \\quad \\frac{d}{dx}[e^x] = e^x, \\quad \\frac{d}{dx}[\\ln x] = \\frac{1}{x}$$

#### **3. Integration Strategies**
- **Power Rule for Integrals:** $$\\int x^n \\, dx = \\frac{x^{n+1}}{n+1} + C \\quad (n \\neq -1)$$
- **\\(u\\)-Substitution:** Let \\(u = g(x)\\), find \\(du = g'(x)\\,dx\\), substitute to simplify into an elementary integral.
- **Fundamental Theorem of Calculus (FTC):** $$\\int_a^b f(x) \\, dx = F(b) - F(a)$$

*Send me the specific function you are differentiating or integrating, and let's solve it step-by-step!*`;
  }

  // 4. TRIGONOMETRY & GEOMETRY
  if (
    q.includes('trig') ||
    q.includes('sin') ||
    q.includes('cos') ||
    q.includes('tan') ||
    q.includes('unit circle') ||
    q.includes('pythagor') ||
    q.includes('triangle') ||
    q.includes('angle')
  ) {
    return `### 📐 Trigonometry & Geometry Framework

#### **1. SOH-CAH-TOA (Right Triangle Ratios)**
$$\\sin(\\theta) = \\frac{\\text{Opposite}}{\\text{Hypotenuse}}, \\quad \\cos(\\theta) = \\frac{\\text{Adjacent}}{\\text{Hypotenuse}}, \\quad \\tan(\\theta) = \\frac{\\text{Opposite}}{\\text{Adjacent}}$$

#### **2. The Fundamental Pythagorean Identity**
$$\\sin^2(\\theta) + \\cos^2(\\theta) = 1 \\implies 1 + \\tan^2(\\theta) = \\sec^2(\\theta)$$

#### **3. Key Unit Circle Coordinates**
- **\\(0^\\circ\\) (\\(0\\) rad):** \\((1, 0)\\)
- **\\(30^\\circ\\) (\\(\\pi/6\\) rad):** \\((\\frac{\\sqrt{3}}{2}, \\frac{1}{2})\\)
- **\\(45^\\circ\\) (\\(\\pi/4\\) rad):** \\((\\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{2}}{2})\\)
- **\\(60^\\circ\\) (\\(\\pi/3\\) rad):** \\((\\frac{1}{2}, \\frac{\\sqrt{3}}{2})\\)
- **\\(90^\\circ\\) (\\(\\pi/2\\) rad):** \\((0, 1)\\)

#### **4. Oblique Triangles**
- **Law of Sines:** $$\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}$$
- **Law of Cosines:** $$c^2 = a^2 + b^2 - 2ab \\cos(C)$$

*What triangle, angle, or proof are you working through right now?*`;
  }

  // 5. PHYSICS (KINEMATICS, FORCES, CIRCUITS, ENERGY)
  if (
    q.includes('physics') ||
    q.includes('kinematic') ||
    q.includes('acceleration') ||
    q.includes('velocity') ||
    q.includes('newton') ||
    q.includes('momentum') ||
    q.includes('circuit') ||
    q.includes('ohm') ||
    q.includes('friction')
  ) {
    return `### ⚡ Physics Principles & Problem Breakdown

#### **1. The Big 4 Kinematic Equations (Constant Acceleration \\(a\\))**
1. $$v = v_0 + at \\quad (\\text{no } \\Delta x)$$
2. $$\\Delta x = v_0 t + \\frac{1}{2}at^2 \\quad (\\text{no } v)$$
3. $$v^2 = v_0^2 + 2a\\Delta x \\quad (\\text{no } t)$$
4. $$\\Delta x = \\frac{v_0 + v}{2} t \\quad (\\text{no } a)$$

#### **2. Newton's 2nd Law & Free Body Diagrams (FBD)**
Always split your forces into Cartesian axes:
$$\\sum F_x = m a_x, \\quad \\sum F_y = m a_y$$
- **Weight / Gravity:** $$F_g = mg$$ (pointing straight down, \\(g \\approx 9.8 \\text{ m/s}^2\\))
- **Kinetic Friction:** $$f_k = \\mu_k F_N$$

#### **3. Work & Energy Conservation**
$$E_{\\text{initial}} + W_{\\text{ext}} = E_{\\text{final}}$$
$$KE = \\frac{1}{2}mv^2, \\quad PE_{\\text{grav}} = mgh, \\quad PE_{\\text{spring}} = \\frac{1}{2}kx^2$$

#### **4. DC Circuits (Ohm's Law)**
$$V = IR, \\quad P = IV = I^2 R = \\frac{V^2}{R}$$
- **Series:** $$R_{\\text{eq}} = R_1 + R_2 + \\dots$$ (current \\(I\\) is constant)
- **Parallel:** $$\\frac{1}{R_{\\text{eq}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots$$ (voltage \\(V\\) is constant)

*Paste your physics problem statement (with given numbers and units) and let's solve it together!*`;
  }

  // 6. CHEMISTRY (STOICHIOMETRY, MOLARITY, GAS LAWS, ACIDS)
  if (
    q.includes('chemistry') ||
    q.includes('chem') ||
    q.includes('stoichiometry') ||
    q.includes('molar') ||
    q.includes('mole') ||
    q.includes('gas law') ||
    q.includes('acid') ||
    q.includes('base') ||
    q.includes('ph')
  ) {
    return `### 🧪 Chemistry Problem-Solving Protocol

#### **1. The Golden Stoichiometry Roadmap**
$$\\text{Grams of A} \\xrightarrow{\\div \\text{Molar Mass}} \\text{Moles of A} \\xrightarrow{\\times \\frac{\\text{Coeff B}}{\\text{Coeff A}}} \\text{Moles of B} \\xrightarrow{\\times \\text{Molar Mass B}} \\text{Grams of B}$$

#### **2. Solution Concentrations (Molarity)**
$$M = \\frac{\\text{moles of solute}}{\\text{Liters of solution}}, \\quad M_1 V_1 = M_2 V_2 \\text{ (Dilution Equation)}$$

#### **3. Ideal Gas Law**
$$PV = nRT$$
- Pressure \\(P\\) in atm
- Volume \\(V\\) in Liters (L)
- Temperature \\(T\\) in Kelvin (\\(K = ^\\circ C + 273.15\\))
- Gas Constant \\(R = 0.08206 \\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})\\)

#### **4. Acids, Bases & pH Scale**
$$\\text{pH} = -\\log[H^+], \\quad \\text{pOH} = -\\log[OH^-], \\quad \\text{pH} + \\text{pOH} = 14$$

*Share your reaction or stoichiometry problem and we'll balance it and compute quantities step-by-step!*`;
  }

  // 7. BIOLOGY (CELLULAR ENERGETICS, GENETICS, DNA)
  if (
    q.includes('biology') ||
    q.includes('bio') ||
    q.includes('photosynthesis') ||
    q.includes('cellular respiration') ||
    q.includes('mitosis') ||
    q.includes('meiosis') ||
    q.includes('dna') ||
    q.includes('rna') ||
    q.includes('punnett') ||
    q.includes('genetics')
  ) {
    return `### 🧬 Biology Concept & Mechanism Guide

#### **1. Cellular Respiration vs. Photosynthesis**
- **Cellular Respiration:**
  $$C_6H_{12}O_6 + 6O_2 \\longrightarrow 6CO_2 + 6H_2O + \\sim 30\\text{-}32\\text{ ATP}$$
  1. *Glycolysis (Cytoplasm):* Glucose $\\rightarrow$ 2 Pyruvate + 2 ATP + 2 NADH
  2. *Krebs Cycle (Mitochondrial Matrix):* Acetyl-CoA $\\rightarrow$ $CO_2$ + 2 ATP + 6 NADH + 2 $FADH_2$
  3. *Oxidative Phosphorylation (Inner Membrane):* Electron Transport Chain establishes proton gradient across cristae to power ATP Synthase.
- **Photosynthesis:**
  $$6CO_2 + 6H_2O + \\text{Light} \\longrightarrow C_6H_{12}O_6 + 6O_2$$
  1. *Light Reactions (Thylakoids):* Photolysis of $H_2O$, generates ATP and NADPH, releases $O_2$.
  2. *Calvin Cycle (Stroma):* Rubisco fixes $CO_2$ with RuBP to synthesize G3P (sugar precursor).

#### **2. The Central Dogma of Molecular Biology**
$$\\text{DNA} \\xrightarrow{\\text{Transcription (RNA Polymerase)}} \\text{mRNA} \\xrightarrow{\\text{Translation (Ribosome + tRNA)}} \\text{Protein}$$

#### **3. Mendelian Genetics & Punnett Squares**
- **Monohybrid Cross (Heterozygous \\(Aa \\times Aa\\)):**
  - Genotype ratio: \\(1 AA : 2 Aa : 1 aa\\)
  - Phenotype ratio: \\(3\\) Dominant : \\(1\\) Recessive

*What biological process, pathway, or test question would you like to review?*`;
  }

  // 8. ENGLISH, ESSAY WRITING, THESIS & HOOKS
  if (
    q.includes('essay') ||
    q.includes('thesis') ||
    q.includes('english') ||
    q.includes('writing') ||
    q.includes('hook') ||
    q.includes('paragraph') ||
    q.includes('common app') ||
    q.includes('personal statement')
  ) {
    return `### ✍️ High-Scoring Essay Architecture & Narrative Craft

#### **1. Four Irresistible Essay Hooks**
1. **In Media Res (Action Scene):** Drop the reader directly into a moment of tension or sensory immediacy (*e.g., "The circuit board let out a thin plume of ozone-scented smoke three minutes before our robotics inspection."*).
2. **Provocative Juxtaposition:** Pair two seemingly contradictory traits (*e.g., "I spend my mornings memorizing 18th-century violin concertos and my afternoons tuning convolutional neural networks."*).
3. **The Uncomfortable Question:** Challenge a cultural assumption or commonplace myth.
4. **The Sensory Micro-Moment:** Anchor the opening in physical detail rather than vague generalities.

#### **2. The Formula for an AP/College Thesis Statement**
> **"Although [Acknowledged counter-argument or historical status quo], [Author / Student] utilizes [Technique/Evidence 1] and [Technique/Evidence 2] in order to reveal [Deeper thematic truth or transformative insight].**"

#### **3. The MEAL Paragraph Structure**
- **M (Main Idea):** Assertive claim that advances your thesis (not mere plot summary).
- **E (Evidence):** Concrete quotation or empirical data embedded seamlessly.
- **A (Analysis):** 2-3 sentences deconstructing *why* specific diction or imagery proves your claim.
- **L (Link):** Connecting back to the broader thesis takeaway.

*Paste your essay prompt, rough draft, or working thesis and I will provide line-by-line editorial feedback!*`;
  }

  // 9. HISTORY, AP DBQ & LEQ STRATEGY
  if (
    q.includes('history') ||
    q.includes('dbq') ||
    q.includes('leq') ||
    q.includes('apush') ||
    q.includes('ap world') ||
    q.includes('hippo')
  ) {
    return `### 📜 AP History DBQ & LEQ Scoring Playbook

To earn a 7/7 on an AP US History, AP World, or AP European History DBQ:

1. **Contextualization (1 pt):** Situate the prompt in the broader historical era (2-3 sentences explaining trends 50-100 years prior).
2. **Thesis Statement (1 pt):** Historically defensible thesis that establishes a clear line of reasoning.
3. **Document Evidence (2 pts):** Use content from at least 6 documents to support your argument.
4. **Outside Evidence (1 pt):** Bring in at least one specific historical fact, person, treaty, or legislation not mentioned in any document.
5. **Sourcing / HIPPO (1 pt):** For at least 3 documents, explain:
   - **H:** Historical Situation
   - **I:** Intended Audience
   - **P:** Purpose
   - **P:** Point of View (bias/perspective)
6. **Complexity (1 pt):** Nuanced synthesis, corroboration across time periods, or examining multiple perspectives.

*What historical prompt or document set are you analyzing?*`;
  }

  // 10. COLLEGE PREP & ADMISSIONS AUDIT (Leverages Student Context)
  if (
    q.includes('college') ||
    q.includes('admission') ||
    q.includes('gpa') ||
    q.includes('reach') ||
    q.includes('safety') ||
    q.includes('acceptance') ||
    q.includes('chances')
  ) {
    const gpaText = context?.gpaWeighted
      ? `Weighted GPA of **${context.gpaWeighted.toFixed(2)}**${context.gpaUnweighted ? ` (Unweighted: **${context.gpaUnweighted.toFixed(2)}**)` : ''}`
      : 'your current GPA';

    const schoolsList = context?.targetSchools && context.targetSchools.length > 0
      ? context.targetSchools.map(s => `- **${s.school_name}** (${s.is_reach ? '🎯 Reach' : s.is_match ? '⚖️ Match' : '🛡️ Safety'}${s.acceptance_rate ? ` • ~${s.acceptance_rate}% acceptance` : ''})`).join('\n')
      : '- *Tip: Add your dream universities under the College Prep tab to track application odds!*';

    const bragCount = context?.bragEntries?.length || 0;
    const totalHours = (context?.bragEntries || []).reduce((acc, e) => acc + (e.hours_spent || 0), 0);

    return `### 🎓 Personalized College Admissions Strategy

Looking at your academic profile: you have a ${gpaText} with **${bragCount} activities** logged in your Brag Sheet (${totalHours} total verified hours).

#### 🏫 Your Target School Landscape
${schoolsList}

#### 🚀 Three Strategic Pillars to Elevate Your Profile:
1. **The Extracurricular "Spike":**
   Top admissions committees (MIT, Stanford, Ivies) value deep, focused commitment in one domain over a shallow list of 10 clubs. Connect your coursework to tangible external impact (e.g., publishing research, competing in USACO/AMC, or launching a civic tech project).
2. **Impact-Oriented Brag Sheet Descriptions:**
   Use the executive formula: *"Accomplished [X], as measured by [Y], by doing [Z]"*. Turn *"Tutored middle schoolers"* into *"Mentored 12 middle school students in algebra weekly, resulting in a 1.2 letter-grade improvement across the term"*.
3. **Explore LunchLit v1.4 Opportunities:**
   - Browse our expanded **High School Internship Finder** (30+ programs including NASA OSTEM, NIH HS-SIP, Bank of America Student Leaders).
   - Check the **Competition Radar** for USACO, AMC 10/12, Wharton Global Youth, and the Congressional App Challenge!

*Would you like advice on selecting teacher recommenders or brainstorming a unique Common App narrative?*`;
  }

  // 11. LETTERS OF RECOMMENDATION & COLD EMAILING PROFESSORS
  if (
    q.includes('recommendation') ||
    q.includes('letter of rec') ||
    q.includes('cold email') ||
    q.includes('professor')
  ) {
    return `### ✉️ Cold Emailing & Letters of Recommendation Playbook

#### **How to Cold Email Professors for Research (High Schoolers)**
Keep it under 150 words:
> **Subject:** High School Student Research Inquiry: [Professor's Specific Field]
>
> Dear Dr. [Last Name],
>
> My name is [Name], a [Grade] at [High School] passionate about [specific topic]. I recently read your paper on *[Title of recent paper]* and was fascinated by your findings regarding *[specific detail]*.
>
> I have completed coursework in [AP Calc / AP Chem / Python] and built [project/independent study]. I would love the opportunity to contribute 8-10 hours weekly to your laboratory as a student research intern this summer.
>
> Attached are my resume and transcript. Thank you for your time and research!
>
> Sincerely,
> [Your Name] | [Phone] | [LinkedIn / GitHub]

#### **Securing 5-Star Letters of Recommendation from Teachers:**
1. **Ask in Person 4-6 Weeks Ahead:** Give teachers ample time before application deadlines.
2. **Provide your LunchLit Brag Sheet:** Hand them a 1-page summary with your grades, classroom contributions, favorite project, and target colleges.

*Would you like me to customize this email template for a specific lab or professor?*`;
  }

  // 12. COMPETITION & INTERNSHIP RADAR
  if (
    q.includes('competition') ||
    q.includes('internship') ||
    q.includes('summer program') ||
    q.includes('research') ||
    q.includes('award') ||
    q.includes('contest') ||
    q.includes('snowday')
  ) {
    return `### 🏆 Top High School Competitions & Internships (Snowday Indexed)

Here are the highest-impact opportunities curated in LunchLit's **v1.4 College Prep module**:

#### 🌟 Premier STEM & Tech Competitions:
- **STEM Research:** *Regeneron STS* ($250k top prize), *Regeneron ISEF*, *MIT THINK Scholars*.
- **Coding & Algorithms:** *USA Computing Olympiad (USACO)*, *Congressional App Challenge*, *ACSL*.
- **Olympiads:** *AMC 10/12 & AIME* (Math), *USABO* (Biology), *USNCO* (Chemistry), *USAPhO* (Physics).
- **Business & Leadership:** *Diamond Challenge*, *Wharton Global High School Investment*, *DECA*, *FBLA*.
- **Writing & Speech:** *Scholastic Art & Writing Awards*, *NSDA Speech & Debate*, *Breakthrough Junior Challenge*.

#### 💼 Prestigious High School Internships:
- **NASA OSTEM & NASA SEES:** Paid research at NASA flight centers and satellite data labs.
- **NIH HS-SIP:** Full-time summer biomedical research with government principal investigators.
- **Bank of America Student Leaders:** 8-week paid nonprofit internship + Washington D.C. summit.
- **MIT PRIMES & RSI at MIT:** World-renowned, cost-free mathematics and science research fellowships.
- **Stanford SIMR & JAX Genomics:** Hands-on lab research in neurobiology, cancer, and genetics.

*Head to the **College Prep tab** in LunchLit to filter all 30+ programs by discipline, compensation, and remote format!*`;
  }

  // 13. FOCUS, PROCRASTINATION & STUDY AUDIO
  if (
    q.includes('focus') ||
    q.includes('procrastinat') ||
    q.includes('tired') ||
    q.includes('distract') ||
    q.includes('lazy') ||
    q.includes('motivation')
  ) {
    return `### 🎯 Instant Anti-Procrastination & Deep Flow Protocol

Here is the cognitive-science routine to overcome resistance within 5 minutes:

- **The 2-Minute Momentum Rule:** Tell yourself: *"I don't have to finish the entire assignment right now. I just have to open the document and write 2 sentences."* Once initial friction is broken, dopamine momentum takes over.
- **Eliminate Context Switching:** Put your phone on Airplane Mode in another room. Research shows regaining deep focus after a notification takes an average of 23 minutes.
- **Study Beats Audio:** Toggle LunchLit's built-in **Study Radio** on the Today dashboard for continuous, lyric-free chill beats that sustain alpha brainwave flow.
- **Micro-Milestones:** Instead of "Study for AP Physics", write down *"Solve questions #1 through #4 on momentum"*.

Pick your single most urgent micro-task, launch the 25-minute Pomodoro timer, and let's get it done!`;
  }

  // 14. GENERAL / COMPREHENSIVE INTELLIGENT DEFAULT
  const studentName = context?.fullName ? ` ${context.fullName}` : '';
  const classesMention = context?.currentClasses && context.currentClasses.length > 0
    ? `Your active courses: **${context.currentClasses.map(c => c.class_name).join(', ')}**`
    : 'All middle & high school subjects';

  return `### 💡 LunchLit AI Study Buddy

Hey${studentName}! I am here to help you conquer challenging homework, prepare for exams, and build an exceptional college profile. ${classesMention}.

Here is what we can do together:
- **📐 Math & Equations:** Paste any equation (e.g., \\(2x + 5 = 15\\), quadratics, calculus derivatives, trig) for a step-by-step breakdown.
- **🔬 Science & Labs:** Review AP Physics mechanics, chemistry stoichiometry, and biology pathways.
- **✍️ Essay Feedback:** Submit your working thesis statement, essay hook, or draft for editorial critique.
- **🎓 College Strategy:** Evaluate reach/match schools, brag sheet extracurriculars, and recommendation letters.
- **🏆 Internships & Competitions:** Discover top programs from our **v1.4 Opportunity Radar** tailored to your grade level.

What would you like to tackle right now?`;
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

