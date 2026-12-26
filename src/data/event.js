// Official event content for UTSAV 2027 — Student Affairs Council (SAC),
// Jeppiaar Engineering College (Autonomous).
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
  host: 'Student Affairs Council (SAC)',
  college: 'Jeppiaar Engineering College (Autonomous)',
  date: '2027-01-29T00:00:00+05:30',
  dateLabel: '29 January 2027',
  timeLabel: 'To be announced by SAC',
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
  'Open to JEC and other college students.',
  'Only currently degree-pursuing students are eligible.',
  'Indian traditional attire is mandatory.',
]

// EXACT 3 official participation categories matching the Google Form:
export const CATEGORIES = [
  {
    id: 'solo',
    number: '01',
    title: 'Solo',
    text: 'Individual ramp walk entry showcasing confidence, poise and traditional Indian attire.',
    mode: 'individual',
    min: 1,
    max: 1,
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
    feeText: 'Rs.200 per head',
  },
]

export const WHY_PARTICIPATE = [
  { title: 'Showcase Talent & Creativity', text: 'Bring your styling, artistry and cultural expression to the main stage.' },
  { title: 'Open to All Colleges', text: 'JEC and other degree-pursuing college students are welcome to participate.' },
  { title: 'Confidence & Stage Presence', text: 'Build poise, personality and presence in front of a live audience.' },
  { title: 'Celebrate Indian Heritage', text: 'Honour Indian traditional attire and culture under the spotlight.' },
]

export const RULES = [
  'Open to JEC and other college students.',
  'Only currently degree-pursuing students are eligible.',
  'Indian traditional attire is mandatory.',
  'Registration and payment must be completed through the official Google Form.',
  'Participants must report to the venue at the time communicated by the organisers.',
  'Vulgarity or inappropriate performances, costumes or content are strictly prohibited.',
  'The decision of the jury will be final and binding.',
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
    title: 'Registration & Department Outreach',
    date: 'Now Open',
    text: 'Register and submit bank transfer payment details exclusively through the official Google Form.',
  },
  {
    step: '02',
    status: 'Upcoming',
    title: 'Participant Submission & Shortlisting',
    date: 'Communicated by SAC',
    text: 'Department coordinators submit participant lists to SAC. Shortlisted entries receive briefing updates.',
  },
  {
    step: '03',
    status: 'Mandatory',
    title: 'Briefing & Rehearsals',
    date: 'Dates TBA',
    text: 'Shortlisted participants attend scheduled rehearsals, briefing sessions and stage coordination.',
  },
  {
    step: '04',
    status: 'Main Event',
    title: 'UTSAV 2027 Grand Showcase',
    date: '29 January 2027',
    text: 'Solo, Couple and Group ramp walk showcase, jury evaluation, exciting prizes and recognition.',
  },
]

export const COORDINATOR_GUIDE = [
  'Circulate the official UTSAV 2027 poster and Google Form link across all years in your department.',
  'Encourage participation across Solo, Couple and Group (7–9 members) entries.',
  'Remind students that payment details and proof are submitted only inside the official Google Form.',
  'Nominate a student coordinator from your department for registration and rehearsal coordination.',
]

export const FAQS = [
  {
    q: 'How do I register and pay?',
    a: 'All registrations and bank transfer payment details are submitted exclusively through the official UTSAV 2027 Google Form. You’ll need a Google account signed in to upload College ID card(s), payment screenshot, and optional music track.',
  },
  {
    q: 'Who is eligible to participate?',
    a: 'Open to JEC and other college students. Only currently degree-pursuing students are eligible. Indian traditional attire is mandatory.',
  },
  {
    q: 'What are the registration fees?',
    a: 'Solo – Rs.350, Couple – Rs.700, Group (7–9 members) – Rs.200 per head. Payment is accepted only through bank transfer inside the official Google Form.',
  },
  {
    q: 'When and where is UTSAV 2027?',
    a: 'UTSAV 2027 is scheduled for 29 January 2027. The exact venue and reporting time will be communicated by the Student Affairs Council (SAC).',
  },
  {
    q: 'Are rehearsals mandatory?',
    a: 'Yes. Shortlisted participants must attend the scheduled rehearsals and briefing sessions communicated by the organisers.',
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
    name: 'Mrs. Vidhya',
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
    name: 'Amritha Varshini M',
    initials: 'AV',
    phone: '+91 79040 75346',
    tel: '+917904075346',
    whatsapp: '917904075346',
  },
  {
    role: 'Event Coordinator',
    group: 'student',
    name: 'Mohitra Rupali',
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
