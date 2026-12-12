// TODO(chad): fill in the empty fields below. Anything left empty is hidden on
// the site instead of being guessed, so nothing here is invented.
export const profile = {
  fullName: 'Chad Bojelador',
  // Draft status line (audit F6). chad picks the final wording.
  statusLine: 'Open to full-stack and AI engineering roles',
  // The home-page hero: `role` under the name, then `heroLine` in grey.
  role: 'AI Engineer',
  heroLine: 'I also do freelance work, building web apps and AI tools.',
  // Draft bio from chad's own facts (audit F5).
  bio: [
    'I build full-stack web apps and AI tools, starting from the business problem, the data behind it and the decision a user needs to make.',
  ],
  // TODO(chad): résumé to come. Put the PDF in public/ (e.g. public/resume/chad-bojelador-resume.pdf)
  // and set its path here (audit F2). The nav, hero and contact résumé links appear once this is set.
  resumeUrl: '',
};

// What full-stack and AI employers scan for, limited to skills Chad has confirmed
// (audit F3). Keep knowledge/skills.json in step with this list.
export const skillGroups = [
  { label: 'AI & LLMs', items: ['Loop engineering', 'AI orchestration', 'RAG & embeddings'] },
  { label: 'Front end', items: ['ReactJS', 'NextJS'] },
  { label: 'Back end & data', items: ['Python', 'FastAPI', 'REST & streaming APIs', 'PostgreSQL (Supabase)', 'SQL'] },
  { label: 'Analytics & tools', items: ['Business analytics', 'R', 'Git & GitHub', 'Vercel'] },
];

export const technologies = skillGroups.flatMap((group) => group.items);

// Freelance services on the home page. `cta` adds a button: it opens `ctaHref` when set,
// otherwise an email to Chad with `ctaSubject` as the subject. `tools` (optional) shows a
// grey list at the bottom.
export const services = [
  {
    title: 'Websites for businesses',
    description: 'I build websites for coffee shops, restaurants and organizations. I also build MIS (management information systems).',
    cta: 'Message me for the packages',
    ctaHref: 'https://www.facebook.com/chad.bojelador/',
  },
  {
    title: 'Graphic design',
    description: 'Shirts, posters, pubmats and other graphics for organizations, events and small businesses, designed around your brand and prepared for print or social media.',
    cta: 'See my designs',
    // A `#` link opens that detail page (see detailPageHashes in App.jsx).
    ctaHref: '#designs',
  },
];

// The Designs page (#designs). Each category gets its own section, in this order.
export const designCategories = [
  { id: 'shirts', title: 'Shirts', description: 'Shirt designs for organizations, events and teams.' },
  { id: 'posters', title: 'Posters', description: 'Event posters and announcements, made for print and screens.' },
  { id: 'pubmats', title: 'Pubmats', description: 'Publication materials for social media pages and announcements.' },
];

// TODO(chad): add your designs. Put the images in public/designs/ and list each one here:
//   { title: 'Org shirt 2026', category: 'shirts', image: '/designs/org-shirt.webp', alt: 'What the design shows' },
// `category` is an id from designCategories. A category with no designs shows a placeholder.
export const designs = [];

// Secondary project cards. GInsights is the featured story (see App.jsx).
export const projects = [
  {
    id: 'mesa-ai',
    // Featured projects rotate in the home-page showcase after GInsights.
    featured: true,
    title: 'MESA-AI',
    // One sentence for the home-page slide; summary and solution show on Product stories.
    tagline: 'Restaurant platform with QR ordering, a live kitchen display and owner analytics that Gemini explains.',
    summary: 'Menu, Electronic Ordering, Service, and Analytics: a restaurant platform where customers order from a table QR, cashiers scan to confirm payment, the kitchen works from a live display, and owners see the numbers.',
    solution: 'The backend computes every KPI (gross profit, peak hours, forecasts and menu engineering), and Gemini only explains those verified results, with a deterministic fallback when the model is unavailable.',
    stack: ['React', 'Node.js', 'Express', 'Supabase', 'PostgreSQL', 'Gemini API'],
    role: 'Full Stack & AI Engineer (team of 3)',
    image: '/projects/mesa/mesa-owner-dashboard.webp',
    imageAlt: 'MESA-AI owner dashboard with gross sales, profit and margin KPIs, a sales trend chart and peak hours.',
    github: 'https://github.com/ChadBojelador/mesa-ai',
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
  { label: 'Facebook', href: 'https://www.facebook.com/chad.bojelador/' },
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
    highlight: { rank: 5, event: 'GDG Glitch Hunt', result: 'The start of IThink', showOnHome: true },
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    order: 1,
    description: 'IThink began by bringing together people with complementary skills and perspectives, creating a team ready to turn shared ideas into meaningful projects.',
    image: '/early-chapters/formingithink.jpg',
    alt: 'Eight students on stage at GDG Glitch Hunt, in front of a screen announcing team IThink in 3rd place.',
  },
  {
    eyebrow: '02 · build together',
    title: 'Hackfest',
    id: 'hackfest',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    order: 2,
    description: 'IThink brought its mix of strengths to Hackfest, moving from early ideas to a focused build through collaboration, feedback, and fast-paced problem solving.',
    image: '/early-chapters/hackfest.jpg',
    alt: 'Chad giving a thumbs-up on stage in front of the HackFest 2026: AXIS screen.',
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
    alt: 'Four students in matching blue shirts presenting Project Alitaptap, with the Alitaptap title on the screen behind them.',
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
    alt: 'A smiling group selfie around an outdoor table during the GDG Campus Loyola Hackfest coaching program.',
  },
  {
    eyebrow: '05 · recognition',
    title: 'Globe Launchpad Student Grants Pitch 2026',
    id: 'globe-launchpad',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    highlight: { rank: 1, event: 'Globe Launchpad Student Grants Pitch 2026', result: '2nd place', showOnHome: true },
    order: 5,
    description: 'At the Globe Launchpad Student Grants Pitch 2026, the team secured second place—a meaningful milestone that affirmed both the pitch and the potential of the idea.',
    image: '/early-chapters/globe.jpg',
    alt: 'Chad taking a selfie in front of the Globe Launchpad Student Grants Pitch Day screen.',
  },
  {
    eyebrow: '06 · product thinking',
    title: 'GInsights for ImaGnation 2026',
    id: 'ginsights-imagination',
    date: '', // TODO(chad): month and year, e.g. 'Mar 2026' (audit F19)
    highlight: { rank: 2, event: 'GCash ImaGnation 2026', result: 'Led GInsights as project leader' },
    order: 6,
    description: 'IThink developed GInsights for ImaGnation 2026, with Chad as project leader. The build strengthened how we approach product thinking, teamwork, and iteration.',
    image: '/projects/ginsight/ginsight-1.webp',
    alt: 'GInsights project screen for ImaGnation 2026.',
  },
];
