/**
 * ============================================================================
 *  E-CELL WEBSITE: CENTRAL CONTENT FILE
 * ============================================================================
 *  Every piece of text, image path and link on the website comes from this file.
 *  You should not need to touch any component to put in real information.
 *
 *  HOW TO EDIT
 *  1. Change the text in place. Keep the structure (the { } and [ ] brackets,
 *     commas and quotes) exactly as it is.
 *  2. Items with `placeholder: true` show a small "Sample" tag on the site.
 *     Once an item holds real information, delete that line (or set it to
 *     false). To hide ALL tags at once, set siteConfig.showPlaceholderTags
 *     to false.
 *  3. Images: copy files into the /public/images folder and point to them with
 *     a path such as "/images/team/anita.jpg". A value of null shows a clean
 *     placeholder instead.
 *  4. Links: use full addresses ("https://..."). If a registration or
 *     application link is left as "" the button sends visitors to the Contact
 *     section instead, so no button is ever dead.
 *  5. To add an item (event, startup, member, ...) copy one existing item in
 *     the same list, paste it below, and change its values. Give it a new id.
 *
 *  Everything below is SAMPLE CONTENT. Nothing here is real information about
 *  any college, person, company or achievement.
 * ============================================================================
 */

export const siteConfig = {
  showPlaceholderTags: true, // false = hide every "Sample" tag
};

/* ------------------------------------------------------------------ BRAND */
export const brand = {
  shortName: 'E-Cell',
  fullName: 'Entrepreneurship Cell',
  collegeName: 'Your College Name', // PLACEHOLDER
  tagline: 'Where campus ideas become real ventures.', // PLACEHOLDER
  logo: null, // e.g. "/images/logo.png" (square or wide PNG/SVG). null = "E" monogram
  partnerLogo: null, // Associated partner organisation logo shown beside primary logo in header
};

/* ------------------------------------------------------------- NAVIGATION */
// `id` must match the section id used in App.jsx. Change only the labels.
export const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'initiatives', label: 'Initiatives' },
  { id: 'events', label: 'Events' },
  { id: 'team', label: 'Team' },
  { id: 'startups', label: 'Startups' },
  { id: 'sponsors', label: 'Sponsors' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'join', label: 'Join Us' },
  { id: 'contact', label: 'Contact' },
];

