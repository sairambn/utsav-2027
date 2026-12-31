// Official event content for UTSAV 2027 — Jeppiaar Engineering College (Autonomous).
// Registration & payment details are submitted exclusively via the official Google Form.

export const REGISTER_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSdLPnsF_1vUbPYxQnHyQCC4bGCOGrlBzc4IdCOfocss_o_TCQ/viewform'

export const EVENT = {
  name: 'Utsav 2K27',
  officialName: 'UTSAV 2027',
  siteUrl: 'https://utsav-2027.vercel.app',
  type: 'Ramp Walk',
  subtitle: 'A grand celebration of culture, tradition and talent!',
  tagline: 'Grace in Every Stride, Culture in Every Style!',
  motto: 'Tradition, Talent & Togetherness',
  ctaHeadline: 'Don’t Just Be a Spectator — Be the Star of UTSAV!',
  host: 'Student Affairs Council',
  college: 'Jeppiaar Engineering College (Autonomous)',
  date: '2027-01-29T12:45:00+05:30',
  dateLabel: '29 January 2027',
  timeLabel: '12:45 PM – 3:45 PM',
  venue: null,
  registrationOpen: true,
  feeLabel: 'Solo – Rs.350 · Couple – Rs.700 · Group (7–9 members) – Rs.200 per head',
}

export const FEES = {
  solo: 350,
  couple: 700,
  groupPerHead: 200,
  groupMin: 7,
  groupMax: 9,
}

export const ELIGIBILITY = [
  'Only currently degree-pursuing students are eligible.',
  'Indian traditional attire is mandatory.',
]

// Exact 3 official participation / fee tiers matching the Google Form:
export const CATEGORIES = [
  {
    id: 'solo',
    number: '01',
    title: 'Solo',
    text: 'Individual ramp walk entry showcasing confidence, poise and traditional Indian attire.',
    mode: 'individual',
    min: 1,
    max: 1,
    duration: '5 mins',
    feeText: 'Solo – Rs.350',
  },
  {
    id: 'couple',
    number: '02',
    title: 'Couple',
    text: 'Pair entry (2 participants) in coordinated traditional Indian attire.',
    mode: 'pair',
    min: 2,
    max: 2,
    duration: '7 mins',
    feeText: 'Couple – Rs.700',
  },
  {
    id: 'group',
    number: '03',
    title: 'Group (7–9 members)',
    text: 'Team entry of 7 to 9 members bringing Indian tradition and choreography to the runway.',
    mode: 'team',
    min: 7,
    max: 9,
    duration: '9 mins',
    feeText: 'Rs.200 per head',
  },
]

// Official Competition Guidelines (straight from the UTSAV 2027 PDF):
export const GUIDELINES = [
  {
    number: '01',
    title: 'Mr. & Ms. UTSAV',
    text: 'Individual participation; confidence, personality and traditional presentation.',
  },
  {
    number: '02',
    title: 'Traditional Ramp Walk',
    text: 'Traditional attire, stage presence and walking style.',
  },
  {
    number: '03',
    title: 'Ethnic Fashion Show',
    text: 'Creative ethnic outfits and coordinated presentation.',
  },
  {
    number: '04',
    title: 'Best Traditional Couple',
    text: 'One pair; traditional attire, coordination and presentation.',
  },
  {
    number: '05',
    title: 'Cultural Costume Competition',
    text: 'Represent a state, region or cultural identity through costume.',
  },
  {
    number: '06',
    title: 'Regional Traditional Showcase',
    text: 'Present regional culture, traditions, dance or customs.',
  },
]

export const WHY_PARTICIPATE = [
  { title: 'Showcase Talent & Creativity', text: 'Bring your styling, artistry and cultural expression to the main stage.' },
  { title: 'Represent Your College', text: 'Showcase your college spirit, creativity and cultural identity on the UTSAV stage.' },
  { title: 'Confidence & Stage Presence', text: 'Build poise, personality and presence in front of a live audience.' },
  { title: 'Celebrate Indian Heritage', text: 'Honour India’s rich cultural heritage — exciting prizes and recognition await.' },
]

export const RULES = [
  'Registration must be completed within the deadline announced by the organisers.',
  'Time limits: Solo – 5 mins, Couple – 7 mins, Group – 9 mins.',
  'Participants must report to the venue at the time communicated by the organisers.',
  'Traditional and culturally appropriate costumes are encouraged.',
  'Vulgarity or inappropriate performances, costumes or content are strictly prohibited.',
  'Participants must follow the instructions of event organisers.',
  'Jury decisions will be final.',
  'Shortlisted participants must attend the scheduled rehearsals and briefing sessions.',
]

