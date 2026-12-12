export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  date: string;
  description: string;
  stack: string[];
  metrics: string[];
  githubUrl: string;
  previewType: 'churn' | 'aqi' | 'frontend';
}

export interface CaseStudyItem {
  index: string;
  domain: string;
  topic: string;
  title: string;
  description: string;
  stats: { value: number; suffix: string; decimals: number; label: string }[];
  tech: string[];
  howIDidIt: string[];
  pipeline: string[];
}

export interface JourneyMilestone {
  year: string;
  displayYear: string;
  category: string;
  title: string;
  description: string;
}

/*
 * COPY ALTERNATES (de-slopped, human tone, exact facts):
 *
 * Hero valueProp:
 *   Alt A: "I train ML models in Python and build the React interfaces that serve them."
 *   Alt B: "Python ML pipelines on the backend, TypeScript and React up front."
 *   -> Chosen: Alt A (direct, human, concrete)
 *
 * Hero bio:
 *   Alt A: "B.Sc IT student in Nagpur (9.33 CGPA) and Frontend Intern at Nextreact System INC. I work across Scikit-learn, FastAPI, the Claude API, and React."
 *   Alt B: "Building ML pipelines with Scikit-learn and FastAPI alongside React.js and TypeScript interfaces — currently interning at Nextreact System INC."
 *   -> Chosen: Alt A (removes "Aspiring" and "end-to-end" filler; states exact facts)
 *
 * Projects heading:
 *   Alt A: "Things I build after hours." (kept — matches owner's real side-project story)
 *   Alt B: "Code written outside class."
 *
 * Case Study heading:
 *   Alt A: "Three systems I built and shipped."
 *   Alt B: "Three problems, from raw data to UI."
 *   -> Chosen: Alt B (specific, drops "end to end" repetition)
 *
 * Journey heading:
 *   Alt A: "From fundamentals to production AI."
 *   Alt B: "From C++ basics to shipping models."
 *   -> Chosen: Alt B (grounded in Nitya's real 2024->2026 story)
 *
 * Contact heading:
 *   Alt A: "Let's talk." (kept)
 *   Alt B: "Say hello."
 */

export const STICKY_NOTES = [
  {
    id: 'note-1',
    color: '#F3D66B',
    text: 'ChurnSense: 0.8530 ROC-AUC on Telco',
    x: 1255,
    y: 868,
    rotate: -4,
  },
  {
    id: 'note-2',
    color: '#F28C28',
    text: 'AQI FastAPI: 17.08 MAE (Test B)',
    x: 1355,
    y: 882,
    rotate: 3,
  },
  {
    id: 'note-3',
    color: '#F3D66B',
    text: 'B.Sc IT · 9.33 CGPA · Nagpur',
    x: 2048,
    y: 382,
    rotate: -2,
  },
];

export const OWNER = {
  name: 'Nitya Patel',
  firstName: 'Nitya',
  role: 'AI/ML & Frontend Engineer',
  headlineLine1: "Hi, I'm",
  headlineLine2: 'Nitya',
  headlineLine3: 'Patel.',
  valueProp: 'I train ML models in Python and build the React interfaces that serve them.',
  bio: 'B.Sc IT student in Nagpur (9.33 CGPA) and Frontend Intern at Nextreact System INC. I work across Scikit-learn, FastAPI, the Claude API, and React.',
  city: 'Nagpur, India',
  timezone: 'Asia/Kolkata',
  statusText: 'Open to work',
  email: 'patelnitya351@gmail.com',
  phone: '+91 9699848060',
  linkedin: 'https://www.linkedin.com/in/nitya-patel-364363319',
  github: 'https://github.com/NPatel-ui',
  heroTech: ['Python', 'Scikit-learn', 'FastAPI', 'Claude API', 'MCP', 'React.js', 'TypeScript'],
  education: {
    degree: 'B.Sc (Information Technology)',
    institution: 'GH Raisoni College of Arts, Commerce and Science, Nagpur',
    expected: 'Expected 2027',
    cgpa: '9.33 (up to Semester 4)',
  },
  experience: {
    role: 'Frontend Developer Intern',
    company: 'Nextreact System INC',
    period: 'Aug 2026 – Present',
    bullets: ['Developing front-end web interfaces using React.js, TypeScript, HTML, CSS, and JavaScript.'],
  },
  certifications: [
    'Python for Data Science — IBM',
    'Building with the Claude API — Anthropic',
    'Advanced Model Context Protocol (MCP) Topics — Anthropic',
    'Qualcomm AI Upskilling Certificate: Technical Foundations — Qualcomm',
  ],
};

