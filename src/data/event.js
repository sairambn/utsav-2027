// Official event content for UTSAV 2027, aligned with the Student Affairs Council (SAC)
// Participant Registration & Competition Guidelines.
// Edit this file to update dates, venue, deadlines, coordinator contacts, or schedule times.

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
  registrationDeadline: null,
  deadlineLabel: 'To be announced by SAC',
  feeLabel: 'Solo ₹350 · Couple ₹700 · Group (7–9) ₹200/head',
}

export const FEES = {
  solo: 350,
  couple: 700,
  groupPerHead: 200,
  groupMin: 7,
  groupMax: 9,
}

export const PAYMENT = {
  warning: 'Kindly verify the official bank details before making your payment.',
  accountName: 'JEPPIAAR ENGINEERING COLLEGE STUDENT AND STAFF DEVELOPMENT',
  accountNumber: '6446067668',
  ifsc: 'IDIB000J037',
}

// mode: 'individual' (1 only), 'pair' (exact 2), 'both' (solo 1 OR group of 7–9)
export const CATEGORIES = [
  {
    id: 'mr-ms-utsav',
    number: '01',
    title: 'Mr. & Ms. UTSAV',
    text: 'Individual participation celebrating confidence, personality and traditional presentation.',
    focus: ['Confidence', 'Personality', 'Traditional presentation'],
    mode: 'individual',
    min: 1,
    max: 1,
  },
  {
    id: 'traditional-ramp-walk',
    number: '02',
    title: 'Traditional Ramp Walk',
    text: 'Graceful traditional attire, commanding stage presence and polished walking style.',
    focus: ['Traditional attire', 'Stage presence', 'Walking style'],
    mode: 'both',
    min: 1,
    teamMin: 7,
    max: 9,
  },
  {
    id: 'ethnic-fashion-show',
    number: '03',
    title: 'Ethnic Fashion Show',
    text: 'Creative ethnic silhouettes, thoughtful styling and coordinated stage presentation.',
    focus: ['Creative ethnic outfits', 'Coordinated presentation', 'Styling'],
    mode: 'both',
    min: 1,
    teamMin: 7,
    max: 9,
  },
  {
    id: 'best-traditional-couple',
    number: '04',
    title: 'Best Traditional Couple',
    text: 'One pair in harmonious traditional attire showcasing chemistry and coordination.',
    focus: ['Traditional attire', 'Pair coordination', 'Presentation'],
    mode: 'pair',
    min: 2,
    max: 2,
  },
  {
    id: 'cultural-costume',
    number: '05',
    title: 'Cultural Costume Competition',
    text: 'Represent an Indian state, region or heritage identity through authentic costume.',
    focus: ['State or region authenticity', 'Costume craftsmanship', 'Cultural identity'],
    mode: 'both',
    min: 1,
    teamMin: 7,
    max: 9,
  },
  {
    id: 'regional-showcase',
    number: '06',
    title: 'Regional Traditional Showcase',
    text: 'Bring regional traditions, folk dance or customs alive on the main stage.',
    focus: ['Regional culture & customs', 'Traditional dance / portrayal', 'Storytelling'],
    mode: 'both',
    min: 1,
    teamMin: 7,
    max: 9,
  },
]

export const WHY_PARTICIPATE = [
  { title: 'Showcase Talent & Creativity', text: 'Bring your styling, artistry and cultural expression to the main stage.' },
  { title: 'Represent Your Department', text: 'Walk with pride for your department across six flagship competitions.' },
  { title: 'Confidence & Stage Presence', text: 'Build poise, personality and presence in front of a live audience.' },
  { title: 'Celebrate Indian Heritage', text: 'Honour India’s states, costumes, dances and traditions under the spotlight.' },
]

export const RULES = [
  'Registration must be completed within the deadline announced by the SAC team.',
  'Participants must report to the venue at the time communicated by the organisers.',
  'Traditional and culturally appropriate costumes are encouraged.',
  'Vulgarity or inappropriate performances, costumes or content are strictly prohibited.',
  'Participants must follow stage instructions and maintain discipline throughout the event.',
  'The decision of the jury will be final and binding.',
  'Further event details will be communicated to registered participants.',
]

export const JUDGING_FOCUS = [
  { title: 'Traditional & Cultural Attire', text: 'Authenticity, craftsmanship and cultural appropriateness of costume and styling.' },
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
    text: 'Students across all departments register online or coordinate with their department representatives.',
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
    text: 'Six cultural ramp walk competitions, jury evaluation, exciting prizes and recognition.',
  },
]

export const COORDINATOR_GUIDE = [
  'Circulate the UTSAV 2027 announcement to students across all years in your department.',
  'Encourage maximum participation across all six competition categories.',
  'Identify interested students and submit their complete participant details to SAC within the deadline.',
  'Nominate a student coordinator from your department for registration and rehearsal coordination.',
]

export const FAQS = [
  {
    q: 'When and where is UTSAV 2027?',
    a: 'UTSAV 2027 is scheduled for 29 January 2027. The exact venue and reporting time will be communicated by the Student Affairs Council (SAC).',
  },
  {
    q: 'What are the six competition categories?',
    a: 'Mr. & Ms. UTSAV, Traditional Ramp Walk, Ethnic Fashion Show, Best Traditional Couple, Cultural Costume Competition and Regional Traditional Showcase.',
  },
  {
    q: 'How do I register for a category?',
    a: 'Register directly on this website using the Register page — you’ll get an instant digital entry pass with a Reference ID. You can also coordinate through your department representative.',
  },
  {
    q: 'Can I participate individually or as a group?',
    a: 'Mr. & Ms. UTSAV is strictly Solo (1) and Best Traditional Couple is one Pair (2). The other four categories accept either Solo (1) or Group (7–9 participants, including the team leader).',
  },
  {
    q: 'What is the registration fee and how do I pay?',
    a: 'Solo is ₹350, Couple (2) is ₹700 per pair, and Group (7–9) is ₹200 per head (₹1,400–₹1,800). Official bank details with one-click copy buttons and optional screenshot upload appear on the Register page.',
  },
  {
    q: 'What costume rules apply?',
    a: 'Traditional and culturally appropriate costumes are encouraged. Vulgarity or inappropriate performances, costumes or content are strictly prohibited.',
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

export const DEPARTMENTS = [
  'CSE',
  'IT',
  'AI & DS',
  'CSBS',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
  'Biotechnology',
  'Other',
]

export const YEARS = ['I', 'II', 'III', 'IV']

export function categoryModeLabel(category) {
  if (!category) return ''
  if (category.mode === 'individual') return 'Solo · ₹350'
  if (category.mode === 'pair') return 'Couple (2) · ₹700'
  return `Solo ₹350 / Group (${category.teamMin || 7}–${category.max}) ₹200/head`
}

export function categoryFeeSummary(category) {
  if (!category) return ''
  if (category.mode === 'individual') return '₹350'
  if (category.mode === 'pair') return '₹700 / couple'
  return '₹350 solo · ₹200/head group'
}
