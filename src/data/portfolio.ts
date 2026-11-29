export interface ProjectMetric {
  value: string;
  label: string;
  icon?: 'workflow' | 'spark';
}

export interface ProjectItem {
  slug: string;
  title: string;
  shortTitle: string;
  stack: string;
  ctaLabel: string;
  url: string;
  image: string;
  animatedImage: string;
  alt: string;
  summary: string[];
  details: string[];
  metrics: ProjectMetric[];
}

export interface SkillGroupItem {
  index: number;
  category: string;
  shortLabel: string;
  subtitle: string;
  appliedIn: string;
  items: string[];
}

export interface CredentialItem {
  name: string;
  caption: string;
  logo: string;
  widthPct: number;
}

export interface HighlightSlide {
  quote: string;
  author: string;
  role: string;
  badgeType: 'gemini' | 'trophy' | 'pipeline';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const PROFILE = {
  name: 'Arpit Jain',
  firstName: 'Arpit',
  brandWordmark: 'ARPIT JAIN',
  role: 'Aspiring ML / AI Engineer | BCA in Artificial Intelligence & Data Science',
  location: 'Jaipur, Rajasthan, India',
  shortLocation: 'Jaipur, India',
  phone: '+91 63503 07216',
  phoneHref: 'tel:+916350307216',
  email: 'arpitjain1402@gmail.com',
  emailHref: 'mailto:arpitjain1402@gmail.com',
  linkedin: 'https://www.linkedin.com/in/arpit-jain-87850637a',
  github: 'https://github.com/ArpitJain-coder',
  livePortfolio: 'https://a-jportfolio-psi.vercel.app',
  university: 'JECRC University, Jaipur',
  degree: 'BCA, Artificial Intelligence & Data Science',
  graduation: 'Expected 2028',
  coursework: [
    'Machine Learning',
    'Artificial Intelligence',
    'Data Structures & Algorithms',
    'DBMS',
    'Operating Systems',
  ],
  heroHeadlineTop: 'End-to-end machine learning.',
  heroHeadlineBottom: 'Built cleanly and deployed live.',
  heroIntro:
    'BCA student in AI & Data Science at JECRC University building end-to-end ML systems in Python—from EDA and feature engineering to 87% churn models, NLP summarizers, and live Vercel apps.',
  statementText:
    'Turning raw datasets and predictive models into products people can actually use.',
  closingStatement:
    'Let’s build intelligent systems that move from notebooks to production.',
  aboutBio:
    'BCA AI & Data Science student at JECRC University, Jaipur. I build end-to-end ML pipelines in Python—from EDA and tuning to live Vercel web deployments.',
  footerNote:
    'Thank you for exploring my work. Seeking an ML, AI, or Data Science internship to apply these skills to real-world datasets and products.',
};

export const CREDENTIALS: CredentialItem[] = [
  {
    name: 'Google Gemini',
    caption: 'Campus Ambassador, Google',
    logo: '/credentials/google-gemini.svg',
    widthPct: 82,
  },
  {
    name: 'JECRC University',
    caption: 'BCA AI & Data Science (2028)',
    logo: '/credentials/jecrc-university.svg',
    widthPct: 78,
  },
  {
    name: 'Anthropic',
    caption: 'Claude Code in Action',
    logo: '/credentials/anthropic.svg',
    widthPct: 74,
  },
  {
    name: 'Deloitte Australia',
    caption: 'Data Analytics Job Simulation',
    logo: '/credentials/deloitte.svg',
    widthPct: 74,
  },
  {
    name: 'Tata',
    caption: 'GenAI Powered Data Analytics',
    logo: '/credentials/tata.svg',
    widthPct: 68,
  },
  {
    name: 'Smart India Hackathon',
    caption: 'SIH Prelims & Healthcare Top 10',
    logo: '/credentials/sih-hackathon.svg',
    widthPct: 84,
  },
];

export const HIGHLIGHTS: HighlightSlide[] = [
  {
    quote:
      '“As Google Gemini Campus Ambassador at JECRC University, I represent Gemini on campus, show peers how to apply AI tools in study and engineering projects, and run hands-on community sessions.”',
    author: 'Google Gemini Campus Ambassador',
    role: 'JECRC University · Present',
    badgeType: 'gemini',
  },
  {
    quote:
      '“Recognized as Second Runner-up in the Smart India Hackathon (SIH) Prelims Round and Top 10 Finalist at the National Healthcare Hackathon for shipping practical ML-powered prototypes under deadline.”',
    author: 'Hackathon Finalist & Runner-up',
    role: 'SIH Prelims · National Healthcare Hackathon',
    badgeType: 'trophy',
  },
  {
    quote:
      '“Focused on complete ML execution in Python—from data cleaning, EDA, and hyperparameter tuning (reaching 87% accuracy on ChurnAI) to REST APIs and live deployments on Vercel.”',
    author: 'End-to-End ML Engineering',
    role: 'Seeking ML / AI / Data Science Internship',
    badgeType: 'pipeline',
  },
];

export const SKILL_GROUPS: SkillGroupItem[] = [
  {
    index: 0,
    category: 'Languages',
    shortLabel: 'Languages',
    subtitle: 'Core languages for ML workflows, systems code, and relational queries.',
    appliedIn: 'ChurnAI · PashuSetu · Medical NLP · Movie Engine',
    items: ['Python', 'SQL', 'C'],
  },
  {
    index: 1,
    category: 'Libraries',
    shortLabel: 'Libraries',
    subtitle: 'Tabular data wrangling, numerical compute, ensembles, and visualization.',
    appliedIn: 'Feature Engineering · Evaluation · Cosine Vectors',
    items: ['pandas', 'NumPy', 'scikit-learn', 'XGBoost', 'Matplotlib', 'Seaborn'],
  },
  {
    index: 2,
    category: 'Machine Learning',
    shortLabel: 'ML & AI',
    subtitle: 'End-to-end modeling from cleaning & EDA to NLP and geospatial pipelines.',
    appliedIn: '87% Churn Model · Outbreak Mapping · Clinical Summaries',
    items: [
      'Supervised Learning',
      'Classification',
      'Predictive Modeling',
      'Feature Engineering',
      'Model Evaluation',
      'Hyperparameter Tuning',
      'EDA',
      'Data Cleaning',
      'Data Visualization',
      'Ensemble Methods (Random Forest, XGBoost)',
      'Recommendation Systems (Content-Based, Cosine Similarity)',
      'NLP (Text Summarization)',
      'Geospatial Analysis',
      'Model Deployment',
    ],
  },
  {
    index: 3,
    category: 'Tools & Deployment',
    shortLabel: 'Tools & Deploy',
    subtitle: 'Experiment notebooks, REST APIs, version control, and live web shipping.',
    appliedIn: 'Vercel Deployments · GitHub · Streamlit',
    items: ['Git', 'GitHub', 'Jupyter', 'VS Code', 'Streamlit', 'REST APIs', 'Vercel'],
  },
  {
    index: 4,
    category: 'Core CS',
    shortLabel: 'Core CS',
    subtitle: 'Foundations in algorithmic problem solving, object modeling, and storage.',
    appliedIn: 'BCA AI & DS · JECRC University',
    items: ['Data Structures & Algorithms', 'OOP', 'DBMS'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'telecom-customer-churn-prediction',
    title: 'Telecom Customer Churn Prediction',
    shortTitle: 'ChurnAI',
    stack: 'Python, scikit-learn, XGBoost, Random Forest',
    ctaLabel: 'Live site',
    url: 'https://churnai-c7dt.vercel.app',
    image: '/projects/churn/churn-main.webp',
    animatedImage: '/projects/churn/churn-animated.webp',
    alt: 'Telecom Customer Churn Prediction model interface on laptop',
    summary: [
      'Built a complete classification pipeline to flag telecom customers likely to leave, covering data cleaning, exploratory data analysis, feature engineering, and hyperparameter tuning.',
      'Trained and evaluated XGBoost and Random Forest ensemble models that reached 87% accuracy, and deployed the interactive prediction model live on Vercel.',
    ],
    details: [
      'Data cleaning, missing-value handling, and EDA across customer tenure and billing signals',
      'Feature engineering and hyperparameter tuning across XGBoost and Random Forest classifiers',
      '87% validation accuracy with production web interface deployed on Vercel',
    ],
    metrics: [
      { value: '87%', label: 'Classification accuracy' },
      { value: 'XGBoost + RF', label: 'Tuned ensemble pipeline' },
      { value: 'Vercel', label: 'Live production deployment', icon: 'workflow' },
    ],
  },
  {
    slug: 'pashusetu-livestock-early-warning',
    title: 'PashuSetu',
    shortTitle: 'PashuSetu: Livestock Early Warning System',
    stack: 'Kotlin, Python, ML, REST APIs, SQL',
    ctaLabel: 'View code',
    url: 'https://github.com/ArpitJain-coder/pashuraksha',
    image: '/projects/pashusetu/pashusetu-main.webp',
    animatedImage: '/projects/pashusetu/pashusetu-animated.webp',
    alt: 'PashuSetu livestock early warning geospatial dashboard',
    summary: [
      'Designed a livestock-health platform for farmers, vets, and district officers with early disease detection, vet assistance, alerts, and prevention workflows.',
      'Added geospatial mapping of reported cases powered by Kotlin, Python ML, REST APIs, and SQL so clusters and outbreak-prone areas can be monitored by location.',
    ],
    details: [
      'Multi-role architecture supporting farmers, veterinarians, and district livestock officers',
      'Geospatial mapping of reported symptoms to monitor clusters and outbreak-prone zones',
      'Integrated Kotlin client with Python ML scoring, REST APIs, and SQL persistence',
    ],
    metrics: [
      { value: 'Geospatial', label: 'Outbreak cluster monitoring' },
      { value: '3 Roles', label: 'Farmers, vets & district officers' },
      { value: 'REST + ML', label: 'Kotlin, Python & SQL stack', icon: 'workflow' },
    ],
  },
  {
    slug: 'medical-report-simplification',
    title: 'Medical Report Simplification',
    shortTitle: 'Medical Report Simplification',
    stack: 'Python, NumPy',
    ctaLabel: 'Live site',
    url: 'https://medical-report-simplification.vercel.app',
    image: '/projects/medical/medical-main.webp',
    animatedImage: '/projects/medical/medical-animated.webp',
    alt: 'Medical Report Simplification clinical-to-plain-language interface',
    summary: [
      'Built a web app that takes dense medical report text and produces plain-language summaries tailored for readers without a clinical background.',
      'Applied abstractive NLP text summarization in Python and NumPy to rewrite complex medical terminology cleanly, deployed live on Vercel.',
    ],
    details: [
      'Ingests raw diagnostic and clinical report text for non-clinical readers',
      'Abstractive text summarization pipeline rewriting dense clinical terminology',
      'Lightweight Python and NumPy backend deployed as a fast web app on Vercel',
    ],
    metrics: [
      { value: 'NLP', label: 'Abstractive text summarization' },
      { value: 'Plain English', label: 'Accessible patient summaries' },
      { value: 'Vercel', label: 'Live web deployment', icon: 'workflow' },
    ],
  },
  {
    slug: 'movie-recommendation-system',
    title: 'Movie Recommendation System',
    shortTitle: 'Movie Recommendation System',
    stack: 'Python, pandas, scikit-learn',
    ctaLabel: 'Live site',
    url: 'https://movie-recommendation-system-alpha-ten.vercel.app',
    image: '/projects/movies/movies-main.webp',
    animatedImage: '/projects/movies/movies-animated.webp',
    alt: 'Content-based Movie Recommendation System cosine similarity UI',
    summary: [
      'Built a content-based movie recommender that combines genre, cast, keywords, and plot overview text to suggest closely aligned films.',
      'Vectorized multi-feature metadata using pandas and scikit-learn and ranked titles by cosine similarity to return top-N matches on Vercel.',
    ],
    details: [
      'Unified metadata preprocessing across genres, cast lists, keywords, and overviews in pandas',
      'Feature vectorization and pairwise cosine similarity ranking via scikit-learn',
      'Interactive top-N recommendation web app deployed on Vercel',
    ],
    metrics: [
      { value: 'Cosine', label: 'Vector similarity ranking' },
      { value: 'Top-N', label: 'Genre, cast, keyword & plot match' },
      { value: 'scikit-learn', label: 'Deployed live on Vercel', icon: 'workflow' },
    ],
  },
];

export const CERTIFICATIONS = [
  {
    title: 'Claude Code in Action',
    issuer: 'Anthropic',
  },
  {
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte Australia',
  },
  {
    title: 'GenAI Powered Data Analytics Job Simulation',
    issuer: 'Tata',
  },
];

export const ACHIEVEMENTS = [
  {
    title: 'Second Runner-up — Smart India Hackathon (SIH), Prelims Round',
    detail: 'Recognized in the preliminary round for rapid ML prototyping and applied problem-solving.',
  },
  {
    title: 'Top 10 Finalist — National Healthcare Hackathon',
    detail: 'Selected among top 10 finalist teams nationwide for building practical healthcare-focused AI workflows.',
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'What roles am I currently seeking?',
    answer:
      'I am seeking an ML, AI, or Data Science internship where I can apply my hands-on Python, predictive modeling, NLP, and web deployment skills to real-world datasets and production products.',
  },
  {
    question: 'What is my academic background and coursework?',
    answer:
      'I am pursuing a BCA in Artificial Intelligence & Data Science at JECRC University, Jaipur (Expected 2028), with core coursework in Machine Learning, Artificial Intelligence, Data Structures & Algorithms, DBMS, and Operating Systems.',
  },
  {
    question: 'What do I do as a Google Gemini Campus Ambassador?',
    answer:
      'At JECRC University, I represent Google Gemini on campus—showing students how to use its AI tools effectively for studying and building projects, and organizing community outreach and hands-on AI activities.',
  },
  {
    question: 'Which ML frameworks, libraries, and languages do I work with?',
    answer:
      'My core languages are Python, SQL, and C. On the ML side, I work daily with pandas, NumPy, scikit-learn, XGBoost, Matplotlib, and Seaborn across classification, ensemble tuning, NLP summarization, cosine-similarity recommenders, and geospatial analysis.',
  },
  {
    question: 'How do I take models from notebooks into live products?',
    answer:
      'Beyond model training and evaluation, I build full end-to-end delivery flows using REST APIs, Streamlit, Git, GitHub, and Vercel—shipping live applications like ChurnAI, Medical Report Simplification, and the Movie Recommendation System.',
  },
  {
    question: 'What hackathons and certifications have I completed?',
    answer:
      'I placed Second Runner-up in the Smart India Hackathon (SIH) Prelims Round and Top 10 Finalist in the National Healthcare Hackathon. I also hold certifications from Anthropic (Claude Code in Action), Deloitte Australia (Data Analytics Job Simulation), and Tata (GenAI Powered Data Analytics Job Simulation).',
  },
  {
    question: 'How can recruiters or teams get in touch?',
    answer:
      'You can reach me directly at arpitjain1402@gmail.com or +91 63503 07216, or connect on LinkedIn and GitHub. I am based in Jaipur, Rajasthan, India and open to internships and collaborative AI/ML engineering teams.',
  },
];