export const JUDGING_FOCUS = [
  { title: 'Traditional & Cultural Attire', text: 'Authenticity, craftsmanship and cultural appropriateness of Indian traditional attire.' },
  { title: 'Stage Presence & Confidence', text: 'Poise, personality, expression and walking style on the ramp.' },
  { title: 'Coordination & Presentation', text: 'Team or pair harmony, timing and overall visual storytelling.' },
  { title: 'Cultural Representation', text: 'Respectful and accurate portrayal of regional customs, traditions and heritage.' },
]

export const SCHEDULE = [
  {
    step: '01',
    status: 'Open',
    title: 'Online Registration',
    date: 'Now Open',
    text: 'Register and submit bank transfer payment details exclusively through the official Google Form.',
  },
  {
    step: '02',
    status: 'Upcoming',
    title: 'Shortlisting & Updates',
    date: 'To be announced',
    text: 'Registered participants will receive reporting instructions and shortlist updates directly.',
  },
  {
    step: '03',
    status: 'Mandatory',
    title: 'Briefing & Rehearsals',
    date: 'Dates TBA',
    text: 'Shortlisted participants must attend the scheduled rehearsals and briefing sessions.',
  },
  {
    step: '04',
    status: 'Main Event',
    title: 'UTSAV 2027 Grand Showcase',
    date: '29 January 2027 · 12:45 PM – 3:45 PM',
    text: 'A grand celebration of culture, tradition and talent — exciting prizes and recognition await.',
  },
]

export const FAQS = [
  {
    q: 'How do I register and pay?',
    a: 'All registrations and bank transfer payment details are submitted exclusively through the official UTSAV 2027 Google Form. Sign in with a Google account to upload College ID card(s), payment screenshot, and optional music track.',
  },
  {
    q: 'Who is eligible to participate?',
    a: 'Only currently degree-pursuing students are eligible. Indian traditional attire is mandatory.',
  },
  {
    q: 'What are the registration fees?',
    a: 'Solo – Rs.350, Couple – Rs.700, Group (7–9 members) – Rs.200 per head. Payment is accepted only through bank transfer inside the official Google Form.',
  },
  {
    q: 'What is the time limit for each category?',
    a: 'Solo Ramp Walk – 5 mins, Couple Ramp Walk – 7 mins, Group Ramp Walk (7–9 members) – 9 mins.',
  },
  {
    q: 'When and where is UTSAV 2027?',
    a: 'UTSAV 2027 is scheduled for 29 January 2027, from 12:45 PM to 3:45 PM, at Jeppiaar Engineering College (Autonomous), Chennai. Exact venue and reporting time will be communicated to registered participants.',
  },
  {
    q: 'Are rehearsals mandatory?',
    a: 'Yes. Shortlisted participants must attend the scheduled rehearsals and briefing sessions.',
  },
  {
    q: 'How are winners decided?',
    a: 'Entries are evaluated by the official event jury on attire, presentation, stage presence, coordination and cultural representation. Jury decisions are final.',
  },
]

export const CONTACTS = [
  {
    role: 'Faculty Coordinator',
    group: 'faculty',
    name: 'Dr. Vidhya',
    initials: 'V',
    phone: '+91 98401 87449',
    tel: '+919840187449',
    whatsapp: '919840187449',
  },
  {
    role: 'Event Coordinator',
    group: 'student',
    name: 'Hemanth Krishnan M',
    initials: 'HK',
    phone: '+91 74777 78831',
    tel: '+917477778831',
    whatsapp: '917477778831',
  },
  {
    role: 'Event Coordinator',
    group: 'student',
    name: 'Amirtha Varshini M',
    initials: 'AV',
    phone: '+91 79040 75346',
    tel: '+917904075346',
    whatsapp: '917904075346',
  },
  {
    role: 'Event Coordinator',
    group: 'student',
    name: 'Mohithira Rupali S',
    initials: 'MR',
    phone: '+91 84387 67107',
    tel: '+918438767107',
    whatsapp: '918438767107',
  },
]

export function categoryFeeSummary(category) {
  if (!category) return ''
  return category.feeText || ''
}
