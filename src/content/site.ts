/**
 * VIEC 2027 — all editable site content lives here.
 * Update links, dates, stats, winners, people, FAQ etc. without touching components.
 * Use `TBA` (or leave a field undefined where noted) for facts not confirmed yet.
 */

export const TBA = "To be announced";

/* ------------------------------------------------------------------ */
/* Links                                                               */
/* ------------------------------------------------------------------ */
export const links = {
  /** Registration form — also the Round 1 submission channel. */
  register: "https://forms.gle/NvcZYArGKbMh6FhG6",
  booklet:
    "https://docs.google.com/document/d/1qzsEQ8BNhlbmTPtZnLIEi-92czhJ_qV4UiKz0aOoVwc/edit",
  /** Official Rules & Privacy document. */
  rules:
    "https://docs.google.com/document/d/1RwVddXH1t5PslwPHgQ8n9puS5nv1t9aF-0vJj4UKl7s/edit?usp=sharing",
  guide: "https://www.youtube.com/@vinuninhsec",
  youtube: "https://www.youtube.com/@vinuninhsec",
  facebook: "https://web.facebook.com/viec.vinuniversity",
  linkedin: "https://www.linkedin.com/company/vinuniversity-international-high-school-entrepreneurship-competition-viec/",
};

export const contact = {
  email: "viec2027@gmail.com",
  phones: [
    { number: "0813 374 943", name: "Senior Lecturer Marc Kramer" },
    { number: "0522 210 093", name: "Ms Trang" },
  ],
  hours: "GMT+7 business hours",
  languages: "English & Vietnamese",
};

/* ------------------------------------------------------------------ */
/* Key dates (ISO with +07:00)                                         */
/* Only the early bird deadline is shown in full; every other date is  */
/* shown by month, and the final Round 1 deadline is not shown.        */
/* ------------------------------------------------------------------ */
export const dates = {
  earlyBird: "2027-01-24T23:59:00+07:00",
  earlyBirdLabel: "Sunday, January 24, 11:59 PM",
  finalsLabel: "April 2027",
};

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
export const hero = {
  presenter: "VinUniversity × Vinnovation present",
  title: "VIEC 2027",
  fullName: "VinUniversity International High School Entrepreneurship Competition",
  /** Hero title split into the two lines of the key-visual lockup. */
  titleLines: ["VinUniversity International High School", "Entrepreneurship Competition 2027"],
  theme: "PIVOT",
  /** Key-visual tagline (from the identity kit). */
  tagline: "Pivot the venture, brighten the future",
  slogan: "Start early. Think big. Build real.",
  intro:
    "Open to students in Grades 8 to 12 across Vietnam and around the world. Free to learn, built to pitch.",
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
  text: `Join on your own or with a team, register in minutes, and get access to all six free classes. The early bird deadline is ${dates.earlyBirdLabel} (GMT+7).`,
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
  { display: "2025", label: "Founded at VinUniversity" },
  { value: 320, label: "Teams in total competed in previous years" },
  { value: 31000, suffix: " USD", label: "In awards" },
  { value: 10, label: "Finalists pitched live in 2026" },
];

