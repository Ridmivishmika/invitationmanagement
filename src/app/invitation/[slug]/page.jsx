'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { MapPin, Heart, Music, Pause, CheckCircle2, ChevronDown, X } from 'lucide-react';
import {
  apiRequest,
  buildGoogleCalendarUrl,
  formatDotDate,
  formatTime12h,
  getAppleCalendarUrl,
  parseTimeline,
} from '@/lib/client-api';
import CountdownTimer from '@/components/CountdownTimer';

const DEFAULT_VENUE_PHOTO =
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80';

function GoldOrnament() {
  return (
    <div className="flex items-center justify-center py-2">
      <svg
        width="170"
        height="24"
        viewBox="0 0 170 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#C89D48]"
      >
        <line
          x1="6"
          y1="16"
          x2="62"
          y2="16"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />
        <line
          x1="108"
          y1="16"
          x2="164"
          y2="16"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />
        <path
          d="M85 4C87.5 8 90 10.5 90 13C90 15.5 87.5 17 85 17C82.5 17 80 15.5 80 13C80 10.5 82.5 8 85 4Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M79 14C75 11 70 11 67 14C70 16 74 16 79 14Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M91 14C95 11 100 11 103 14C100 16 96 16 91 14Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="85" cy="19.5" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
}

export default function PublicInvitationPage() {
  const { slug } = useParams();
  const searchParams = useSearchParams();
  const queryToken = searchParams.get('guest') || '';
  const queryToName = searchParams.get('to') || '';

  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [opened, setOpened] = useState(false);
  const [openingAnim, setOpeningAnim] = useState(false);
  const [showRsvpForm, setShowRsvpForm] = useState(false);

  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const detailsSectionRef = useRef(null);
  const [rsvpToken, setRsvpToken] = useState(queryToken);
  const [guestName, setGuestName] = useState(queryToName);
  const [rsvpStatus, setRsvpStatus] = useState('Accepted');
  const [attendeesCount, setAttendeesCount] = useState(1);
  const [side, setSide] = useState('Bride');
  const [mealPreference, setMealPreference] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpError, setRsvpError] = useState('');

  useEffect(() => {
    const savedToken =
      typeof window !== 'undefined' ? localStorage.getItem(`amorea_rsvp_${slug}`) || '' : '';
    const activeToken = queryToken || savedToken;
    setRsvpToken(activeToken);

    const qs = activeToken ? `?guest=${encodeURIComponent(activeToken)}` : '';
    apiRequest(`/api/public/invitations/${encodeURIComponent(slug)}${qs}`)
      .then((res) => {
        setInvitation(res.invitation);
        if (res.guest) {
          setGuestName(res.guest.name || '');
          setRsvpStatus(res.guest.rsvp_status === 'Pending' ? 'Accepted' : res.guest.rsvp_status);
          setAttendeesCount(res.guest.attendees_count || 1);
          setSide(res.guest.side || 'Bride');
          setMealPreference(res.guest.meal_preference || '');
          setSpecialRequests(res.guest.special_requests || '');
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug, queryToken]);

  const handleOpenEnvelope = () => {
    setOpeningAnim(true);
    if (audioRef.current && invitation?.music_url) {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
    setTimeout(() => {
      setOpened(true);
    }, 550);
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    setRsvpError('');
    setRsvpMessage('');
    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/public/invitations/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: JSON.stringify({
          guest_name: guestName,
          rsvp_status: rsvpStatus,
          attendees_count: attendeesCount,
          meal_preference: mealPreference,
          special_requests: specialRequests,
          rsvp_token: rsvpToken || undefined,
          side,
        }),
      });
      if (res.guest?.rsvp_token) {
        setRsvpToken(res.guest.rsvp_token);
        localStorage.setItem(`amorea_rsvp_${slug}`, res.guest.rsvp_token);
      }
      setRsvpMessage(res.message || 'Thank you! Your RSVP has been recorded.');
    } catch (err) {
      setRsvpError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const silkBackdropStyle = {
    backgroundColor: '#EADBC8',
    backgroundImage: `
      radial-gradient(ellipse 80% 60% at 15% 20%, rgba(255, 250, 242, 0.92) 0%, transparent 55%),
      radial-gradient(ellipse 70% 70% at 85% 25%, rgba(214, 183, 122, 0.45) 0%, transparent 55%),
      radial-gradient(ellipse 65% 60% at 20% 80%, rgba(200, 157, 72, 0.35) 0%, transparent 55%),
      radial-gradient(ellipse 80% 70% at 85% 85%, rgba(255, 246, 232, 0.85) 0%, transparent 60%),
      linear-gradient(135deg, #F6ECDC 0%, #E7D2B5 38%, #F3E5D0 68%, #DFC39D 100%)
    `,
    backgroundAttachment: 'fixed',
  };

  if (loading) {
    return (
      <div style={silkBackdropStyle} className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <Heart className="w-10 h-10 text-[#762D46] fill-[#E8A0AE] mx-auto animate-pulse" />
          <p className="font-serif text-2xl text-[#762D46]">Preparing your invitation...</p>
        </div>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div style={silkBackdropStyle} className="min-h-screen flex items-center justify-center p-6">
        <div className="romantic-card max-w-md w-full p-8 text-center space-y-3">
          <Heart className="w-10 h-10 text-[#E8A0AE] mx-auto" />
          <h1 className="font-serif text-3xl font-bold text-[#762D46]">Invitation Unavailable</h1>
          <p className="text-sm text-[#762D46]/75">
            {error || 'This wedding invitation could not be found or is not yet published.'}
          </p>
        </div>
      </div>
    );
  }

  const timeline = parseTimeline(invitation.timeline);
  const displayGuestName = rsvpToken || queryToName ? guestName : '';
  const venuePhoto = invitation.venue_photo_url || DEFAULT_VENUE_PHOTO;
  const bottomPhoto = invitation.secondary_photo_url || invitation.cover_photo_url;

  const luxuryPatternSvg = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
      <g fill="none" stroke="#9E7628" stroke-width="0.6" stroke-opacity="0.09">
        <path d="M70 58 L76 70 L70 82 L64 70 Z" />
        <circle cx="70" cy="70" r="1.4" fill="#9E7628" fill-opacity="0.1" stroke="none" />
        <circle cx="0" cy="0" r="1.2" fill="#9E7628" fill-opacity="0.08" stroke="none" />
        <circle cx="140" cy="0" r="1.2" fill="#9E7628" fill-opacity="0.08" stroke="none" />
        <circle cx="0" cy="140" r="1.2" fill="#9E7628" fill-opacity="0.08" stroke="none" />
        <circle cx="140" cy="140" r="1.2" fill="#9E7628" fill-opacity="0.08" stroke="none" />
      </g>
    </svg>
  `);

  return (
    <div style={silkBackdropStyle} className="relative min-h-screen flex justify-center">
      {/* Subtle Luxury Gold Shimmer Pattern Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,${luxuryPatternSvg}")`,
          backgroundRepeat: 'repeat',
          backgroundSize: '140px 140px',
        }}
      />
      {invitation.music_url && <audio ref={audioRef} src={invitation.music_url} loop />}

      {!opened ? (
        <div
          className={`relative z-10 w-full max-w-[440px] min-h-screen bg-[#EFECE6] border-x border-[#D6B77A]/40 shadow-[0_20px_70px_rgba(91,64,45,0.28)] overflow-hidden flex flex-col items-center justify-center transition-all duration-700 ${
            openingAnim ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
        >
          <div
            className="absolute inset-x-0 top-0 h-[54%] bg-gradient-to-b from-[#FAF8F4] to-[#F0EDE7] shadow-md"
            style={{ clipPath: 'polygon(0 0, 100% 0, 50% 96%)' }}
          />
          <div
            className="absolute inset-0 bg-[#E5E1D8]/60 pointer-events-none"
            style={{ clipPath: 'polygon(0 0, 50% 52%, 0 100%)' }}
          />
          <div
            className="absolute inset-0 bg-[#E2DDD4]/60 pointer-events-none"
            style={{ clipPath: 'polygon(100% 0, 50% 52%, 100% 100%)' }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-[#E8E4DC] to-[#F3F0EA]"
            style={{ clipPath: 'polygon(0 100%, 50% 4%, 100% 100%)' }}
          />

          <div className="relative z-10 flex flex-col items-center mt-8">
            <button
              type="button"
              onClick={handleOpenEnvelope}
              aria-label="Tap the seal to open invitation"
              className="group relative w-24 h-24 rounded-full bg-gradient-to-br from-[#F3EAE0] via-[#DDD0C0] to-[#BFA992] shadow-[0_12px_28px_rgba(91,64,45,0.28)] border-2 border-[#FFF8F0]/70 flex items-center justify-center transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <div className="w-18 h-18 rounded-full border border-[#A8927B]/50 bg-gradient-to-tl from-[#E9DFD3] to-[#D4C3B0] flex items-center justify-center shadow-inner">
                <Heart className="w-7 h-7 text-[#8B6F56] group-hover:scale-110 transition-transform" />
              </div>
            </button>

            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="mt-10 font-serif text-xs sm:text-sm tracking-[0.28em] uppercase text-[#8B7D70] hover:text-[#762D46] transition-colors cursor-pointer"
            >
              TAP THE SEAL TO OPEN
            </button>

            {displayGuestName && (
              <p className="mt-3 font-serif italic text-lg text-[#762D46]">
                For {displayGuestName}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-[440px] min-h-screen bg-[#F9F5EE] border-x border-[#D6B77A]/40 shadow-[0_20px_70px_rgba(91,64,45,0.28)] overflow-x-hidden">
          {invitation.music_url && (
            <button
              onClick={toggleMusic}
              title={playing ? 'Pause Music' : 'Play Music'}
              className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full bg-[#241E1A] text-[#EFE1C4] shadow-xl hover:bg-[#762D46] transition-all flex items-center justify-center cursor-pointer"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Music className="w-4 h-4" />}
            </button>
          )}

          <section className="relative h-[88vh] min-h-[540px] flex flex-col items-center justify-between text-center text-white overflow-hidden bg-gradient-to-br from-[#762D46] via-[#8E3A57] to-[#C06C84]">
            {invitation.cover_photo_url && (
              <img
                src={invitation.cover_photo_url}
                alt={invitation.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#2A181F]/40 via-[#2A181F]/30 to-[#2A181F]/65" />

            <div />

            <div className="relative z-10 px-6">
              <h1 className="font-serif text-2xl sm:text-3xl tracking-[0.28em] uppercase font-medium leading-relaxed drop-shadow-md">
                YOU&apos;RE CORDIALLY
                <br />
                INVITED
              </h1>
            </div>

            <button
              type="button"
              onClick={() => detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="relative z-10 pb-8 flex flex-col items-center gap-1 text-white/90 hover:text-white cursor-pointer"
            >
              <span className="text-[10px] tracking-[0.35em] uppercase">SCROLL</span>
              <ChevronDown className="w-4 h-4 animate-bounce" />
            </button>
          </section>

          <div ref={detailsSectionRef} className="relative overflow-hidden">
            {invitation.cover_photo_url && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-[0.13]"
                style={{
                  backgroundImage: `url(${invitation.cover_photo_url})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundAttachment: 'fixed',
                }}
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#F9F5EE]/75 pointer-events-none"
            />

            <div className="relative z-10 px-7 py-12 text-center space-y-10">
              <div className="inline-flex items-center justify-center py-1 select-none">
                <span
                  className="font-serif text-6xl font-bold tracking-tight bg-gradient-to-br from-[#F3DC99] via-[#C89D48] to-[#9E7628] bg-clip-text text-transparent drop-shadow-[0_2px_6px_rgba(158,118,40,0.28)]"
                  style={{ marginRight: '-0.12em' }}
                >
                  {(invitation.bride_name?.[0] || 'R').toUpperCase()}
                </span>
                <span className="font-serif text-6xl font-bold italic bg-gradient-to-tr from-[#E9CB7A] via-[#C4963D] to-[#8F6820] bg-clip-text text-transparent drop-shadow-[0_2px_6px_rgba(158,118,40,0.28)] translate-y-2">
                  {(invitation.groom_name?.[0] || 'S').toUpperCase()}
                </span>
              </div>

              <div className="space-y-2.5">
                <p className="font-serif text-2xl text-[#2E2622] tracking-wide">The Wedding of</p>
                <div className="flex items-center justify-center gap-3 text-[#C89D48]">
                  <span className="h-px w-16 bg-[#C89D48]/60" />
                  <Heart className="w-3 h-3 fill-[#C89D48] text-[#C89D48]" />
                  <span className="h-px w-16 bg-[#C89D48]/60" />
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <h2 className="font-serif text-4xl font-medium text-[#1E1A17]">
                    {invitation.bride_name}
                  </h2>
                  {invitation.bride_parents && (
                    <p className="font-serif text-sm text-[#4A403A] mt-1.5 leading-relaxed">
                      <span className="block italic text-xs text-[#6E6159]">
                        Beloved Daughter of
                      </span>
                      {invitation.bride_parents}
                    </p>
                  )}
                </div>

                <div className="font-serif text-3xl italic text-[#1E1A17]">&amp;</div>

                <div>
                  <h2 className="font-serif text-4xl font-medium text-[#1E1A17]">
                    {invitation.groom_name}
                  </h2>
                  {invitation.groom_parents && (
                    <p className="font-serif text-sm text-[#4A403A] mt-1.5 leading-relaxed">
                      <span className="block italic text-xs text-[#6E6159]">Beloved Son of</span>
                      {invitation.groom_parents}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-3 pt-2 font-serif text-[#1E1A17]">
                <p className="text-xs italic text-[#5B4E46]">on</p>
                <p className="text-2xl sm:text-3xl tracking-wide">
                  {formatDotDate(invitation.wedding_date)}
                </p>
                <div className="space-y-1 pt-1">
                  <p className="text-xs italic text-[#5B4E46]">From</p>
                  <p className="text-xl tracking-wide">
                    {formatTime12h(invitation.wedding_time)}
                  </p>
                  {invitation.wedding_end_time && (
                    <>
                      <p className="text-xs italic text-[#5B4E46]">To</p>
                      <p className="text-xl tracking-wide">
                        {formatTime12h(invitation.wedding_end_time)}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="space-y-1 font-serif text-[#1E1A17]">
                  <p className="text-xs italic text-[#5B4E46]">At</p>
                  <h3 className="text-2xl sm:text-3xl tracking-wide">{invitation.venue_name}</h3>
                </div>

                <div className="relative mx-auto max-w-[300px] overflow-hidden rounded-tr-[115px] shadow-md">
                  <img
                    src={venuePhoto}
                    alt={invitation.venue_name}
                    className="w-full h-72 object-cover"
                  />
                  {invitation.google_maps_url && (
                    <a
                      href={invitation.google_maps_url}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EFECE6]/95 backdrop-blur-xs text-[#1E1A17] text-xs font-serif tracking-wide shadow-md hover:bg-white transition-colors whitespace-nowrap"
                    >
                      <MapPin className="w-3.5 h-3.5 fill-[#1E1A17] text-white" />
                      Get the Direction
                    </a>
                  )}
                </div>

                {invitation.venue_address && (
                  <p className="font-serif text-sm text-[#4A403A]">{invitation.venue_address}</p>
                )}
              </div>

              <GoldOrnament />

              <div className="space-y-4">
                <div className="font-serif text-[#1E1A17] space-y-1">
                  <p className="text-2xl">Time left until</p>
                  <p className="text-2xl">The Wedding</p>
                </div>
                <CountdownTimer
                  date={invitation.wedding_date}
                  time={invitation.wedding_time}
                  variant="minimal"
                />
              </div>

              {(Boolean(invitation.enable_google_calendar) ||
                Boolean(invitation.enable_apple_calendar)) && (
                <div className="space-y-4 pt-2">
                  <div className="font-serif text-2xl tracking-[0.22em] text-[#1E1A17] leading-snug">
                    SAVE
                    <br />
                    OUR
                    <br />
                    DATE
                  </div>
                  <div className="flex flex-col items-center gap-3">
                    {Boolean(invitation.enable_google_calendar) && (
                      <a
                        href={buildGoogleCalendarUrl(invitation)}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full max-w-[270px] inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full bg-[#0F0F0F] text-white text-xs font-medium hover:bg-[#2B2B2B] transition-colors shadow-sm"
                      >
                        <span className="font-bold text-sm">G</span>
                        Add to Google Calendar
                      </a>
                    )}
                    {Boolean(invitation.enable_apple_calendar) && (
                      <a
                        href={getAppleCalendarUrl(invitation.slug)}
                        download={`${invitation.slug}.ics`}
                        className="w-full max-w-[270px] inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full bg-[#0F0F0F] text-white text-xs font-medium hover:bg-[#2B2B2B] transition-colors shadow-sm"
                      >
                        <span className="text-sm leading-none"></span>
                        Add to Apple Calendar
                      </a>
                    )}
                  </div>
                </div>
              )}

              {timeline.length > 0 && (
                <div className="space-y-6 pt-4">
                  <h2 className="font-serif text-3xl text-[#1E1A17]">Wedding Timeline</h2>

                  <div className="relative py-4">
                    <div className="absolute left-1/2 -translate-x-1/2 top-2 bottom-2 w-px bg-[#9E7628]/55" />
                    <div className="absolute left-1/2 -translate-x-1/2 top-1 w-2.5 h-2.5 rotate-45 bg-[#9E7628]" />
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-0 text-[#9E7628]">
                      <Heart className="w-3.5 h-3.5 fill-[#9E7628]" />
                    </div>

                    <div className="space-y-6 pt-4 pb-5">
                      {timeline.map((item, idx) => {
                        const isLeft = idx % 2 === 0;
                        return (
                          <div key={idx} className="grid grid-cols-2 items-start">
                            {isLeft ? (
                              <>
                                <div className="pr-4 text-left relative">
                                  <div className="flex items-center">
                                    <h3 className="font-serif text-xs font-semibold uppercase tracking-wider text-[#1E1A17]">
                                      {item.title}
                                    </h3>
                                    <span className="flex-1 h-px bg-[#9E7628]/60 ml-2 -mr-4" />
                                  </div>
                                  {item.description && (
                                    <p className="font-serif text-xs text-[#4A403A] mt-1 leading-relaxed">
                                      {item.description}
                                    </p>
                                  )}
                                  <p className="font-serif italic font-bold text-xs text-[#1E1A17] mt-1.5">
                                    {item.time}
                                  </p>
                                </div>
                                <div />
                              </>
                            ) : (
                              <>
                                <div />
                                <div className="pl-4 text-right relative">
                                  <div className="flex items-center justify-end">
                                    <span className="flex-1 h-px bg-[#9E7628]/60 mr-2 -ml-4" />
                                    <h3 className="font-serif text-xs font-semibold uppercase tracking-wider text-[#1E1A17]">
                                      {item.title}
                                    </h3>
                                  </div>
                                  {item.description && (
                                    <p className="font-serif text-xs text-[#4A403A] mt-1 leading-relaxed">
                                      {item.description}
                                    </p>
                                  )}
                                  <p className="font-serif italic font-bold text-xs text-[#1E1A17] mt-1.5">
                                    {item.time}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <GoldOrnament />

              <div className="space-y-4">
                <p className="font-serif text-xl text-[#1E1A17]">Together with their family</p>
                <p className="font-serif text-sm text-[#4A403A] leading-relaxed max-w-xs mx-auto">
                  {invitation.invitation_message}
                </p>

                {displayGuestName && (
                  <p className="font-serif text-lg sm:text-xl font-bold uppercase tracking-wider text-[#1E1A17] pt-3">
                    {displayGuestName}
                  </p>
                )}

                <div className="pt-3 space-y-1 font-serif text-[#1E1A17]">
                  <p className="text-lg">Please</p>
                  <h2 className="text-4xl tracking-wider">RSVP</h2>
                  {invitation.rsvp_deadline && (
                    <p className="text-xs text-[#4A403A] pt-1">
                      Please confirm your presence by {invitation.rsvp_deadline}
                    </p>
                  )}
                </div>

                {!showRsvpForm && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setShowRsvpForm(true)}
                      className="px-10 py-3.5 rounded-full bg-[#0F0F0F] text-white text-xs tracking-[0.25em] uppercase font-medium hover:bg-[#2B2B2B] transition-colors shadow-md cursor-pointer"
                    >
                      RSVP NOW
                    </button>
                  </div>
                )}

                {showRsvpForm && (
                  <div className="mt-4 p-5 rounded-3xl bg-white/95 border border-[#E8A0AE]/50 shadow-lg text-left space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-bold text-[#762D46]">
                        Confirm Attendance
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowRsvpForm(false)}
                        className="p-1 rounded-lg text-[#762D46] hover:bg-[#F8E8EC] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {rsvpMessage && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{rsvpMessage}</span>
                      </div>
                    )}

                    {rsvpError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                        {rsvpError}
                      </div>
                    )}

                    <form onSubmit={handleRsvpSubmit} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1">
                          Your Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Enter your name"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8A0AE]/60 bg-[#FFF9F5]/50 text-sm focus:outline-none focus:border-[#762D46]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1">
                          Attendance *
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { value: 'Accepted', label: 'Accept' },
                            { value: 'Maybe', label: 'Maybe' },
                            { value: 'Declined', label: 'Decline' },
                          ].map((opt) => (
                            <button
                              type="button"
                              key={opt.value}
                              onClick={() => setRsvpStatus(opt.value)}
                              className={`py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                rsvpStatus === opt.value
                                  ? 'bg-[#762D46] text-white border-[#762D46]'
                                  : 'bg-white text-[#762D46] border-[#E8A0AE]/60 hover:bg-[#F8E8EC]/60'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1">
                            Attendees
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={attendeesCount}
                            onChange={(e) => setAttendeesCount(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/60 bg-[#FFF9F5]/50 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1">
                            Guest Side
                          </label>
                          <select
                            value={side}
                            onChange={(e) => setSide(e.target.value)}
                            disabled={Boolean(rsvpToken)}
                            className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/60 bg-[#FFF9F5]/50 text-sm disabled:opacity-70"
                          >
                            <option value="Bride">{invitation.bride_name}&apos;s Side</option>
                            <option value="Groom">{invitation.groom_name}&apos;s Side</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1">
                          Meal Preference (Optional)
                        </label>
                        <input
                          type="text"
                          value={mealPreference}
                          onChange={(e) => setMealPreference(e.target.value)}
                          placeholder="Vegetarian, Vegan, Seafood..."
                          className="w-full px-3.5 py-2 rounded-xl border border-[#E8A0AE]/60 bg-[#FFF9F5]/50 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1">
                          Special Requests (Optional)
                        </label>
                        <textarea
                          rows={2}
                          value={specialRequests}
                          onChange={(e) => setSpecialRequests(e.target.value)}
                          placeholder="Dietary notes or warm wishes..."
                          className="w-full px-3.5 py-2 rounded-xl border border-[#E8A0AE]/60 bg-[#FFF9F5]/50 text-sm"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3 rounded-full bg-[#0F0F0F] text-white font-semibold text-xs tracking-widest uppercase hover:bg-[#2B2B2B] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {submitting ? 'Submitting...' : rsvpToken ? 'Update My RSVP' : 'Submit RSVP'}
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {bottomPhoto && (
                <div className="pt-2">
                  <div className="mx-auto max-w-[300px] overflow-hidden rounded-bl-[100px] rounded-br-[100px] shadow-md">
                    <img
                      src={bottomPhoto}
                      alt={`${invitation.bride_name} & ${invitation.groom_name}`}
                      className="w-full h-80 object-cover"
                    />
                  </div>
                </div>
              )}

              <footer className="pt-2 text-[10px] uppercase tracking-[0.25em] text-[#6E6159]">
                WITH LOVE OF {invitation.crafted_by || 'Roshini & Shaveen'}
              </footer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