/* ------------------------------------------------------------ SOCIAL LINKS */
// platform: linkedin | instagram | x | youtube | facebook | github
// PLACEHOLDER: these point to each platform's home page. Replace with your own pages.
export const socials = [
  { platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
  { platform: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
  { platform: 'x', label: 'X', url: 'https://x.com/' },
  { platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/' },
];

/* ------------------------------------------------------------------- HOME */
export const hero = {
  headline: 'Turn campus ideas into ventures that last.', // PLACEHOLDER
  introduction:
    'The Entrepreneurship Cell is a student-run community that helps classmates test ideas, learn from founders and build their first startups.', // PLACEHOLDER
  primaryCta: { label: 'Explore Events', target: 'events' },
  secondaryCta: { label: 'Join Us', target: 'join' },
};

// `value` counts up when scrolled into view. All numbers are SAMPLE figures.
export const stats = [
  { id: 'members', value: 100, suffix: '+', label: 'Active members', placeholder: true },
  { id: 'events', value: 25, suffix: '+', label: 'Events hosted', placeholder: true },
  { id: 'startups', value: 10, suffix: '', label: 'Student startups supported', placeholder: true },
  { id: 'partners', value: 15, suffix: '+', label: 'Partner organisations', placeholder: true },
];

export const intro = {
  title: 'A launchpad run by students, for students',
  text: 'Use this space for two or three sentences about what the E-Cell does day to day: who it serves, what members get out of it, and why it matters on campus.', // PLACEHOLDER
  points: [
    { icon: 'Lightbulb', title: 'Test ideas early', text: 'Short sentence about how members validate ideas.' },
    { icon: 'Users', title: 'Meet people who build', text: 'Short sentence about mentors, founders and peers.' },
    { icon: 'Rocket', title: 'Launch something real', text: 'Short sentence about support for first ventures.' },
  ],
};

/* ------------------------------------------------------------------ ABOUT */
export const about = {
  foundedYear: '20XX', // PLACEHOLDER: replace with the real establishment year
  story: [
    'Tell the story of how the E-Cell began: who started it, what problem they saw on campus and what the first event looked like.', // PLACEHOLDER
    'Add a second paragraph about how the cell has grown since, such as new programmes, bigger events and the community it has built.', // PLACEHOLDER
  ],
  vision: 'One or two sentences describing the long-term change the E-Cell wants to create on campus and beyond.', // PLACEHOLDER
  mission: 'One or two sentences describing what the E-Cell does, every year, to move towards that vision.', // PLACEHOLDER
  objectives: [
    { icon: 'Lightbulb', title: 'Build an entrepreneurial mindset', text: 'Sample objective. Describe the goal in one sentence.' },
    { icon: 'Network', title: 'Connect students with the ecosystem', text: 'Sample objective. Describe the goal in one sentence.' },
    { icon: 'Rocket', title: 'Support first-time founders', text: 'Sample objective. Describe the goal in one sentence.' },
    { icon: 'GraduationCap', title: 'Learn by doing', text: 'Sample objective. Describe the goal in one sentence.' },
  ],
  college: {
    name: 'Your College Name', // PLACEHOLDER
    description:
      'Describe how the E-Cell fits into the college: which department or office supports it, and how it works with other clubs and cells.', // PLACEHOLDER
    points: [
      'Sample point about institutional support',
      'Sample point about access to labs, spaces or faculty',
      'Sample point about collaboration with other clubs',
    ],
    websiteUrl: 'https://example.com', // PLACEHOLDER: your college website
  },
};

/* ------------------------------------------------------------ INITIATIVES */
// `featured: true` shows the initiative on the Home page (first 3 are used).
// `icon` can be any name from the list in src/components/icons.js.
export const initiatives = [
  {
    id: 'idea-lab',
    name: 'Idea Lab',
    icon: 'Lightbulb',
    featured: true,
    summary: 'A regular space to test early ideas with peers and mentors.',
    description:
      'Longer description of the initiative. Explain how it works, how often it runs and what a participant does from start to finish.',
    purpose: 'Help students turn a rough idea into a clear problem statement and a first prototype.',
    audience: 'Any student with an idea to test',
    highlights: ['Sample highlight one', 'Sample highlight two', 'Sample highlight three'],
    image: null,
    placeholder: true,
  },
  {
    id: 'founder-talks',
    name: 'Founder Talks',
    icon: 'Mic',
    featured: true,
    summary: 'Conversations with people who have built companies.',
    description:
      'Longer description of the initiative. Explain the format of a talk, how speakers are chosen and how students can take part.',
    purpose: 'Give students honest, first-hand stories from founders and operators.',
    audience: 'All students and faculty',
    highlights: ['Sample highlight one', 'Sample highlight two', 'Sample highlight three'],
    image: null,
    placeholder: true,
  },
  {
    id: 'pitch-practice',
    name: 'Pitch Practice',
    icon: 'Target',
    featured: true,
    summary: 'Practice sessions and a final pitch day with feedback.',
    description:
      'Longer description of the initiative. Explain the stages, who gives feedback and what happens after the final pitch.',
    purpose: 'Build the confidence to explain an idea clearly and take questions.',
    audience: 'Teams with a working idea',
    highlights: ['Sample highlight one', 'Sample highlight two', 'Sample highlight three'],
    image: null,
    placeholder: true,
  },
  {
    id: 'mentor-connect',
    name: 'Mentor Connect',
    icon: 'Handshake',
    featured: false,
    summary: 'One-to-one guidance from alumni and industry mentors.',
    description:
      'Longer description of the initiative. Explain how students are matched with mentors and what a typical session covers.',
    purpose: 'Pair students with someone who can review their plan and open doors.',
    audience: 'Student startups and serious applicants',
    highlights: ['Sample highlight one', 'Sample highlight two', 'Sample highlight three'],
    image: null,
    placeholder: true,
  },
];

/* ----------------------------------------------------------------- EVENTS */
// status: "upcoming" or "past". Dates use YYYY-MM-DD. All dates here are SAMPLES.
// registerUrl: paste your Google Form / registration page link. "" sends visitors to Contact.
export const events = [
  {
    id: 'idea-to-mvp',
    status: 'upcoming',
    title: 'Idea to MVP Workshop',
    category: 'Workshop',
    date: '2027-01-24',
    time: '10:00 AM onwards',
    venue: 'Venue name, College campus',
    speakers: [{ name: 'Speaker Name', role: 'Role, organisation' }],
    description: 'A hands-on session on shaping an idea into a first testable product.',
    details: [
      'Use this space for the full event description: what will be covered, who it is for and what participants should bring.',
      'Add a second paragraph for the schedule, prerequisites or prizes if you need one.',
    ],
    poster: null,
    registerUrl: '',
    placeholder: true,
  },
  {
    id: 'fireside-chat',
    status: 'upcoming',
    title: 'Founder Fireside Chat',
    category: 'Guest lecture',
    date: '2027-02-14',
    time: '4:00 PM',
    venue: 'Venue name, College campus',
    speakers: [{ name: 'Guest Name', role: 'Founder, company name' }],
    description: 'An open conversation about the early days of building a company.',
    details: [
      'Use this space for the full event description: the speaker background, the topics and how students can send in questions.',
    ],
    poster: null,
    registerUrl: '',
    placeholder: true,
  },
  {
    id: 'pitch-day',
    status: 'upcoming',
    title: 'Annual Pitch Competition',
    category: 'Competition',
    date: '2027-03-07',
    time: '9:30 AM',
    venue: 'Venue name, College campus',
    speakers: [
      { name: 'Judge Name', role: 'Role, organisation' },
      { name: 'Judge Name', role: 'Role, organisation' },
    ],
    description: 'Student teams pitch to a panel of mentors for feedback and prizes.',
    details: [
      'Use this space for the full event description: eligibility, rounds, judging criteria and prizes.',
    ],
    poster: null,
    registerUrl: '',
    placeholder: true,
  },
  {
    id: 'open-house',
    status: 'past',
    title: 'Orientation and Open House',
    category: 'Orientation',
    date: '2026-09-20',
    time: '11:00 AM',
    venue: 'Venue name, College campus',
    speakers: [{ name: 'Speaker Name', role: 'Role, organisation' }],
    description: 'An introduction to the E-Cell, its programmes and how to take part.',
    details: ['Use this space to summarise what happened at the event and what attendees took away.'],
    poster: null,
    placeholder: true,
  },
  {
    id: 'design-thinking',
    status: 'past',
    title: 'Design Thinking Bootcamp',
    category: 'Workshop',
    date: '2026-10-25',
    time: '10:00 AM',
    venue: 'Venue name, College campus',
    speakers: [{ name: 'Speaker Name', role: 'Role, organisation' }],
    description: 'A full-day workshop on understanding users before building anything.',
    details: ['Use this space to summarise what happened at the event and what attendees took away.'],
    poster: null,
    placeholder: true,
  },
  {
    id: 'alumni-talk',
    status: 'past',
    title: 'Alumni Founder Talk',
    category: 'Guest lecture',
    date: '2026-11-15',
    time: '3:00 PM',
    venue: 'Venue name, College campus',
    speakers: [{ name: 'Alumni Name', role: 'Founder, company name' }],
    description: 'An alumnus shares what the first two years of a startup really look like.',
    details: ['Use this space to summarise what happened at the event and what attendees took away.'],
    poster: null,
    placeholder: true,
  },
];

/* ------------------------------------------------------------------- TEAM */
// SAMPLE people. Replace any `samplePerson(...)` line with a full entry, like:
//   { name: 'Full Name', designation: 'President', bio: 'One or two lines.',
//     photo: '/images/team/full-name.jpg', linkedin: 'https://www.linkedin.com/in/...' }
const samplePerson = (n, designation) => ({
  name: `Member Name ${String(n).padStart(2, '0')}`,
  designation,
  bio: 'Two-line bio goes here: year, branch and what this member works on.',
  photo: null,
  linkedin: 'https://www.linkedin.com/',
  placeholder: true,
});

export const team = {
  faculty: {
    name: 'Faculty Coordinator Name',
    designation: 'Faculty Coordinator',
    department: 'Department name',
    bio: 'Short bio of the faculty coordinator: role at the college, areas of interest and how they guide the E-Cell.',
    photo: null,
    linkedin: 'https://www.linkedin.com/',
    email: 'faculty@example.com',
    phone: '+00 00000 00000',
    placeholder: true,
  },
  core: [
    samplePerson(1, 'President'),
    samplePerson(2, 'Vice President'),
    samplePerson(3, 'General Secretary'),
    samplePerson(4, 'Treasurer'),
  ],
  // Each department has one head and any number of members.
  departments: [
    {
      id: 'operations',
      name: 'Events & Operations',
      head: samplePerson(5, 'Head, Events & Operations'),
      members: [samplePerson(6, 'Member'), samplePerson(7, 'Member')],
    },
    {
      id: 'marketing',
      name: 'Marketing & Outreach',
      head: samplePerson(8, 'Head, Marketing & Outreach'),
      members: [samplePerson(9, 'Member'), samplePerson(10, 'Member')],
    },
    {
      id: 'design',
      name: 'Design & Media',
      head: samplePerson(11, 'Head, Design & Media'),
      members: [samplePerson(12, 'Member'), samplePerson(13, 'Member')],
    },
    {
      id: 'relations',
      name: 'Corporate Relations',
      head: samplePerson(14, 'Head, Corporate Relations'),
      members: [samplePerson(15, 'Member'), samplePerson(16, 'Member')],
    },
  ],
};

/* --------------------------------------------------------------- STARTUPS */
// website: "" hides the website icon. socials: leave a key out (or "") to hide it.
export const startups = [
  {
    id: 'startup-01',
    name: 'Startup Name 01',
    logo: null,
    domain: 'EdTech',
    status: 'Early stage',
    founders: ['Founder Name'],
    description: 'One or two sentences on the problem this startup solves and who it serves.',
    achievement: 'Achievement or recognition goes here',
    website: 'https://example.com',
    socials: { linkedin: 'https://www.linkedin.com/', instagram: 'https://www.instagram.com/' },
    placeholder: true,
  },
  {
    id: 'startup-02',
    name: 'Startup Name 02',
    logo: null,
    domain: 'HealthTech',
    status: 'Prototype',
    founders: ['Founder Name', 'Founder Name'],
    description: 'One or two sentences on the problem this startup solves and who it serves.',
    achievement: 'Achievement or recognition goes here',
    website: 'https://example.com',
    socials: { linkedin: 'https://www.linkedin.com/' },
    placeholder: true,
  },
  {
    id: 'startup-03',
    name: 'Startup Name 03',
    logo: null,
    domain: 'FinTech',
    status: 'Earning revenue',
    founders: ['Founder Name'],
    description: 'One or two sentences on the problem this startup solves and who it serves.',
    achievement: 'Achievement or recognition goes here',
    website: 'https://example.com',
    socials: { instagram: 'https://www.instagram.com/' },
    placeholder: true,
  },
  {
    id: 'startup-04',
    name: 'Startup Name 04',
    logo: null,
    domain: 'Sustainability',
    status: 'Early stage',
    founders: ['Founder Name', 'Founder Name', 'Founder Name'],
    description: 'One or two sentences on the problem this startup solves and who it serves.',
    achievement: 'Achievement or recognition goes here',
    website: '',
    socials: { linkedin: 'https://www.linkedin.com/' },
    placeholder: true,
  },
];

/* ----------------------------------------------------- SPONSORS & PARTNERS */
// url: the company website. PLACEHOLDER links point to example.com.
const sampleOrg = (n) => ({ name: `Organisation Name ${String(n).padStart(2, '0')}`, logo: null, url: 'https://example.com', placeholder: true });

export const sponsorTiers = [
  { tier: 'Title sponsor', size: 'lg', items: [sampleOrg(1)] },
  { tier: 'Gold sponsors', size: 'md', items: [sampleOrg(2), sampleOrg(3)] },
  { tier: 'Associate sponsors', size: 'sm', items: [sampleOrg(4), sampleOrg(5), sampleOrg(6)] },
];

export const partnerGroups = [
  { type: 'Institutional partners', icon: 'Landmark', items: [sampleOrg(7), sampleOrg(8)] },
  { type: 'Knowledge partners', icon: 'BookOpen', items: [sampleOrg(9), sampleOrg(10)] },
  { type: 'Media partners', icon: 'Newspaper', items: [sampleOrg(11), sampleOrg(12)] },
];

/* ---------------------------------------------------------------- GALLERY */
// category must be one of the names you want as filter buttons.
// type: "image" or "video". For a video add videoSrc: "/images/videos/clip.mp4"
// (or embedUrl: "https://www.youtube.com/embed/VIDEO_ID"). ratio: "4/3", "3/4", "1/1" or "16/9".
export const galleryItems = [
  { id: 'g1', type: 'image', category: 'Events', src: null, ratio: '4/3', caption: 'Photo caption goes here', event: 'Orientation and Open House', placeholder: true },
  { id: 'g2', type: 'image', category: 'Workshops', src: null, ratio: '3/4', caption: 'Photo caption goes here', event: 'Design Thinking Bootcamp', placeholder: true },
  { id: 'g3', type: 'image', category: 'Guest lectures', src: null, ratio: '1/1', caption: 'Photo caption goes here', event: 'Alumni Founder Talk', placeholder: true },
  { id: 'g4', type: 'video', category: 'Videos', src: null, videoSrc: null, ratio: '16/9', caption: 'Video caption goes here', event: 'Orientation and Open House', placeholder: true },
  { id: 'g5', type: 'image', category: 'Team', src: null, ratio: '4/3', caption: 'Photo caption goes here', event: 'Team meet', placeholder: true },
  { id: 'g6', type: 'image', category: 'Workshops', src: null, ratio: '4/3', caption: 'Photo caption goes here', event: 'Design Thinking Bootcamp', placeholder: true },
  { id: 'g7', type: 'image', category: 'Events', src: null, ratio: '3/4', caption: 'Photo caption goes here', event: 'Orientation and Open House', placeholder: true },
  { id: 'g8', type: 'image', category: 'Guest lectures', src: null, ratio: '16/9', caption: 'Photo caption goes here', event: 'Alumni Founder Talk', placeholder: true },
  { id: 'g9', type: 'video', category: 'Videos', src: null, videoSrc: null, ratio: '4/3', caption: 'Video caption goes here', event: 'Design Thinking Bootcamp', placeholder: true },
];

/* ----------------------------------------------------------- RECRUITMENT */
export const recruitment = {
  isOpen: true, // false shows "Applications are closed" on the button area
  intro:
    'Use this space to invite students to join: what members do, how much time it takes and what they gain from being part of the team.', // PLACEHOLDER
  deadline: 'Deadline to be announced', // PLACEHOLDER
  applicationFormUrl: '', // PASTE YOUR GOOGLE FORM LINK HERE. "" = button goes to Contact
  roles: [
    { id: 'ops', department: 'Events & Operations', icon: 'CalendarDays', title: 'Event coordinator', description: 'Sample description of what this role does week to week.', skills: ['Planning', 'Communication', 'Teamwork'], placeholder: true },
    { id: 'marketing', department: 'Marketing & Outreach', icon: 'Megaphone', title: 'Outreach associate', description: 'Sample description of what this role does week to week.', skills: ['Writing', 'Social media', 'Networking'], placeholder: true },
    { id: 'design', department: 'Design & Media', icon: 'Palette', title: 'Designer or photographer', description: 'Sample description of what this role does week to week.', skills: ['Design tools', 'Photography', 'Video editing'], placeholder: true },
    { id: 'relations', department: 'Corporate Relations', icon: 'Briefcase', title: 'Sponsorship associate', description: 'Sample description of what this role does week to week.', skills: ['Email writing', 'Negotiation', 'Research'], placeholder: true },
    { id: 'tech', department: 'Technology', icon: 'Code', title: 'Web and tech volunteer', description: 'Sample description of what this role does week to week.', skills: ['HTML and CSS', 'JavaScript', 'Problem solving'], placeholder: true },
  ],
  eligibility: [
    'Sample eligibility point, for example the years or programmes that can apply',
    'Sample point about time commitment',
    'Sample point about attending orientation',
  ],
  skills: ['Curiosity and initiative', 'Willingness to work in a team', 'Reliable communication'],
  process: [
    { title: 'Apply online', description: 'Fill in the application form before the deadline.' },
    { title: 'Screening', description: 'The team reviews applications and shortlists candidates.' },
    { title: 'Interview', description: 'A short conversation about your interests and ideas.' },
    { title: 'Welcome', description: 'Selected members join an orientation and are placed in a department.' },
  ],
};

/* ---------------------------------------------------------------- CONTACT */
export const contact = {
  email: 'ecell@example.com', // PLACEHOLDER: official E-Cell email
  phone: '', // optional, e.g. "+91 00000 00000". "" hides it
  address: ['Your College Name', 'Street address', 'City, State, PIN code'], // PLACEHOLDER
  // Google Maps: open your college, click Share > Embed a map, copy ONLY the src="..." address.
  mapEmbedUrl: '',
  mapLink: '', // optional "Open in Google Maps" link
  enquiryTypes: ['General enquiry', 'Sponsorship and partnerships', 'Event or speaker proposal', 'Startup support', 'Joining the team'],
};
