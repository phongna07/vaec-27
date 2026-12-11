/**
 * VAEC 2027 — all editable site content lives here.
 * Update links, dates, stats, winners, people, FAQ etc. without touching components.
 * Use `TBA` (or leave a field undefined where noted) for facts not confirmed yet.
 */

export const TBA = "To be announced";

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */
export const links = {
  register:
    "https://docs.google.com/forms/d/e/1FAIpQLScatDRXzb7f5io3bGLmS56uJQrLj4zcE-xsASitPyp1c_8W4Q/viewform",
  booklet:
    "https://docs.google.com/document/d/1qzsEQ8BNhlbmTPtZnLIEi-92czhJ_qV4UiKz0aOoVwc/edit",
  examples:
    "https://docs.google.com/document/d/18s_3fvF0zvDx6yXwdmCXeNR2XgTWjoZ7E5bhPLvVewM/edit?tab=t.0",
  guide: "https://www.youtube.com/@vinuninhsec",
  youtube: "https://www.youtube.com/@vinuninhsec",
  facebook: "https://www.facebook.com/profile.php?id=61575558183404",
  /** Submission link — set when confirmed (undefined shows a "To be announced" tag). */
  submit: undefined as string | undefined,
};

export const contact = {
  email: "vnec.vinuni@gmail.com",
  phones: [
    { number: "0813 374 943", name: "Marc Kramer" },
    { number: "0522 210 093", name: "Ms Trang" },
  ],
  hours: "GMT+7 business hours",
  languages: "English & Vietnamese",
};