export const MONITOR_CODE_LINES = [
  'const engineer = {',
  `  name: "${OWNER.name}",`,
  `  role: "${OWNER.role}",`,
  `  location: "${OWNER.city}",`,
  '  stack: ["Python", "Scikit-learn", "FastAPI", "Claude API", "MCP", "React", "TS"],',
  '  shipped: [',
  '    "ChurnSense AI (0.8530 ROC-AUC)",',
  '    "AQI Forecaster (17.08 MAE · FastAPI)",',
  '    "Nextreact System INC (Frontend Intern)"',
  '  ],',
  `  cgpa: "9.33 / 10 (B.Sc IT '27)",`,
  '  status: "Open to work · Ready for production AI"',
  '};',
];

export const SKILLS_BOOK_PAGES: { left: SkillGroup[]; right: SkillGroup[] } = {
  left: [
    {
      category: 'Machine Learning & AI',
      items: [
        'Machine Learning Algorithms',
        'Scikit-learn & MLPClassifier',
        'Deep Learning & Neural Networks',
        'Natural Language Processing (NLP)',
        'Feature Engineering & Evaluation',
      ],
    },
    {
      category: 'LLM & Generative AI',
      items: ['Claude API (Anthropic Certified)', 'Model Context Protocol (MCP)'],
    },
    {
      category: 'Data Analysis & Viz',
      items: ['NumPy', 'Pandas', 'Matplotlib', 'Data Preprocessing'],
    },
  ],
  right: [
    {
      category: 'Frontend Development',
      items: ['React.js', 'TypeScript', 'JavaScript (ES2022+)', 'HTML5 & CSS3'],
    },
    {
      category: 'Backend, APIs & DBs',
      items: ['FastAPI', 'Node.js', 'REST APIs', 'PostgreSQL', 'Supabase'],
    },
    {
      category: 'Languages & Foundations',
      items: ['Python', 'C++', 'Data Structures & OOP', 'Git & GitHub'],
    },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'churnsense-ai',
    title: 'ChurnSense AI: Customer Churn Prediction',
    date: 'Jan 2026',
    description:
      'Neural network churn predictor trained on IBM Telco Customer Churn data using MLPClassifier with hyperparameter tuning.',
    stack: ['Python', 'Pandas', 'NumPy', 'Scikit-learn'],
    metrics: ['79.38% Accuracy', '0.8530 ROC-AUC'],
    githubUrl: 'https://github.com/NPatel-ui',
    previewType: 'churn',
  },
  {
    id: 'aqi-forecaster',
    title: 'AQI Forecaster with Personal Health Advisor',
    date: '2026',
    description:
      'Air quality forecasting backend trained on 2015–2020 Indian city data, served via FastAPI.',
    stack: ['Python', 'Scikit-learn', 'Random Forest', 'FastAPI'],
    metrics: ['17.08 MAE (Test B)', '17 Engineered Features'],
    githubUrl: 'https://github.com/NPatel-ui',
    previewType: 'aqi',
  },
  {
    id: 'nextreact-ui',
    title: 'Nextreact System INC — Frontend Interfaces',
    date: 'Aug 2026 – Present',
    description:
      'Production front-end web interfaces engineered during internship using React.js, TypeScript, HTML, CSS, and JavaScript.',
    stack: ['React.js', 'TypeScript', 'JavaScript', 'HTML/CSS'],
    metrics: ['Frontend Intern', 'Production UI'],
    githubUrl: 'https://github.com/NPatel-ui',
    previewType: 'frontend',
  },
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    index: '01',
    domain: 'ML SYSTEMS',
    topic: 'CHURN PREDICTION',
    title: 'ChurnSense AI: Customer Churn Prediction',
    description:
      'Built a neural network churn prediction pipeline on the IBM Telco Customer Churn dataset using Scikit-learn’s MLPClassifier, systematic preprocessing, and hyperparameter tuning.',
    stats: [
      { value: 0.853, suffix: '', decimals: 4, label: 'ROC-AUC Score' },
      { value: 79.38, suffix: '%', decimals: 2, label: 'Test Accuracy' },
    ],
    tech: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'MLPClassifier'],
    howIDidIt: [
      'Cleaned and encoded categorical & numerical Telco customer features in Pandas/NumPy.',
      'Ran structured feature engineering experiments to isolate high-signal churn indicators.',
      'Tuned MLPClassifier hidden-layer sizes, activation, and regularization to hit 0.8530 ROC-AUC.',
    ],
    pipeline: ['Telco CSV', 'Preprocess', 'Feature Eng.', 'MLPClassifier', '0.8530 AUC'],
  },
  {
    index: '02',
    domain: 'FORECASTING',
    topic: 'AIR QUALITY API',
    title: 'AQI Forecaster with Personal Health Advisor',
    description:
      'Trained a Random Forest regression pipeline on historical Indian air-quality data (2015–2020), beating persistence baselines on both held-out cities and later dates, exposed via FastAPI.',
    stats: [
      { value: 17.08, suffix: '', decimals: 2, label: 'Test B MAE (Later Dates)' },
      { value: 22.34, suffix: '', decimals: 2, label: 'Test A MAE (Held-out Cities)' },
    ],
    tech: ['Python', 'Random Forest', 'Scikit-learn', 'FastAPI'],
    howIDidIt: [
      'Engineered 17 temporal and pollutant features from 2015–2020 Indian air-quality records.',
      'Evaluated rigorously against a persistence baseline on both spatial (Test A) and temporal (Test B) splits.',
      'Served real-time predictions through a FastAPI endpoint validated against historical records.',
    ],
    pipeline: ['2015–20 Data', '17 Features', 'Random Forest', 'FastAPI', 'Health Advice'],
  },
  {
    index: '03',
    domain: 'FRONTEND',
    topic: 'PRODUCTION UI',
    title: 'Web Interfaces at Nextreact System INC',
    description:
      'Developing responsive, type-safe front-end web interfaces as a Frontend Developer Intern using React.js, TypeScript, HTML, CSS, and JavaScript.',
    stats: [
      { value: 9.33, suffix: '', decimals: 2, label: 'B.Sc IT CGPA' },
      { value: 4, suffix: '', decimals: 0, label: 'AI & Data Certifications' },
    ],
    tech: ['React.js', 'TypeScript', 'JavaScript', 'HTML', 'CSS'],
    howIDidIt: [
      'Translating interface specifications into modular React.js and TypeScript components.',
      'Maintaining clean semantic HTML/CSS structure and predictable state flows.',
      'Collaborating via Git & GitHub workflows in an active engineering team.',
    ],
    pipeline: ['UI Spec', 'TypeScript', 'React.js', 'CSS Layout', 'Production'],
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    year: '2024',
    displayYear: '2024',
    category: 'FOUNDATION',
    title: 'B.Sc Information Technology',
    description: 'Started B.Sc IT at GH Raisoni College, Nagpur — building CS fundamentals in C++, OOP, and Data Structures (9.33 CGPA).',
  },
  {
    year: '2025',
    displayYear: '2025',
    category: 'CERTIFICATIONS',
    title: 'AI, Claude API & MCP',
    description: 'Earned certifications from IBM (Python for Data Science), Anthropic (Claude API & Advanced MCP), and Qualcomm AI Upskilling.',
  },
  {
    year: '2026a',
    displayYear: '2026',
    category: 'ML PROJECT · JAN',
    title: 'ChurnSense AI',
    description: 'Shipped neural network churn prediction on IBM Telco data with 79.38% test accuracy and 0.8530 ROC-AUC.',
  },
  {
    year: '2026b',
    displayYear: '2026',
    category: 'EXPERIENCE · AUG',
    title: 'AQI Forecaster & Nextreact',
    description: 'Built a FastAPI Random Forest AQI forecaster (17.08 MAE) and joined Nextreact System INC as Frontend Developer Intern.',
  },
  {
    year: '2027',
    displayYear: "'26–'27",
    category: 'NEXT CHAPTER',
    title: 'Production AI Products',
    description: 'Combining ML engineering, Claude/MCP workflows, and React/TypeScript to ship real-world AI products.',
  },
];
