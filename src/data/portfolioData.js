// TODO(chad): fill in the empty fields below. Anything left empty is hidden on
// the site instead of being guessed, so nothing here is invented.
export const profile = {
  fullName: 'Chad Bojelador',
  // Draft status line (audit F6). chad picks the final wording.
  statusLine: 'BSIT – Business Analytics, BatStateU · Open to full-stack and AI engineering roles',
  // Draft bio from chad's own facts (audit F5).
  bio: [
    'I’m Chad Bojelador, a BS Information Technology student majoring in Business Analytics at Batangas State University, The National Engineering University – Alangilan Campus.',
    'I build full-stack web apps and AI-powered tools, and my analytics training shapes how I build them: I start from the business problem, the data behind it, and the decision a user needs to make. I was project leader for GInsights, IThink’s AI-informed financial guidance concept for small businesses.',
    'I’m looking for a role as a full-stack developer or AI engineer.',
  ],
  // TODO(chad): résumé to come. Put the PDF in public/ (e.g. public/resume/chad-bojelador-resume.pdf)
  // and set its path here (audit F2). The nav, hero and contact résumé links appear once this is set.
  resumeUrl: '',
};

// What full-stack and AI employers scan for, limited to tools this repo shows
// Chad using: the React front end, and the FastAPI + Gemini + Supabase (pgvector)
// retrieval-augmented portfolio assistant in api/ (audit F3).
export const skillGroups = [
  { label: 'AI & LLMs', items: ['LLM apps (Gemini API)', 'RAG & embeddings', 'Vector search (pgvector)', 'Prompt design'] },
  { label: 'Front end', items: ['React', 'JavaScript', 'HTML & CSS', 'Vite'] },
  { label: 'Back end & data', items: ['Python', 'FastAPI', 'REST & streaming APIs', 'PostgreSQL (Supabase)', 'SQL'] },
  { label: 'Analytics & tools', items: ['Business analytics', 'Git & GitHub', 'Vercel'] },
];

export const technologies = skillGroups.flatMap((group) => group.items);

export const projects = [
  {
    number: '01',
    title: 'PasyenTrack',
    summary: 'A medical record management system that centralizes patient records with secure access and fast lookup.',
    details: 'PasyenTrack is a desktop medical record management system built with C++, Qt, and MySQL. It combines authentication, record management, and search with a binary-search-tree index for faster patient lookup.',
    stack: ['C++', 'Qt', 'MySQL'],
    image: '',
    github: '',
    liveDemo: '',
    caseStudy: '',
  },
  {
    number: '02',
    title: 'Project two',
    summary: 'A future home for an experiment, learning milestone, or thoughtful engineering case study.',
    stack: ['Python', 'ML', 'Product'],
    image: '',
    github: '',
    liveDemo: '',
    caseStudy: '',
  },  {
    number: '03',
    title: 'Project placeholder three',
    summary: 'A new AI engineering project will be featured here soon.',
    stack: [],
    image: '',
    github: '',
    liveDemo: '',
    caseStudy: '',
    placeholder: true,
  },  {
    number: '04',
    title: 'Project placeholder four',
    summary: 'Another project story is being prepared for this space.',
    stack: [],
    image: '',
    github: '',
    liveDemo: '',
    caseStudy: '',
    placeholder: true,
  },
];

export const experienceItems = [
  {
    type: 'Next up',
    title: 'Hackathons & collaborative builds',
    description: 'Projects, learnings, and memorable team moments will be documented here.',
    images: [
      {
        src: '/early-chapters/globe.jpg',
        alt: 'Globe visual representing a broad perspective on technology and collaboration.',
        label: 'A wider view',
      },
      {
        src: '/early-chapters/hackfest.jpg',
        alt: 'Hackfest event visual.',
        label: 'Hackfest moments',
      },
    ],
  },
  {
    type: 'In progress',
    title: 'Certifications & focused learning',
    description: 'Verified credentials and completed learning milestones will be added as they are earned.',
    images: [
      {
        src: '/early-chapters/learning-focus.jpg',
        alt: 'Editorial 3D illustration of a tablet, notebook, pencil, and blue glass sphere on a study desk.',
        label: 'Focused curiosity',
      },
      {
        src: '/early-chapters/learning-milestone.jpg',
        alt: 'Editorial 3D illustration of ascending translucent blue glass steps beside an open notebook.',
        label: 'Milestone in view',
      },
    ],
  },
];

