'use client';

import { Calendar, Clock, Heart, MapPin, Music } from 'lucide-react';
import { formatDotDate, formatTime12h, parseTimeline } from '@/lib/client-api';

export default function InvitationPreviewCard({ data }) {
  const bride = data.bride_name || 'Roshini';
  const groom = data.groom_name || 'Shaveen';
  const timeline = parseTimeline(data.timeline || data.timeline_json);

  return (
    <div className="rounded-3xl overflow-hidden border border-[#E8A0AE]/50 bg-[#FFF9F5] shadow-lg">
      <div className="relative h-56 bg-gradient-to-br from-[#762D46] via-[#9D4361] to-[#E8A0AE] overflow-hidden">
        {data.cover_photo_url ? (
          <img
            src={data.cover_photo_url}
            alt={`${bride} & ${groom}`}
            className="w-full h-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#3B1E28]/85 via-[#3B1E28]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-center text-white">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#EFE1C4] mb-1">
            YOU&apos;RE CORDIALLY INVITED · THE WEDDING OF
          </p>
          <h3 className="font-serif text-3xl font-bold tracking-wide">
            {bride} <span className="text-[#E8A0AE] italic font-normal">&amp;</span> {groom}
          </h3>
        </div>
      </div>

      <div className="p-6 text-center space-y-4">
        {(data.bride_parents || data.groom_parents) && (
          <div className="text-xs text-[#762D46]/80 space-y-1">
            {data.bride_parents && (
              <p>
                <span className="block text-[10px] uppercase tracking-wider text-[#D6B77A]">
                  Beloved Daughter of
                </span>
                {data.bride_parents}
              </p>
            )}
            {data.groom_parents && (
              <p>
                <span className="block text-[10px] uppercase tracking-wider text-[#D6B77A]">
                  Beloved Son of
                </span>
                {data.groom_parents}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 text-[#D6B77A]">
          <span className="h-px w-10 bg-[#D6B77A]/50" />
          <Heart className="w-4 h-4 fill-[#E8A0AE] text-[#762D46]" />
          <span className="h-px w-10 bg-[#D6B77A]/50" />
        </div>

        <div className="rounded-2xl bg-white border border-[#F8E8EC] p-4 space-y-2 text-xs text-[#3B1E28]">
          <div className="flex items-center justify-center gap-2 font-semibold text-[#762D46]">
            <Calendar className="w-3.5 h-3.5 text-[#E8A0AE]" />
            <span>
              {formatDotDate(data.wedding_date)}
              {data.wedding_time ? ` · From ${formatTime12h(data.wedding_time)}` : ''}
              {data.wedding_end_time ? ` To ${formatTime12h(data.wedding_end_time)}` : ''}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2 text-[#5B3644]">
            <MapPin className="w-3.5 h-3.5 text-[#E8A0AE] shrink-0" />
            <span>
              {data.venue_name || 'Wedding Venue'}
              {data.venue_address ? `, ${data.venue_address}` : ''}
            </span>
          </div>
          {timeline.length > 0 && (
            <div className="flex items-center justify-center gap-1.5 text-[#762D46]/70 pt-1">
              <Clock className="w-3.5 h-3.5 text-[#D6B77A]" />
              <span>{timeline.length} Wedding Timeline events</span>
            </div>
          )}
          {data.music_url && (
            <div className="flex items-center justify-center gap-1.5 text-[#D6B77A] pt-1">
              <Music className="w-3.5 h-3.5" />
              <span>{data.music_title || 'Background Music Attached'}</span>
            </div>
          )}
        </div>

        <p className="text-sm text-[#5B3644] leading-relaxed italic font-serif">
          “{data.invitation_message || 'Joyfully invite you to share in their happiness.'}”
        </p>

        {data.rsvp_deadline && (
          <p className="text-[11px] text-[#762D46]/70">RSVP by {data.rsvp_deadline}</p>
        )}
      </div>
    </div>
  );
}
