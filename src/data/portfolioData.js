export const technologies = [
  'Python',
  'JavaScript',
  'React',
  'Node.js',
  'Machine Learning',
  'LLM Applications',
  'APIs',
  'Git & GitHub',
];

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
        alt: 'Chad taking a selfie in front of the Globe Launchpad Student Grants Pitch Day screen.',
        label: 'A wider view',
      },
      {
        src: '/early-chapters/hackfest.jpg',
        alt: 'Chad giving a thumbs-up on stage in front of the HackFest 2026: AXIS screen.',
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
    alt: 'Chad taking a selfie in front of the Globe Launchpad Student Grants Pitch Day screen.',
    caption: 'Globe Launchpad Student Grants Pitch 2026',
  },
  {
    image: '/early-chapters/hackfest.jpg',
    alt: 'Chad giving a thumbs-up on stage in front of the HackFest 2026: AXIS screen.',
    caption: 'Hackfest',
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
    order: 1,
    description: 'IThink began by bringing together people with complementary skills and perspectives, creating a team ready to turn shared ideas into meaningful projects.',
    image: '/early-chapters/formingithink.jpg',
    alt: 'Eight students on stage at GDG Glitch Hunt, in front of a screen announcing team IThink in 3rd place.',
  },
  {
    eyebrow: '02 · build together',
    title: 'Hackfest',
    id: 'hackfest',
    order: 2,
    description: 'IThink brought its mix of strengths to Hackfest, moving from early ideas to a focused build through collaboration, feedback, and fast-paced problem solving.',
    image: '/early-chapters/hackfest.jpg',
    alt: 'Chad giving a thumbs-up on stage in front of the HackFest 2026: AXIS screen.',
  },
  {
    eyebrow: '03 · competition',
    title: 'Project Alitaptap at Technofusion 2026',
    id: 'project-alitaptap',
    order: 3,
    description: 'At Technofusion 2026, IThink returned to competition with Project Alitaptap—another opportunity to shape a shared idea into a focused team project.',
    image: '/early-chapters/techno.jpg',
    alt: 'Four students in matching blue shirts presenting Project Alitaptap, with the Alitaptap title on the screen behind them.',
  },
  {
    eyebrow: '04 · community',
    title: 'Connected with people in the industry!',
    id: 'industry-connections',
    order: 4,
    description: 'Through the GDG Campus Loyola Hackfest coaching program, I connected with Accenture professionals and gained practical perspectives from people working in the industry.',
    image: '/early-chapters/gdg.jpg',
    alt: 'A smiling group selfie around an outdoor table during the GDG Campus Loyola Hackfest coaching program.',
  },
  {
    eyebrow: '05 · recognition',
    title: 'Globe Launchpad Student Grants Pitch 2026',
    id: 'globe-launchpad',
    order: 5,
    description: 'At the Globe Launchpad Student Grants Pitch 2026, the team secured second place—a meaningful milestone that affirmed both the pitch and the potential of the idea.',
    image: '/early-chapters/globe.jpg',
    alt: 'Chad taking a selfie in front of the Globe Launchpad Student Grants Pitch Day screen.',
  },
  {
    eyebrow: '06 · product thinking',
    title: 'GInsights for ImaGnation 2026',
    id: 'ginsights-imagination',
    order: 6,
    description: 'IThink developed GInsights for ImaGnation 2026. Although the project was disqualified, the experience still strengthened how we approach product thinking, teamwork, and iteration.',
    image: '/projects/ginsight/ginsight 1.png',
    alt: 'GInsights project screen for ImaGnation 2026.',
  },
];