/* ------------------------------------------------------------------ */
/* Key dates (ISO with +07:00)                                         */
/* ------------------------------------------------------------------ */
export const dates = {
  round1Deadline: "2027-02-21T23:59:00+07:00",
  finals: "2027-04-10T08:00:00+07:00",
  round1DeadlineLabel: "February 21, 2027, 11:59 PM (GMT+7)",
  finalsLabel: "Saturday, April 10, 2027 at VinUniversity",
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
export const hero = {
  presenter: "VinUniversity × Vinnovation present",
  titleTop: "VinUniversity Asian",
  titleBottom: "Entrepreneurship Competition 2027",
  tagline: "Pivot the venture, brighten the future",
  theme: "PIVOT",
  slogan: "Start early. Think big. Build real.",
  intro:
    "Open to students from Grade 9 upward across Vietnam and the Asia-Pacific. Free to learn, built to pitch.",
};

/* ------------------------------------------------------------------ */
/* Route map — cities converging on Hanoi                              */
/* `mobile: true` keeps the label visible on small screens.            */
/* ------------------------------------------------------------------ */
export const hanoi = { name: "Hanoi", lon: 105.85, lat: 21.03 };
export const cities: { name: string; lon: number; lat: number; mobile?: boolean }[] = [
  { name: "Ho Chi Minh City", lon: 106.7, lat: 10.78, mobile: true },
  { name: "Da Nang", lon: 108.22, lat: 16.05 },
  { name: "Bangkok", lon: 100.5, lat: 13.75, mobile: true },
  { name: "Kuala Lumpur", lon: 101.69, lat: 3.14 },
  { name: "Singapore", lon: 103.82, lat: 1.35, mobile: true },
  { name: "Jakarta", lon: 106.85, lat: -6.2 },
  { name: "Manila", lon: 120.98, lat: 14.6, mobile: true },
  { name: "Hong Kong", lon: 114.17, lat: 22.32 },
  { name: "Taipei", lon: 121.56, lat: 25.04 },
  { name: "Seoul", lon: 126.98, lat: 37.57, mobile: true },
  { name: "Tokyo", lon: 139.69, lat: 35.69, mobile: true },
];

/* ------------------------------------------------------------------ */
/* Registration                                                        */
/* ------------------------------------------------------------------ */
export const registration = {
  title: "Registration is open",
  text: "Form your team, register in minutes, and get access to all six free classes. Registration closes with the Round 1 deadline on February 21, 2027.",
  checklist: [
    "Team name and each member's full name, school, grade and email",
    "Phone, WhatsApp or Zalo for the team lead",
    "City, province and country",
    "The VinUni college or major you are most interested in",
    "Parent or guardian contact and consent for members under 18",
  ],
  consent: "By registering, you agree to the competition rules and data privacy terms.",
};

/* ------------------------------------------------------------------ */
/* Stats — `value` (number) animates as a counter; `display` is shown */
/* as-is when the stat is not a plain number.                          */
/* ------------------------------------------------------------------ */
export const stats: { value?: number; prefix?: string; suffix?: string; display?: string; label: string }[] = [
  { display: "Apr 2025", label: "Founded at VinUniversity" },
  { value: 131, label: "Teams competed in the previous edition" },
  { value: 25, suffix: "M VND", label: "In awards, up to" },
  { value: 10, label: "Finalists pitched live in 2025" },
  { display: "50–100%", label: "Bootcamp scholarships for the 2025 top 3" },
];

/* ------------------------------------------------------------------ */
/* Hall of Fame — newest year first.                                   */
/* youtubeId: set to embed the recap (loads only on click).            */
/* photos: image paths in /public (e.g. "/hof/2026/1.webp").           */
/* ------------------------------------------------------------------ */
export type Winner = { place: string; medal: "gold" | "silver" | "bronze" | "rose"; team: string; school: string; project: string; photo?: string };
export const hallOfFame: {
  year: string;
  video: { title: string; caption: string; youtubeId?: string };
  facts: string;
  winners: Winner[];
  photos: { src: string; alt: string }[];
}[] = [
  {
    year: "2026",
    video: { title: "VAEC 2026 Finals Recap", caption: "Highlights from Finals Day at VinUniversity" },
    facts: "Winner names, schools and projects for 2026 will be added here.",
    winners: [
      { place: "Champion", medal: "gold", team: "Team name", school: "School", project: "Project: one-line description" },
      { place: "2nd Place", medal: "silver", team: "Team name", school: "School", project: "Project: one-line description" },
      { place: "3rd Place", medal: "bronze", team: "Team name", school: "School", project: "Project: one-line description" },
      { place: "People's Favourite", medal: "rose", team: "Team name", school: "School", project: "Project: one-line description" },
    ],
    photos: [],
  },
  {
    year: "2025",
    video: { title: "VAEC 2025 Finals Recap", caption: "The first edition: 10 finalists, one stage" },
    facts:
      "Finals on June 14, 2025 at VinUniversity. Each of the 10 finalists received VND 2,500,000 and mentor access; the top 3 won 50–100% scholarships to the Future Founder Bootcamp.",
    winners: [
      { place: "Champion", medal: "gold", team: "Team name", school: "School", project: "Project: one-line description" },
      { place: "2nd Place", medal: "silver", team: "Team name", school: "School", project: "Project: one-line description" },
      { place: "3rd Place", medal: "bronze", team: "Team name", school: "School", project: "Project: one-line description" },
      { place: "People's Favourite", medal: "rose", team: "Team name", school: "School", project: "Project: one-line description" },
    ],
    photos: [],
  },
];

/* ------------------------------------------------------------------ */
/* Why join                                                            */
/* ------------------------------------------------------------------ */
export const whyJoin = {
  title: "Why join VAEC",
  lead: "Asia-Pacific is one of the fastest-moving places to start something. VAEC gives you the skills and the network to be part of it.",
  cards: [
    { title: "Build real skills", text: "Hands-on practice in problem-solving, market research, financial planning and pitching, the skills founders use every day." },
    { title: "Meet your community", text: "Work alongside ambitious students from across Vietnam and Asia, and learn from VinUni faculty, mentors and investors." },
    { title: "Build your future here", text: "Help Vietnam and the region move from making products to inventing them, and create opportunities at home." },
  ],
};

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */
export const overview = {
  kicker: "About us",
  title: "Your journey from idea to pitch",
  lead: "VAEC is a free entrepreneurship learning and pitching program for high school students from Grade 9 upward. It was founded in April 2025 by Professor Marc Kramer, Senior Lecturer in Entrepreneurship and Innovation at VinUniversity, and is run by Vinnovation, the VinUniversity Innovation & Entrepreneurship Club. For 2027 it grows from a national contest into a competition for young changemakers across Asia.",
  mission:
    "Inspire high school students, starting in Grade 9, to think like entrepreneurs: solve meaningful problems, build scalable ideas, and gain the confidence and practical skills to create new ventures, while connecting them with VinUniversity's academic community.",
  vision:
    "A region where young people see themselves as founders, where Vietnam and Asia are known for invention, not only manufacturing, and where talented students build their future at home.",
  values: [
    { name: "Learn", text: "Practical lessons and six free Sunday classes", color: "#4D7BFF" },
    { name: "Compete", text: "Clear deadlines, criteria and prizes", color: "#FF4A52" },
    { name: "Belong", text: "VinUni students, faculty, clubs and colleges", color: "#22C79A" },
    { name: "Achieve", text: "Certificates, mentors, judges and recognition", color: "#FFC63A" },
    { name: "Imagine", text: "“What could you build?” across business, AI, health and society", color: "#A07CFF" },
  ],
  momentum:
    "Entrepreneurship drives growth, technology and social impact worldwide, powered by AI, digital platforms, sustainability and applied innovation. Across Asia-Pacific, fast-growing economies and digital ecosystems are turning bold ideas into solutions with regional and global reach.",
  whyVietnam:
    "Vietnam is one of Asia's most energetic places for new ventures, with growing startup ecosystems, incubators, innovation hubs and university-industry links in Hanoi, Ho Chi Minh City and Da Nang. A young, digitally fluent population gives ambitious students a strong place to test ideas and build skills.",
  whoCanJoin: [
    "High school students from Grade 9 upward (or equivalent)",
    "Students from Vietnam and Asian economies",
    "Compete as a team of 2–5 people, all work in English",
    "Members under 18 need parent or guardian consent",
  ],
  format: [
    { label: "Round 1 (online)", text: "submit a pitch deck in English" },
    { label: "Semifinal (Top 30)", text: "workshops, mentor and faculty guidance, semifinal evaluation" },
    { label: "Finals (Top 15, in person)", text: "live pitch at VinUniversity to investors, entrepreneurs and academics. Pitch and Q&A length:", tba: true },
  ],
  learning: {
    title: "Free learning series",
    lead: "Six free one-hour Sunday online classes, Nov 29, 2026 – Jan 3, 2027, plus college-led webinars.",
    classes: [
      { title: "Problem validation", text: "Find a real pain point and prove it matters with data." },
      { title: "Market research", text: "Size your market, segment customers and read the trends." },
      { title: "Business models", text: "How your venture creates, delivers and earns value." },
      { title: "Financials", text: "Costs, revenue estimates and the capital you need." },
      { title: "Pitching", text: "Structure a deck and tell a story judges remember." },
      { title: "College-led webinars", text: "Sessions from VinUniversity colleges and faculty." },
    ],
  },
};

/* Timeline — `start`/`end` (YYYY-MM-DD, GMT+7, end exclusive) decide the "Now" stage. */
export const timeline = [
  { date: "Nov 29, 2026 – Jan 3, 2027", short: "Nov 29 – Jan 3", start: "2026-11-29", end: "2027-01-04", stage: "Launch & Learning Series", text: "Six free one-hour Sunday online classes, idea prompts and resources" },
  { date: "By Feb 21, 2027", short: "By Feb 21", start: "2027-01-04", end: "2027-02-22", stage: "Round 1 submission", text: "Teams submit an English pitch deck for their venture" },
  { date: "Mar 1, 2027", short: "Mar 1", start: "2027-02-22", end: "2027-03-02", stage: "Top 30 Semifinalists announced", text: "A workshop with an experienced mentor" },
  { date: "Mar 15, 2027", short: "Mar 15", start: "2027-03-02", end: "2027-03-16", stage: "Top 15 Finalists announced", text: "Training sessions with mentors to prepare for the live Finals" },
  { date: "Sat, Apr 10, 2027", short: "Sat, Apr 10", start: "2027-03-16", end: "2027-04-11", stage: "Finals at VinUniversity", text: "Live pitches to judges, awards and networking" },
  { date: "After the Finals", short: "After Finals", start: "2027-04-11", end: "2099-01-01", stage: "Recognition", text: "Certificates, winner stories and continued community" },
];

export const organizers = {
  text: "VAEC 2027 is led and operated by Vinnovation, the VinUniversity Innovation & Entrepreneurship Club, with faculty advisors, VinUniversity colleges, mentors and judges.",
  people: [
    { initials: "V", name: "Vinnovation Organizing Committee", text: "Day-to-day operations, communications, workshops, logistics and finalist support, from launch to Finals." },
    { initials: "MK", name: "Marc Kramer", text: "Founder and Faculty Advisor. Strategy, academic quality, mentor and judge coordination." },
    { initials: "VU", name: "VinUniversity support", text: "College liaisons, faculty, mentors and judges working with the committee." },
  ],
};

/* ------------------------------------------------------------------ */
/* Rules & criteria                                                    */
/* ------------------------------------------------------------------ */
export const rules = {
  title: "Rules, prizes and how you are judged",
  challenge:
    "Identify a meaningful real-world problem facing communities, industries or societies in Vietnam or Asia. Then propose an innovative, scalable venture that delivers practical, measurable value. Ideas can come from business, technology and AI, healthcare, sustainability or social innovation.",
  deck: [
    { name: "Executive Summary", text: "the problem, solution, target market and value proposition in brief" },
    { name: "Problem", text: "the pain point or market gap, backed by real data or insights" },
    { name: "Solution & Innovation", text: "how your product or service works and why it is different" },
    { name: "Market Research & Target Customers", text: "customer segments, market size and trends" },
    { name: "Business Model & Revenue", text: "how you create, deliver and earn value" },
    { name: "Competitive Analysis", text: "existing alternatives and your advantage" },
    { name: "Financial Projections & Capital Needs", text: "cost and revenue estimates, funding needed and how you will use it" },
  ],
  meta: [
    { k: "File format", v: "PDF" },
    { k: "File name", v: "TeamName_VAEC2027.pdf" },
    { k: "Page limit", v: undefined },
    { k: "Submit via", v: undefined },
    { k: "Deadline", v: "February 21, 2027, 11:59 PM (GMT+7)" },
  ] as { k: string; v?: string }[],
  criteria: [
    { name: "Solution & Innovation", weight: 20 },
    { name: "Problem Identification & Real-World Insight", weight: 15 },
    { name: "Market Research & Target Audience", weight: 15 },
    { name: "Business Model & Revenue Sustainability", weight: 15 },
    { name: "Financial Projections & Capital Needs", weight: 15 },
    { name: "Competitive Analysis & Positioning", weight: 10 },
    { name: "Clarity, Structure & Presentation", weight: 10 },
  ],
  criteriaNote:
    "A judging panel scores every team with the same rubric. Conflict-of-interest checks and AI-assisted review may support the human judges.",
  tiers: [
    { label: "Everyone", title: "All registered teams", items: [{ b: "Free learning:", t: "online classes on the basics of building a venture" }] },
    { label: "Top 30", title: "Semifinalists", items: [{ b: "1 workshop", t: "with an experienced mentor" }, { b: "Certificates", t: "" }] },
    {
      label: "Top 15",
      title: "Finalists",
      items: [
        { b: "2+ training sessions", t: "with a mentor" },
        { b: "Cash prizes", t: "for winning teams", tba: "Amounts TBA" },
        { b: "Certificates", t: "" },
        { b: "Campus experience:", t: "pitch live at VinUniversity" },
      ],
    },
  ] as { label: string; title: string; items: { b: string; t: string; tba?: string }[] }[],
  list: [
    "All materials must be in English.",
    "Work must be original and created by the team. Plagiarism, fabricated data or misrepresentation leads to disqualification.",
    "Follow the official file format, size limits and naming. Late, incomplete or wrongly formatted submissions may not be accepted.",
    "Submit only through the official channel, before the deadline.",
    "By registering, teams (and parents or guardians for minors) agree to the data-handling terms and to the use of names, photos, videos and pitch content for competition purposes.",
    "The Organizing Committee verifies eligibility and makes final decisions on acceptance and advancement.",
  ],
};

export const faq = [
  { q: "Is it free to join?", a: "All six classes are free. Entry fee details will be announced." },
  { q: "I'm in Grade 9. Can I join?", a: "Yes. VAEC 2027 is open from Grade 9 upward." },
  { q: "I'm not in Vietnam. Can I join?", a: "Yes. Students from Asian economies are welcome, and Round 1 is fully online." },
  { q: "How many people per team?", a: "Each team has 2 to 5 people." },
  { q: "Do I need a business background?", a: "No. The classes cover the basics, and ideas from tech, health, sustainability and social impact are all welcome." },
  { q: "Do I have to attend the classes?", a: "Attendance rules and recordings will be announced." },
  { q: "Who pays for finalists' travel?", a: "Official information will be updated soon." },
  { q: "Can I use AI tools?", a: "The policy will be announced. All work must be the team's own." },
  { q: "Where can I ask more questions?", a: "See the contacts at the bottom of this page." },
];

/* ------------------------------------------------------------------ */
/* Judges & mentors — leave `name` undefined for "To be announced".    */
/* photo: path in /public, e.g. "/people/marc-kramer.webp".            */
/* ------------------------------------------------------------------ */
export type Person = { name?: string; title: string; initials?: string; role?: string; bio?: string; link?: string; photo?: string };

const marc: Person = {
  name: "Marc Kramer",
  initials: "MK",
  role: "Mentor & Judge",
  title: "Senior Lecturer in Entrepreneurship, VinUniversity · Founder & Faculty Advisor, VAEC",
  bio: "Serial entrepreneur and founder of VAEC. Guides the competition's strategy, academic quality and mentor network, and sits on the judging panel.",
  link: "https://en.wikipedia.org/wiki/Marc_Kramer",
};

export const people = {
  title: "Learn from people who build",
  lead: "Investors, entrepreneurs, industry professionals and VinUniversity faculty score submissions, run workshops and coach finalists before Finals Day.",
  mentors: [marc, ...Array.from({ length: 7 }, (): Person => ({ title: "Entrepreneur or industry expert" }))],
  judges: [marc, ...Array.from({ length: 3 }, (): Person => ({ title: "Investor, entrepreneur or academic" }))],
  notice: "Our 2027 judges and mentors will be announced soon. Follow our Facebook page for updates.",
};

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
export const footer = {
  headline: "Your first venture starts here.",
  organizedBy: ["Vinnovation, VinUniversity Innovation & Entrepreneurship Club", "VinUniversity, Hanoi, Vietnam"],
  copyright: "© 2027 VAEC, VinUniversity.",
};

export const nav = [
  { href: "#home", id: "home", label: "Home" },
  { href: "#overview", id: "overview", label: "Overview" },
  { href: "#rules", id: "rules", label: "Rules & Criteria" },
  { href: "#judges", id: "judges", label: "Judges & Mentors" },
];