/* ------------------------------------------------------------------ */
/* Hall of Fame — last season only.                                    */
/* Photos live in /public/hof/<year>/ as `<n>.webp` (1440px) plus      */
/* `<n>-sm.webp` (720px); `src` is the path without the extension.     */
/* ------------------------------------------------------------------ */
export type Photo = { src: string; alt: string };
export type Winner = { place: string; medal: "gold" | "silver" | "bronze"; team: string; school: string; project: string; text: string; photo: Photo };
export const hallOfFame: {
  year: string;
  video: { title: string; caption: string; url: string; thumbnail: string };
  groupPhoto: Photo & { caption: string };
  winners: Winner[];
} = {
  year: "2026",
  video: {
    title: "VIEC 2026 Finals Recap",
    caption: "Watch Finals Day on Facebook",
    url: "https://www.facebook.com/reel/3183794218488780",
    thumbnail: "/hof/2026/recap.avif",
  },
  groupPhoto: {
    src: "/hof/2026/1",
    alt: "The Top 10 finalists of 2026 with judges and organizers on the Finals stage at VinUniversity",
    caption: "The 2026 Top 10 finalists at VinUniversity",
  },
  winners: [
    {
      place: "Champion",
      medal: "gold",
      team: "Potato",
      school: "The Dewey Schools Tây Hồ Tây",
      project: "VietCraft Studio",
      text: "Hands-on learning kits that bring Đông Hồ folk painting into classrooms and homes. Craft-village artisans design the materials and receive a share of the revenue.",
      photo: { src: "/hof/2026/2", alt: "Team Potato lifting the Champion trophy on stage" },
    },
    {
      place: "1st Runner-up",
      medal: "silver",
      team: "VageN",
      school: "Vinschool The Harmony",
      project: "Rèm Pha",
      text: "A passive cooling curtain that reduces heat build-up at the window. It combines Lyocell and algae-based biopolymer fabric, a sun-reflecting coating and a removable honeycomb layer to cut the need for air conditioning.",
      photo: { src: "/hof/2026/3", alt: "Team VageN receiving the 1st Runner-up award on stage" },
    },
    {
      place: "2nd Runner-up",
      medal: "bronze",
      team: "UniPath AI",
      school: "Amsterdam High School For The Gifted",
      project: "UniPath AI",
      text: "An AI-powered admissions platform for high school students in Asia. It turns a student's profile into a personalized application strategy and step-by-step roadmap, backed by mentors already admitted to leading universities.",
      photo: { src: "/hof/2026/4", alt: "Team UniPath AI receiving the 2nd Runner-up award on stage" },
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */
export const overview = {
  kicker: "Overview",
  title: "Your journey from idea to pitch",
  lead: "A learning and pitching program for students in Grades 8 to 12 across Vietnam and around the world, run by Vinnovation, the VinUniversity Innovation & Entrepreneurship Club, with faculty advisor Senior Lecturer Marc Kramer.",
  mission:
    "Inspire students in Grades 8 to 12 to think like entrepreneurs: solve meaningful problems, build scalable ideas, and gain the confidence and practical skills to create new ventures, while connecting them with VinUniversity's academic community.",
  vision:
    "A region where young people see themselves as founders, where Vietnam is known for invention, not only manufacturing, and where talented students build their future at home.",
  whoCanJoin: [
    { text: "Students in Grades 8 to 12 (or equivalent)" },
    { text: "Students from Vietnam and around the world" },
    { text: "Compete individually or as a team of up to 5 people, all work in English" },
    { text: "Members under 18 need parent or guardian consent" },
  ] as { text: string; tba?: boolean }[],
  format: [
    { label: "Round 1 (online)", text: "submit a pitch deck in English" },
    { label: "Semifinal (Top 20)", text: "workshops, mentor and faculty guidance, promotional video, semifinal evaluation" },
    {
      label: "Finals (Top 10, in person)",
      text: "live pitch at VinUniversity to investors, entrepreneurs and academics. Pitch and Q&A length:",
      tba: true,
    },
  ] as { label: string; text: string; tba?: boolean }[],
};

export const whyJoin = {
  title: "Why join us",
  lead: "Entrepreneurship is moving fast everywhere. VIEC gives you the skills and the network to be part of it.",
  cards: [
    { title: "Build real skills", text: "Hands-on practice in problem-solving, market research, financial planning and pitching, the skills founders use every day." },
    { title: "Meet your community", text: "Work alongside ambitious students from across Vietnam and the world, and learn from VinUni faculty, mentors and investors." },
    { title: "Build your future here", text: "Help Vietnam and the region move from making products to inventing them, and create opportunities at home." },
  ],
};

/* Timeline — `start`/`end` (YYYY-MM-DD, GMT+7, end exclusive) decide the "Now" stage; */
/* stages may overlap. `note` adds a highlighted line under the text.                  */
export const timeline: { date: string; start: string; end: string; stage: string; text: string; note?: { b: string; t: string } }[] = [
  { date: "Nov 2026 – Jan 2027", start: "2026-11-29", end: "2027-01-04", stage: "Launch & Learning Series", text: "Six free one-hour Sunday online classes, idea prompts and resources" },
  { date: "Jan 2027", start: "2027-01-01", end: "2027-02-01", stage: "School tour", text: "The VIEC team visits schools to introduce the competition" },
  {
    date: dates.earlyBirdLabel,
    start: "2027-01-04",
    end: "2027-02-26",
    stage: "Round 1 submission: early bird deadline",
    text: "Teams submit an English pitch deck for their venture",
    note: { b: "Early bird benefit:", t: "get feedback by email (no resubmission allowed)" },
  },
  { date: "March 2027", start: "2027-02-26", end: "2027-04-01", stage: "Top 20 Semifinalists announced", text: "A workshop with an experienced mentor" },
  { date: "April 2027", start: "2027-04-01", end: "2027-04-11", stage: "Top 10 Finalists announced", text: "Training sessions with mentors to prepare for the live Finals" },
  { date: dates.finalsLabel, start: "2027-04-01", end: "2027-04-11", stage: "Finals at VinUniversity", text: "Live pitches to judges, awards and networking" },
  { date: "After the Finals", start: "2027-04-11", end: "2099-01-01", stage: "Recognition", text: "Certificates, winner stories and continued community" },
];

/* ------------------------------------------------------------------ */
/* Rules & criteria                                                    */
/* ------------------------------------------------------------------ */
export const rules = {
  title: "Rules, prizes and how you are judged",
  challenge:
    "Identify a meaningful real-world problem facing communities, industries or societies in Vietnam or worldwide. Then propose an innovative, scalable venture that delivers practical, measurable value. Ideas can come from business, technology and AI, healthcare, sustainability or social innovation.",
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
    { k: "File name", v: "TeamName_VIEC2027.pdf" },
    { k: "File size", v: "25 MB" },
    { k: "Page limit", v: "15 pages, including everything" },
    { k: "Submit via", v: "Registration Form", href: links.register },
    { k: "Early bird deadline", v: `${dates.earlyBirdLabel} (GMT+7)` },
  ] as { k: string; v?: string; href?: string }[],
  criteria: [
    { name: "Problem and customer discovery", weight: 20 },
    { name: "Solution and value proposition", weight: 20 },
    { name: "Market and competitive landscape", weight: 20 },
    { name: "Business model and execution feasibility", weight: 20 },
    { name: "Risk, team and proposal quality", weight: 20 },
  ],
  criteriaNote:
    "A judging panel scores every team with the same rubric. Conflict-of-interest checks and AI-assisted review may support the human judges.",
  /** Prizes & benefits — stepped tiers; each tier includes everything before it. `tba` adds a tag. */
  tiers: [
    { label: "Everyone", title: "All registered teams", items: [{ b: "Free learning:", t: "online classes on the basics of building a venture" }] },
    { label: "Top 20", title: "Semifinalists", items: [{ b: "1 workshop", t: "with an experienced mentor" }, { b: "Certificates", t: "" }] },
    {
      label: "Top 10",
      title: "Finalists",
      items: [
        { b: "2+ training sessions", t: "with a mentor" },
        { b: "Cash prizes:", t: "$1,000 in total" },
        { b: "Special funding:", t: "$500 from Vinpearl for the best team in the Hospitality category" },
        { b: "Scholarships", t: "for winning teams", tba: "Value TBA" },
        { b: "Certificates", t: "" },
        { b: "Campus experience:", t: "pitch live at VinUniversity" },
      ],
    },
  ] as { label: string; title: string; items: { b: string; t: string; tba?: string }[] }[],
  list: [
    "All materials must be in English.",
    "Work must be original and created by the team. Plagiarism, fabricated data or misrepresentation leads to disqualification.",
    "The first slide must be an Executive Summary. Submissions without it are invalid.",
    "Do not include photos or voice recordings of team members in the submission.",
    "Follow the official file format, size limits and naming. Late, incomplete or wrongly formatted submissions may not be accepted.",
    "Submit only through the registration Google Form, before the deadline.",
    "By registering, teams (and parents or guardians for minors) agree to the data-handling terms and to the use of names, photos, videos and pitch content for competition purposes.",
    "The Organizing Committee verifies eligibility and makes final decisions on acceptance and advancement.",
  ],
};

/** FAQ — `tba` appends a "To be announced" tag after the answer. */
export const faq: { q: string; a: string; tba?: boolean }[] = [
  { q: "Is it free to join?", a: "All six classes are free. Entry fee details will be announced." },
  { q: "Who is eligible?", a: "VIEC 2027 is open to students in Grades 8 to 12." },
  { q: "I'm not in Vietnam. Can I join?", a: "Yes. International students are welcome, and Round 1 is fully online." },
  { q: "How many people per team?", a: "Each team has 1 to 5 people, so you can also join individually." },
  { q: "Do I need a business background?", a: "No. The classes cover the basics, and ideas from tech, health, sustainability and social impact are all welcome." },
  { q: "Do I have to attend the classes?", a: "Attendance rules and recordings will be announced." },
  { q: "Who pays for finalists' travel?", a: "Official information will be updated soon." },
  { q: "Can I use AI tools?", a: "Yes, as an aid: brainstorming, checking your English, finding sources and practicing your pitch. AI must not write your deck or make up data, and your team must state which tools it used and where." },
  { q: "Where can I ask more questions?", a: "See the contacts at the bottom of this page." },
];

/* ------------------------------------------------------------------ */
/* Judges & mentors — leave `name` undefined for "To be announced".    */
/* photo: path in /public, e.g. "/people/marc-kramer.webp".            */
/* ------------------------------------------------------------------ */
export type Person = { name?: string; title: string; initials?: string; role?: string; bio?: string; link?: string; photo?: string };

const marc: Person = {
  name: "Marc Kramer",
  photo: "/people/marc-kramer.webp",
  role: "Mentor & Judge",
  title: "Senior Lecturer in Entrepreneurship, VinUniversity · Founder & Faculty Advisor, VIEC",
  bio: "Marc Kramer teaches entrepreneurship, innovation and artificial intelligence at VinUniversity, where he co-founded the MBA program. As VIEC’s founder and faculty advisor, he guides the competition and serves on the judging panel.",
  link: "https://vinuni.edu.vn/people/marc-kramer-ma/",
};

export const people = {
  title: "Learn from people who build",
  lead: "Investors, entrepreneurs, industry professionals and VinUniversity faculty score submissions, run workshops and coach finalists before Finals Day.",
  mentors: [marc, ...Array.from({ length: 15 }, (): Person => ({ title: "Entrepreneur or industry expert" }))],
  judges: [marc, ...Array.from({ length: 9 }, (): Person => ({ title: "Investor, entrepreneur or academic" }))],
  notice: "Our 2027 judges and mentors will be announced soon. Follow our Facebook page for updates.",
};

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
export const footer = {
  /** Footer slogan — one entry per line. */
  headline: ["PIVOT the venture.", "Brighten the future."],
  organizedBy: ["Vinnovation, VinUniversity Innovation & Entrepreneurship Club"],
  copyright: "© 2027 VIEC, VinUniversity.",
};

export const nav = [
  { href: "#home", id: "home", label: "Home" },
  { href: "#overview", id: "overview", label: "Overview" },
  { href: "#rules", id: "rules", label: "Rules & Criteria" },
  { href: "#judges", id: "judges", label: "Judges & Mentors" },
];