export const contactLinks = [
  { label: 'GitHub', href: 'https://github.com/ChadBojelador' },
  { label: 'Email', href: 'mailto:chadbojelador9@gmail.com' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/chad-bojelador/' },
];

export const earlyChapterCarouselItems = [
  {
    image: '/early-chapters/globe.jpg',
    alt: 'Globe visual representing a broad perspective on technology and collaboration.',
  },
  {
    image: '/early-chapters/hackfest.jpg',
    alt: 'Hackfest event visual.',
  },
];

// Roadmap editor: add a new item here and set its `order` value to place it.
// Change `direction` below to switch between newest-first and oldest-first.
export const earlyChapterRoadmapSettings = {
  direction: 'ascending',
};

export const earlyChapterTimeline = [
  {
    eyebrow: '01 · team formation',
    title: 'The start of IThink',
    id: 'ithink-start',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    order: 1,
    description: 'IThink began by bringing together people with complementary skills and perspectives, creating a team ready to turn shared ideas into meaningful projects.',
    image: '/early-chapters/formingithink.jpg',
    alt: 'IThink team forming together.',
  },
  {
    eyebrow: '02 · build together',
    title: 'Hackfest',
    id: 'hackfest',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    order: 2,
    description: 'IThink brought its mix of strengths to Hackfest, moving from early ideas to a focused build through collaboration, feedback, and fast-paced problem solving.',
    image: '/early-chapters/hackfest.jpg',
    alt: 'Hackfest event visual.',
  },
  {
    eyebrow: '03 · competition',
    title: 'Project Alitaptap at Technofusion 2026',
    id: 'project-alitaptap',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    highlight: { rank: 3, event: 'Technofusion 2026', result: 'Competed with Project Alitaptap' },
    order: 3,
    description: 'At Technofusion 2026, IThink returned to competition with Project Alitaptap—another opportunity to shape a shared idea into a focused team project.',
    image: '/early-chapters/techno.jpg',
    alt: 'Project Alitaptap at Technofusion 2026.',
  },
  {
    eyebrow: '04 · community',
    title: 'GDG Campus Loyola Hackfest coaching',
    id: 'industry-connections',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    highlight: { rank: 4, event: 'GDG Campus Loyola Hackfest', result: 'Coached by Accenture professionals' },
    order: 4,
    description: 'Through the GDG Campus Loyola Hackfest coaching program, I connected with Accenture professionals and gained practical perspectives from people working in the industry.',
    image: '/early-chapters/gdg.jpg',
    alt: 'GDG Campus Loyola Hackfest coaching program.',
  },
  {
    eyebrow: '05 · recognition',
    title: 'Globe Launchpad Student Grants Pitch 2026',
    id: 'globe-launchpad',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    highlight: { rank: 1, event: 'Globe Launchpad Student Grants Pitch 2026', result: '2nd place' },
    order: 5,
    description: 'At the Globe Launchpad Student Grants Pitch 2026, the team secured second place—a meaningful milestone that affirmed both the pitch and the potential of the idea.',
    image: '/early-chapters/globe.jpg',
    alt: 'Globe Launchpad Student Grants Pitch 2026.',
  },
  {
    eyebrow: '06 · product thinking',
    title: 'GInsights for ImaGnation 2026',
    id: 'ginsights-imagination',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    highlight: { rank: 2, event: 'GCash ImaGnation 2026', result: 'Led GInsights as project leader' },
    order: 6,
    description: 'IThink developed GInsights for ImaGnation 2026, with Chad as project leader. The build strengthened how we approach product thinking, teamwork, and iteration.',
    image: '/projects/ginsight/ginsight 1.png',
    alt: 'GInsights project screen for ImaGnation 2026.',
  },
];
