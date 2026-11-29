import { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Briefcase, 
  Search, 
  ExternalLink, 
  MapPin, 
  DollarSign, 
  Bookmark, 
  BookmarkCheck, 
  Calendar, 
  Building2, 
  GraduationCap, 
  Sparkles,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';

export interface Internship {
  id: string;
  title: string;
  organization: string;
  category: 'stem' | 'tech' | 'medicine' | 'business' | 'government' | 'arts';
  locationType: 'remote' | 'in-person' | 'hybrid';
  location: string;
  compensation: 'Paid' | 'Stipend' | 'Unpaid / Experience' | 'Tuition-Free';
  gradeLevel: string; // e.g., '10th - 12th', '16+ years old'
  deadline: string;
  description: string;
  url: string;
  tags: string[];
}

export const HIGH_SCHOOL_INTERNSHIPS: Internship[] = [
  {
    id: 'nasa-ostem',
    title: 'NASA OSTEM High School Internships',
    organization: 'National Aeronautics and Space Administration (NASA)',
    category: 'stem',
    locationType: 'hybrid',
    location: 'NASA Centers nationwide (Ames, Glenn, Goddard, JPL, Langley) & Virtual',
    compensation: 'Paid',
    gradeLevel: '16+ years old (Sophomores - Seniors)',
    deadline: 'Spring, Summer, Fall cycles (Summer deadline: March)',
    description: 'Work alongside NASA scientists and engineers on real space exploration missions, robotics, software development, astrophysics, and Earth science data analysis.',
    url: 'https://intern.nasa.gov/',
    tags: ['Space', 'Aerospace', 'Coding', 'Engineering', 'Government'],
  },
  {
    id: 'nih-hs-sip',
    title: 'NIH High School Summer Internship Program (HS-SIP)',
    organization: 'National Institutes of Health (NIH)',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Bethesda, MD and regional NIH biomedical facilities',
    compensation: 'Paid',
    gradeLevel: 'Juniors & Seniors (17+ by summer)',
    deadline: 'February 1 annually',
    description: 'Premier biomedical research internship. Spend 8 weeks working in world-class research laboratories alongside senior NIH principal investigators studying oncology, neuroscience, genetics, and public health.',
    url: 'https://www.training.nih.gov/research-training/hs/hs-sip/',
    tags: ['Biomedical', 'Pre-Med', 'Genetics', 'Neuroscience', 'Lab Research'],
  },
  {
    id: 'boa-student-leaders',
    title: 'Bank of America Student Leaders Program',
    organization: 'Bank of America Charitable Foundation',
    category: 'business',
    locationType: 'in-person',
    location: 'Local market nonprofit + Washington, D.C.',
    compensation: 'Paid',
    gradeLevel: 'Current Juniors and Seniors',
    deadline: 'Mid-January annually',
    description: '8-week paid summer internship with a leading local community nonprofit organization, culminating in an all-expenses-paid national Student Leadership Summit in Washington, D.C.',
    url: 'https://about.bankofamerica.com/en/making-an-impact/student-leaders',
    tags: ['Leadership', 'Nonprofit', 'Business', 'Civic Action', 'D.C. Summit'],
  },
  {
    id: 'microsoft-discovery',
    title: 'Microsoft High School Discovery Program',
    organization: 'Microsoft',
    category: 'tech',
    locationType: 'hybrid',
    location: 'Redmond, WA and select tech hubs',
    compensation: 'Paid',
    gradeLevel: 'Graduating High School Seniors',
    deadline: 'March - April annually',
    description: '4-week paid software engineering internship. Work on programming fundamentals, receive mentorship from Microsoft senior engineers, and develop real-world software prototypes.',
    url: 'https://careers.microsoft.com/students/us/en/ushighschoolprogram',
    tags: ['Software Engineering', 'Big Tech', 'Coding', 'Mentorship'],
  },
  {
    id: 'us-senate-pages',
    title: 'United States Senate Page Program',
    organization: 'United States Senate',
    category: 'government',
    locationType: 'in-person',
    location: 'Washington, D.C.',
    compensation: 'Paid',
    gradeLevel: 'High School Juniors (16 or 17 years old)',
    deadline: 'Varies by sponsoring Senator (Fall/Spring/Summer)',
    description: 'Serve on the Senate floor delivering legislative correspondence, bills, and amendments while attending the official Senate Page School. One of the most prestigious civic leadership programs in the nation.',
    url: 'https://www.senate.gov/reference/reference_index_subjects/Pages_vrd.htm',
    tags: ['Politics', 'Law', 'Government', 'Public Policy', 'Capitol Hill'],
  },
  {
    id: 'gwc-summer-immersion',
    title: 'Girls Who Code Summer Immersion Program',
    organization: 'Girls Who Code',
    category: 'tech',
    locationType: 'remote',
    location: '100% Online / Virtual',
    compensation: 'Stipend',
    gradeLevel: '9th - 11th grade female and non-binary students',
    deadline: 'February - March annually',
    description: 'Free 2-week virtual program covering web development, game design, UX, and AI ethics sponsored by leading companies like Amazon, MetLife, and Bank of America, with need-based student grants up to $300.',
    url: 'https://girlswhocode.com/programs/summer-immersion-program',
    tags: ['Coding', 'Web Dev', 'Game Design', 'Diversity in Tech', 'Virtual'],
  },
  {
    id: 'simons-summer-research',
    title: 'Simons Summer Research Fellowship',
    organization: 'Stony Brook University',
    category: 'stem',
    locationType: 'in-person',
    location: 'Stony Brook, NY',
    compensation: 'Stipend',
    gradeLevel: 'Current High School Juniors',
    deadline: 'February annually',
    description: 'Fellows join research teams in chemistry, physics, computer science, or engineering, learn state-of-the-art laboratory techniques, and write a formal research abstract.',
    url: 'https://www.stonybrook.edu/simons/',
    tags: ['Physics', 'Chemistry', 'Biochem', 'Lab Research', 'Fellowship'],
  },
  {
    id: 'hutton-fisheries',
    title: 'Hutton Junior Fisheries Biology Program',
    organization: 'American Fisheries Society',
    category: 'stem',
    locationType: 'in-person',
    location: 'All 50 US States, Puerto Rico, Canada, Mexico',
    compensation: 'Paid',
    gradeLevel: 'Rising High School Juniors & Seniors',
    deadline: 'Mid-January annually',
    description: '8-week hands-on paid summer internship ($3,000 stipend) paired 1-on-1 with professional fisheries and aquatic biologists conducting field sampling, conservation, and ecosystem restoration.',
    url: 'https://hutton.fisheries.org/',
    tags: ['Ecology', 'Marine Science', 'Conservation', 'Fieldwork', '$3k Stipend'],
  },
  {
    id: 'met-museum-interns',
    title: 'The Met High School Internship Program',
    organization: 'The Metropolitan Museum of Art',
    category: 'arts',
    locationType: 'in-person',
    location: 'New York City, NY',
    compensation: 'Paid',
    gradeLevel: 'Sophomores and Juniors in NY/NJ/CT',
    deadline: 'March annually',
    description: 'Paid career development internship exploring museum curation, art conservation, marketing, education, and digital media while working closely with Met curators.',
    url: 'https://www.metmuseum.org/about-the-met/internships/high-school',
    tags: ['Fine Arts', 'Museum Curation', 'Art History', 'Digital Media'],
  },
  {
    id: 'afrl-scholars',
    title: 'Air Force Research Laboratory (AFRL) Scholars',
    organization: 'U.S. Air Force',
    category: 'stem',
    locationType: 'in-person',
    location: 'Kirtland AFB (NM), Eglin AFB (FL), Wright-Patterson (OH), Rome (NY)',
    compensation: 'Paid',
    gradeLevel: '16+ years old',
    deadline: 'Mid-January annually',
    description: 'Competitive paid internships working with defense scientists and engineers on cutting-edge optics, lasers, aerospace vehicles, cybersecurity, and materials science.',
    url: 'https://afrlscholars.usra.edu/',
    tags: ['Defense', 'Aerospace', 'Cybersecurity', 'Lasers', 'Physics'],
  },
  {
    id: 'sandia-hs-interns',
    title: 'Sandia National Laboratories High School Internships',
    organization: 'Sandia National Laboratories / Dept. of Energy',
    category: 'stem',
    locationType: 'hybrid',
    location: 'Albuquerque, NM & Livermore, CA',
    compensation: 'Paid',
    gradeLevel: 'High school students 16+ with 3.0+ GPA',
    deadline: 'Rolling (Spring applications for summer)',
    description: 'Year-round and summer paid technical internships in supercomputing, cybersecurity, advanced manufacturing, and national security research.',
    url: 'https://www.sandia.gov/careers/career-possibilities/students-and-interns/',
    tags: ['Supercomputing', 'DOE', 'Cyber', 'National Security'],
  },
  {
    id: 'monell-science-apprenticeship',
    title: 'Monell Science Apprenticeship Program (MSAP)',
    organization: 'Monell Chemical Senses Center',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Philadelphia, PA',
    compensation: 'Paid',
    gradeLevel: 'High School & Undergraduates (16+)',
    deadline: 'Mid-January annually',
    description: '7-week intensive paid apprenticeship conducting scientific research on chemical senses (taste and smell) with applications in human nutrition, medicine, and olfactory science.',
    url: 'https://monell.org/science-apprenticeship-program/',
    tags: ['Sensory Science', 'Biochemistry', 'Philadelphia', 'Lab Research'],
  },
  {
    id: 'kaiser-launch',
    title: 'Kaiser Permanente LAUNCH Summer Internship',
    organization: 'Kaiser Permanente',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Northern California & Kaiser hospital networks',
    compensation: 'Paid',
    gradeLevel: 'High school students 16-19 years old',
    deadline: 'December - January annually',
    description: 'Paid summer internship program designed to build pathways for underrepresented youth in healthcare careers, nursing, clinical operations, and health administration.',
    url: 'https://www.kaiserpermanencelaunch.org/',
    tags: ['Healthcare', 'Clinical', 'Nursing', 'Health Admin', 'Diversity'],
  },
  {
    id: 'fred-hutch-summer',
    title: 'Fred Hutch High School Summer Internship (SHIP)',
    organization: 'Fred Hutchinson Cancer Center',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Seattle, WA',
    compensation: 'Paid',
    gradeLevel: 'High School Rising Seniors',
    deadline: 'March annually',
    description: '8-week paid full-time biomedical research internship exploring cancer biology, immunology, and epidemiology alongside cancer research scientists.',
    url: 'https://www.fredhutch.org/en/education-training/high-school-students/ship.html',
    tags: ['Oncology', 'Immunology', 'Biomedical', 'Seattle', 'Cancer Research'],
  },
  {
    id: 'intern-group-virtual',
    title: 'The Intern Group High School Virtual Internships',
    organization: 'The Intern Group Global Network',
    category: 'business',
    locationType: 'remote',
    location: '100% Online / Remote',
    compensation: 'Tuition-Free',
    gradeLevel: 'Ages 15-18 worldwide',
    deadline: 'Rolling admission every month',
    description: 'Remote internship placements with companies and international organizations in marketing, business entrepreneurship, software development, graphic design, and green tech.',
    url: 'https://www.theinterngroup.com/virtual-internships/',
    tags: ['Global', 'Remote', 'Marketing', 'Business', 'Flex Hours'],
  },
  {
    id: 'mit-primes',
    title: 'MIT PRIMES & PRIMES-USA Research Program',
    organization: 'Massachusetts Institute of Technology (MIT)',
    category: 'stem',
    locationType: 'hybrid',
    location: 'Cambridge, MA & Virtual nationwide',
    compensation: 'Tuition-Free',
    gradeLevel: 'High school sophomores and juniors',
    deadline: 'Late November annually',
    description: 'Year-long elite research program where gifted high school students work on unsolved advanced research problems in mathematics, computer science, and computational biology alongside MIT researchers.',
    url: 'https://math.mit.edu/research/highschool/primes/',
    tags: ['MIT', 'Mathematics', 'Computer Science', 'Algorithms', 'Research Paper', 'Prestigious'],
  },
  {
    id: 'rsi-mit',
    title: 'Research Science Institute (RSI)',
    organization: 'Center for Excellence in Education (CEE) & MIT',
    category: 'stem',
    locationType: 'in-person',
    location: 'MIT Campus, Cambridge, MA',
    compensation: 'Tuition-Free',
    gradeLevel: 'High School Rising Seniors (11th grade)',
    deadline: 'Mid-January annually',
    description: 'Universally recognized as the most prestigious summer STEM research program in the world. 100 students selected globally spend 6 weeks conducting independent research with top scientists and presenting formal theses.',
    url: 'https://www.cee.org/programs/research-science-institute',
    tags: ['CEE', 'MIT', 'Nobel Mentors', 'Cost-Free', 'Tier 1', 'STEM Research'],
  },
  {
    id: 'stanford-simr',
    title: 'Stanford Medicine Summer Research Program (SIMR)',
    organization: 'Stanford University School of Medicine',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Stanford, CA',
    compensation: 'Stipend',
    gradeLevel: 'Current High School Juniors & Seniors (16+)',
    deadline: 'Late February annually',
    description: '8-week intensive medical research internship. Students conduct hands-on laboratory research with Stanford faculty in immunology, stem cell biology, cancer biology, neuroscience, and bioengineering ($500 - $2,500 stipend).',
    url: 'https://simr.stanford.edu/',
    tags: ['Stanford', 'Pre-Med', 'Immunology', 'Neuroscience', 'Bioengineering', 'Stipend'],
  },
  {
    id: 'seap-navy',
    title: 'Science and Engineering Apprenticeship Program (SEAP)',
    organization: 'Office of Naval Research (DoN / DoD)',
    category: 'stem',
    locationType: 'in-person',
    location: '30+ Department of the Navy laboratories across the US',
    compensation: 'Paid',
    gradeLevel: 'High school students 16+ (rising sophomores - seniors)',
    deadline: 'November 1 annually',
    description: 'Competitive 8-week paid summer research apprenticeship ($4,000 stipend for new students, $4,500 for returning) working directly with defense scientists and naval engineers on robotics, optics, autonomous systems, and cyber research.',
    url: 'https://www.navalsteminterns.us/seap/',
    tags: ['Defense', 'Navy', '$4,000 Stipend', 'Robotics', 'Autonomous Systems', 'Engineering'],
  },
  {
    id: 'jax-summer-student',
    title: 'The Jackson Laboratory Summer Student Program',
    organization: 'The Jackson Laboratory (JAX)',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Bar Harbor, ME & Farmington, CT',
    compensation: 'Paid',
    gradeLevel: 'High school seniors (18+ at start of program)',
    deadline: 'Late January - Early February annually',
    description: 'Premier 10-week paid summer genetics research fellowship ($6,500 stipend + room and board). Conduct independent biomedical discoveries in cancer genetics, mammalian genomics, and computational biology.',
    url: 'https://www.jax.org/education-and-learning/high-school-students-and-undergraduates/learn-earn-and-explore',
    tags: ['Genomics', 'Genetics', 'Cancer Research', '$6,500 Stipend', 'Housing Included'],
  },
  {
    id: 'fermilab-target',
    title: 'Fermilab TARGET Science & Engineering Internship',
    organization: 'Fermi National Accelerator Laboratory (DOE)',
    category: 'stem',
    locationType: 'hybrid',
    location: 'Batavia, IL (Chicago area)',
    compensation: 'Paid',
    gradeLevel: 'High school sophomores and juniors in Illinois',
    deadline: 'February annually',
    description: '6-week paid summer internship program in high-energy particle physics, accelerator design, computing, and mechanical engineering at the nation’s premier particle physics laboratory.',
    url: 'https://internships.fnal.gov/target/',
    tags: ['Physics', 'Particle Physics', 'Particle Accelerators', 'Engineering', 'Paid Hourly'],
  },
  {
    id: 'msk-hopp-interns',
    title: 'Memorial Sloan Kettering (MSK) HOPP Summer Program',
    organization: 'Memorial Sloan Kettering Cancer Center',
    category: 'medicine',
    locationType: 'in-person',
    location: 'New York City, NY',
    compensation: 'Paid',
    gradeLevel: 'High school students who have completed 9th grade (14+)',
    deadline: 'Early February annually',
    description: '8-week paid summer oncology internship ($1,200 stipend). High school students conduct laboratory-based cancer research projects under the direct mentorship of MSK investigators and clinicians.',
    url: 'https://www.mskcc.org/education-training/high-school/hopp-summer-student',
    tags: ['Oncology', 'Cancer Biology', 'Clinical', 'NYC', 'Pre-Med', 'Stipend'],
  },
  {
    id: 'nasa-sees-internship',
    title: 'NASA SEES (STEM Enhancement in Earth Science)',
    organization: 'University of Texas at Austin CSR & NASA',
    category: 'stem',
    locationType: 'hybrid',
    location: 'Virtual learning + Austin, TX',
    compensation: 'Tuition-Free',
    gradeLevel: 'High school sophomores and juniors',
    deadline: 'Late February annually',
    description: 'Competitive, tuition-free summer internship analyzing real satellite earth imagery, climate datasets, Mars planetary geology, astronomy, and astronaut safety protocols alongside NASA subject matter experts.',
    url: 'https://www.csr.utexas.edu/sees-internship/',
    tags: ['NASA', 'Earth Science', 'Satellite Data', 'Astronomy', 'Remote', 'Space'],
  },
  {
    id: 'brookhaven-hsrp',
    title: 'Brookhaven High School Research Program (HSRP)',
    organization: 'Brookhaven National Laboratory (DOE)',
    category: 'stem',
    locationType: 'hybrid',
    location: 'Upton, NY',
    compensation: 'Paid',
    gradeLevel: 'High school juniors and seniors (16+)',
    deadline: 'Early February annually',
    description: '6-week summer research collaboration working with Brookhaven scientists on synchrotron light sources, nanomaterials, quantum computing, and nuclear physics experiments.',
    url: 'https://www.bnl.gov/education/programs/program.php?q=110',
    tags: ['Quantum', 'Nanotech', 'Nuclear Physics', 'DOE', 'Stipend', 'Lab Research'],
  },
  {
    id: 'psjp-journalism',
    title: 'Princeton Summer Journalism Program (PSJP)',
    organization: 'Princeton University',
    category: 'arts',
    locationType: 'hybrid',
    location: 'Virtual sessions + 10-day Princeton, NJ residency',
    compensation: 'Tuition-Free',
    gradeLevel: 'High school juniors from low-income backgrounds',
    deadline: 'Mid-February annually',
    description: 'All-expenses-paid intensive journalism institute. Students learn investigative reporting from New York Times, Washington Post, and CNN journalists and publish the annual Princeton Summer Journal newspaper.',
    url: 'https://psjp.princeton.edu/',
    tags: ['Journalism', 'Princeton', 'Investigative Writing', 'All Expenses Paid', 'Media'],
  },
  {
    id: 'max-planck-florida',
    title: 'Max Planck Neuroscience High School Internship',
    organization: 'Max Planck Florida Institute for Neuroscience',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Jupiter, FL',
    compensation: 'Paid',
    gradeLevel: 'High school juniors and seniors (16+)',
    deadline: 'Early March annually',
    description: '6-week paid summer neuroscience internship ($13.50+/hour). Students participate in brain imaging, molecular biology, electrophysiology, and neural circuit analysis alongside world-renowned neuroscientists.',
    url: 'https://mpfi.org/education/high-school-programs/internship/',
    tags: ['Neuroscience', 'Brain Imaging', 'Molecular Biology', 'Paid Hourly', 'Florida'],
  },
  {
    id: 'city-of-hope-academy',
    title: 'Eugene and Ruth Roberts Summer Student Academy',
    organization: 'City of Hope Comprehensive Cancer Center',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Duarte, CA (Los Angeles area)',
    compensation: 'Paid',
    gradeLevel: 'High school students 16+ by program start',
    deadline: 'Mid-March annually',
    description: '10-week paid summer biomedical research internship ($4,000 stipend). Students conduct original research in immunology, molecular genetics, diabetes, and cancer metabolism under mentor scientists.',
    url: 'https://www.cityofhope.org/education/summer-student-academy',
    tags: ['Biomedical', 'Cancer', 'Diabetes', 'Immunology', '$4,000 Stipend', 'California'],
  },
  {
    id: 'federal-reserve-hs',
    title: 'Federal Reserve Bank High School Internship Program',
    organization: 'Federal Reserve System',
    category: 'business',
    locationType: 'hybrid',
    location: 'Federal Reserve Districts (NY, SF, Chicago, Cleveland, St. Louis)',
    compensation: 'Paid',
    gradeLevel: 'High school juniors and seniors',
    deadline: 'March - April annually',
    description: 'Paid summer internship program inside the US central banking system. Interns analyze economic data, assist financial supervisors, learn macroeconomic policy, and work with professional economists.',
    url: 'https://www.federalreserve.gov/careers.htm',
    tags: ['Economics', 'Finance', 'Federal Reserve', 'Banking', 'Data Analytics', 'Paid'],
  },
  {
    id: 'jhu-apl-aspire',
    title: 'Johns Hopkins Applied Physics Lab ASPIRE Internship',
    organization: 'Johns Hopkins University Applied Physics Laboratory (APL)',
    category: 'stem',
    locationType: 'hybrid',
    location: 'Laurel, MD & Virtual options',
    compensation: 'Tuition-Free',
    gradeLevel: 'High school juniors and seniors (15+)',
    deadline: 'Mid-February annually',
    description: 'Holistic STEM internship pairing high schoolers with JHU engineers working on defense, planetary exploration, artificial intelligence, and aerospace engineering problems.',
    url: 'https://www.jhuapl.edu/careers/internships/aspire',
    tags: ['Johns Hopkins', 'Artificial Intelligence', 'Cyber', 'Aerospace', 'Engineering'],
  },
  {
    id: 'library-of-congress-hs',
    title: 'Library of Congress High School Summer Internship',
    organization: 'Library of Congress',
    category: 'arts',
    locationType: 'in-person',
    location: 'Washington, D.C.',
    compensation: 'Paid',
    gradeLevel: 'High school students 16+ (Sophomores - Seniors)',
    deadline: 'Late February annually',
    description: 'Paid internship exploring the world’s largest library collections, primary source curation, public programming, digital humanities, and legislative archives on Capitol Hill.',
    url: 'https://www.loc.gov/careers/internships-and-fellowships/',
    tags: ['History', 'Archives', 'Digital Humanities', 'Washington D.C.', 'Civics', 'Paid'],
  },
  {
    id: 'ladder-internships-startup',
    title: 'Ladder Virtual High School Startup Internships',
    organization: 'Ladder Internships & Alumni Network',
    category: 'tech',
    locationType: 'remote',
    location: '100% Online / Remote',
    compensation: 'Tuition-Free',
    gradeLevel: 'High school students worldwide (Grades 9 - 12)',
    deadline: 'Cohorts: Winter, Spring, Summer, Fall',
    description: 'Selective remote internship program pairing high schoolers with fast-growing venture-backed startups and non-profits in software engineering, AI, biotech, finance, and marketing, mentored by Stanford and Google alumni.',
    url: 'https://www.ladderinternships.com/',
    tags: ['Remote', 'Startups', 'Venture Capital', 'AI', 'Coding', 'Marketing', 'Flexible'],
  },
  {
    id: 'smysp-stanford',
    title: 'Stanford Medical Youth Science Program (SMYSP)',
    organization: 'Stanford Medicine Office of Diversity in Medical Education',
    category: 'medicine',
    locationType: 'in-person',
    location: 'Stanford Campus, CA',
    compensation: 'Tuition-Free',
    gradeLevel: 'Current high school sophomores and juniors in Northern/Central CA',
    deadline: 'Mid-March annually',
    description: '5-week tuition-free residential pre-medical summer program. Students shadow physicians in hospital clinics, perform human anatomy dissections, and develop public health research initiatives.',
    url: 'https://med.stanford.edu/smysp.html',
    tags: ['Stanford', 'Pre-Med', 'Clinical Shadowing', 'Anatomy', 'Hospital', 'Tuition-Free'],
  },
];

export function InternshipFinder() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [payFilter, setPayFilter] = useState<string>('all');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('lunchlit_saved_internships');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggleSave = (id: string, title: string) => {
    let next: string[];
    if (savedIds.includes(id)) {
      next = savedIds.filter((item) => item !== id);
      toast.info('Removed from saved internships');
    } else {
      next = [...savedIds, id];
      toast.success(`Saved "${title}" to your college prep list!`);
    }
    setSavedIds(next);
    localStorage.setItem('lunchlit_saved_internships', JSON.stringify(next));
  };

  const filteredInternships = useMemo(() => {
    return HIGH_SCHOOL_INTERNSHIPS.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      // Location type filter
      if (locationFilter !== 'all' && item.locationType !== locationFilter) return false;
      // Compensation filter
      if (payFilter === 'paid' && item.compensation !== 'Paid' && item.compensation !== 'Stipend') return false;

      // Text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchOrg = item.organization.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchTags = item.tags.some((t) => t.toLowerCase().includes(q));
        const matchLoc = item.location.toLowerCase().includes(q);
        const matchGrade = item.gradeLevel.toLowerCase().includes(q);
        const matchComp = item.compensation.toLowerCase().includes(q);
        const matchCat = item.category.toLowerCase().includes(q);
        if (!matchTitle && !matchOrg && !matchDesc && !matchTags && !matchLoc && !matchGrade && !matchComp && !matchCat) return false;
      }

      return true;
    });
  }, [searchQuery, selectedCategory, locationFilter, payFilter]);

  const categories = [
    { id: 'all', label: 'All Fields' },
    { id: 'stem', label: '🔬 STEM' },
    { id: 'tech', label: '💻 Tech & Code' },
    { id: 'medicine', label: '🩺 Healthcare / Pre-Med' },
    { id: 'business', label: '💼 Business & Leadership' },
    { id: 'government', label: '🏛️ Government & Law' },
    { id: 'arts', label: '🎨 Arts & Media' },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Explainer Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-500/10 via-primary/10 to-indigo-500/10 border border-primary/20 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary/20 text-primary">
              <Briefcase className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-display font-bold text-foreground">
              High School Internship Finder
            </h2>
            <Badge variant="secondary" className="text-[11px] font-semibold bg-primary/15 text-primary border-primary/30">
              v1.4 Snowday Radar
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Explore 30+ verified, highly prestigious paid research, government, tech, and healthcare internships curated from top student opportunity networks (inspired by Snowday).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-card/80 px-3 py-1.5 rounded-xl border border-border">
          <BookmarkCheck className="w-4 h-4 text-primary" />
          <span>{savedIds.length} Saved</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by role, company, or field (e.g. AI, NASA, pre-med, remote, paid, neuroscience, MIT)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 text-sm bg-card"
          />
        </div>

        {/* Categories Carousel/Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={selectedCategory === c.id ? 'default' : 'outline'}
              className="text-xs font-medium rounded-full h-8 px-3 shrink-0"
              onClick={() => setSelectedCategory(c.id)}
            >
              {c.label}
            </Button>
          ))}
        </div>

        {/* Secondary Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1 font-semibold text-foreground">
            <Filter className="w-3.5 h-3.5" /> Filters:
          </span>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="h-7 px-2.5 rounded-lg border border-border bg-card text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">Any Format</option>
            <option value="remote">🌐 Remote / Online</option>
            <option value="in-person">🏢 In-Person</option>
            <option value="hybrid">⚡ Hybrid</option>
          </select>

          <select
            value={payFilter}
            onChange={(e) => setPayFilter(e.target.value)}
            className="h-7 px-2.5 rounded-lg border border-border bg-card text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Compensation</option>
            <option value="paid">💵 Paid / Stipend Only</option>
          </select>

          {(searchQuery || selectedCategory !== 'all' || locationFilter !== 'all' || payFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setLocationFilter('all');
                setPayFilter('all');
              }}
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              Reset filters
            </Button>
          )}
        </div>
      </div>

      {/* Internships Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredInternships.map((internship) => {
          const isSaved = savedIds.includes(internship.id);

          return (
            <Card
              key={internship.id}
              className={`card-elevated transition-all flex flex-col justify-between hover:border-primary/50 ${
                isSaved ? 'border-primary/40 bg-primary/[0.02]' : ''
              }`}
            >
              <CardContent className="p-5 space-y-3.5 flex flex-col justify-between h-full">
                <div className="space-y-2.5">
                  {/* Top Bar: Org + Save button */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="line-clamp-1">{internship.organization}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-primary shrink-0"
                      onClick={() => toggleSave(internship.id, internship.title)}
                      title={isSaved ? 'Remove from saved' : 'Save internship'}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-primary fill-primary/20" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {/* Title */}
                  <h3 className="font-display font-bold text-base text-foreground leading-snug">
                    {internship.title}
                  </h3>

                  {/* Badges / Metrics */}
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    <Badge variant="secondary" className="gap-1 font-medium bg-secondary text-foreground">
                      <DollarSign className="w-3 h-3 text-emerald-500" />
                      {internship.compensation}
                    </Badge>
                    <Badge variant="secondary" className="gap-1 font-medium bg-secondary text-foreground">
                      <MapPin className="w-3 h-3 text-blue-500" />
                      {internship.locationType === 'remote' ? '100% Remote' : internship.locationType === 'hybrid' ? 'Hybrid' : 'In-Person'}
                    </Badge>
                    <Badge variant="outline" className="gap-1 font-normal text-muted-foreground">
                      <GraduationCap className="w-3 h-3" />
                      {internship.gradeLevel}
                    </Badge>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {internship.description}
                  </p>
                </div>

                {/* Footer info: Deadline + Action button */}
                <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1 line-clamp-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{internship.deadline}</span>
                  </div>

                  <Button asChild size="sm" variant="default" className="gap-1.5 text-xs h-8 px-3 rounded-lg shadow-sm">
                    <a href={internship.url} target="_blank" rel="noopener noreferrer">
                      Apply / Details
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredInternships.length === 0 && (
        <div className="text-center py-12 bg-card rounded-2xl border border-dashed border-border p-6 space-y-3">
          <Briefcase className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
          <h3 className="text-base font-semibold text-foreground">No internships match your current filters</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Try adjusting your search terms or clicking "Reset filters" above to explore all opportunities.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setLocationFilter('all');
              setPayFilter('all');
            }}
          >
            Clear all filters
          </Button>
        </div>
      )}
    </div>
  );
}

