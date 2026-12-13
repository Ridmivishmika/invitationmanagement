import mongoose from 'mongoose';

const GuestSchema = new mongoose.Schema(
  {
    invitation_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Invitation',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Family', trim: true },
    side: { type: String, enum: ['Bride', 'Groom'], default: 'Bride' },
    attendees_count: { type: Number, default: 1, min: 1, max: 20 },
    invitation_status: { type: String, enum: ['Not Sent', 'Sent'], default: 'Not Sent' },
    rsvp_status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Declined', 'Maybe'],
      default: 'Pending',
    },
    rsvp_token: { type: String, required: true, unique: true },
    meal_preference: { type: String, default: '' },
    special_requests: { type: String, default: '' },
    responded_at: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Guest || mongoose.model('Guest', GuestSchema);
