import mongoose from 'mongoose';

const TimelineItemSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    time: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const InvitationSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    bride_name: { type: String, required: true, trim: true },
    groom_name: { type: String, required: true, trim: true },
    bride_parents: { type: String, default: '' },
    groom_parents: { type: String, default: '' },
    wedding_date: { type: String, required: true },
    wedding_time: { type: String, required: true },
    wedding_end_time: { type: String, default: '15:30' },
    venue_name: { type: String, required: true, trim: true },
    venue_address: { type: String, default: '' },
    google_maps_url: { type: String, default: '' },
    invitation_message: { type: String, default: '' },
    rsvp_deadline: { type: String, default: '14th January 2027' },
    crafted_by: { type: String, default: 'Roshini & Shaveen' },
    timeline: { type: [TimelineItemSchema], default: [] },
    cover_photo_url: { type: String, default: '' },
    venue_photo_url: { type: String, default: '' },
    secondary_photo_url: { type: String, default: '' },
    music_url: { type: String, default: '' },
    music_title: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    enable_google_calendar: { type: Boolean, default: true },
    enable_apple_calendar: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Invitation || mongoose.model('Invitation', InvitationSchema);
