import bcrypt from 'bcryptjs';
import User from '../models/User';
import Invitation from '../models/Invitation';

export const DEFAULT_TIMELINE = [
  {
    title: 'REGISTRATION',
    time: '08:45 AM',
    description:
      'The day begins with the beginning of forever, making our love official, surrounded by those who mean the most to us.',
  },
  {
    title: 'PORUWA CEREMONY',
    time: '09:55 AM',
    description: 'A beautiful celebration of love, tradition and two souls united as one.',
  },
  {
    title: 'COCKTAIL HOUR',
    time: '11:30 AM',
    description: 'Raise a glass, enjoy delightful refreshments and share in our happiness.',
  },
  {
    title: 'WEDDING LUNCH',
    time: '12:15 PM',
    description: 'A delightful wedding feast served with love, laughter and cherished company.',
  },
  {
    title: 'PARTY CELEBRATION',
    time: '01:30 PM',
    description: 'Music, dancing and joyful moments as we celebrate the beginning of our forever.',
  },
  {
    title: "NEWLYWEDS' DEPARTURE",
    time: '03:45 PM',
    description: 'As the celebrations come to an end, our beautiful journey together begins.',
  },
];

export async function ensureSeeded() {
  const existing = await User.findOne().lean();
  if (existing) return;

  const passwordHash = bcrypt.hashSync('wedding2026', 10);
  const user = await User.create({
    name: 'Roshini & Shaveen',
    email: 'roshini.shaveen@amorea.wed',
    password_hash: passwordHash,
    role: 'couple',
  });

  await Invitation.create({
    user_id: user._id,
    slug: 'roshini-and-shaveen',
    title: 'Roshini & Shaveen Homecoming',
    bride_name: 'Roshini',
    groom_name: 'Shaveen',
    bride_parents: 'Mr. Dahanaka & Mrs. Randunu Pathirana',
    groom_parents: 'Mr. Bandara & Mrs. Fernando',
    wedding_date: '2027-02-14',
    wedding_time: '08:30',
    wedding_end_time: '15:30',
    venue_name: 'Asliya Golden Cassandra',
    venue_address: 'Dambokka, Kurunegala',
    google_maps_url: 'https://maps.app.goo.gl/6RBH2JBoTZS2jyiE8?g_st=iw',
    invitation_message:
      'Joyfully invite you to share in their happiness as their children unite in marriage.',
    rsvp_deadline: '14th January 2027',
    crafted_by: 'Roshini & Shaveen',
    timeline: DEFAULT_TIMELINE,
    cover_photo_url:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80',
    venue_photo_url: '',
    secondary_photo_url: '',
    music_url: '',
    music_title: 'Romantic Piano Serenade',
    status: 'published',
    enable_google_calendar: true,
    enable_apple_calendar: true,
  });
}
