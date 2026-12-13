'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Save,
  Globe,
  Upload,
  Music,
  Image as ImageIcon,
  ArrowLeft,
  Calendar,
  MapPin,
  Heart,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import SidebarLayout from '@/components/SidebarLayout';
import InvitationPreviewCard from '@/components/InvitationPreviewCard';
import { apiRequest, parseTimeline } from '@/lib/client-api';
import { useAuth } from '@/context/AuthContext';

const defaultTimeline = [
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

const initialForm = {
  title: '',
  slug: '',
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
  timeline: defaultTimeline,
  cover_photo_url: '',
  venue_photo_url: '',
  secondary_photo_url: '',
  music_url: '',
  music_title: '',
  status: 'draft',
  enable_google_calendar: true,
  enable_apple_calendar: true,
};

function InvitationEditorContent() {
  const { id } = useParams();
  const router = useRouter();
  const { showToast } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    apiRequest(`/api/invitations/${id}`)
      .then((res) => {
        const inv = res.invitation;
        const parsedTimeline = parseTimeline(inv.timeline);
        setForm({
          ...inv,
          wedding_end_time: inv.wedding_end_time || '15:30',
          rsvp_deadline: inv.rsvp_deadline || '14th January 2027',
          crafted_by: inv.crafted_by || 'Roshini & Shaveen',
          timeline: parsedTimeline.length > 0 ? parsedTimeline : defaultTimeline,
          venue_photo_url: inv.venue_photo_url || '',
          secondary_photo_url: inv.secondary_photo_url || '',
          enable_google_calendar: Boolean(inv.enable_google_calendar),
          enable_apple_calendar: Boolean(inv.enable_apple_calendar),
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateTimelineItem = (idx, key, value) => {
    setForm((prev) => {
      const next = [...prev.timeline];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, timeline: next };
    });
  };

  const addTimelineItem = () => {
    setForm((prev) => ({
      ...prev,
      timeline: [...prev.timeline, { title: 'NEW EVENT', time: '04:00 PM', description: '' }],
    }));
  };

  const removeTimelineItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      timeline: prev.timeline.filter((_, i) => i !== idx),
    }));
  };

  const handleFileUpload = async (file, type) => {
    if (!file) return;
    const setter = type === 'music' ? setUploadingMusic : setUploadingPhoto;
    setter(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiRequest('/api/invitations/upload', {
        method: 'POST',
        body: fd,
      });
      if (type === 'photo') {
        updateField('cover_photo_url', res.url);
        showToast('Cover photo uploaded!');
      } else if (type === 'venue') {
        updateField('venue_photo_url', res.url);
        showToast('Venue photo uploaded!');
      } else if (type === 'secondary') {
        updateField('secondary_photo_url', res.url);
        showToast('Couple photo uploaded!');
      } else {
        updateField('music_url', res.url);
        if (!form.music_title) updateField('music_title', res.originalName);
        showToast('Background music uploaded!');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setter(false);
    }
  };

  const handleSave = async (targetStatus) => {
    setError('');
    if (
      !form.bride_name.trim() ||
      !form.groom_name.trim() ||
      !form.wedding_date ||
      !form.wedding_time ||
      !form.venue_name.trim()
    ) {
      setError('Please fill in Bride Name, Groom Name, Wedding Date, Time, and Venue.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        status: targetStatus || form.status,
      };
      await apiRequest(`/api/invitations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      showToast(
        payload.status === 'published'
          ? 'Invitation updated & published!'
          : 'Invitation draft saved!'
      );
      router.push('/invitations');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="romantic-card p-8 animate-pulse h-96" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push('/invitations')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#762D46]/70 hover:text-[#762D46] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to My Invitations
          </button>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#762D46]">
            Edit Wedding Invitation
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E8A0AE] text-[#762D46] text-sm font-semibold hover:bg-[#F8E8EC]/60 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#762D46] to-[#8E3A57] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
          >
            <Globe className="w-4 h-4" />
            {saving ? 'Saving...' : 'Publish Invitation'}
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-2xl bg-[#F8E8EC] border border-[#E8A0AE] text-sm text-[#762D46]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          <section className="romantic-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#762D46] border-b border-[#F8E8EC] pb-3">
              <Heart className="w-4 h-4 fill-[#E8A0AE]" />
              <h2 className="font-serif text-2xl font-bold">Couple Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Bride&apos;s Name *
                </label>
                <input
                  type="text"
                  value={form.bride_name}
                  onChange={(e) => updateField('bride_name', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Groom&apos;s Name *
                </label>
                <input
                  type="text"
                  value={form.groom_name}
                  onChange={(e) => updateField('groom_name', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Bride&apos;s Parents (Beloved Daughter of)
                </label>
                <input
                  type="text"
                  value={form.bride_parents}
                  onChange={(e) => updateField('bride_parents', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Groom&apos;s Parents (Beloved Son of)
                </label>
                <input
                  type="text"
                  value={form.groom_parents}
                  onChange={(e) => updateField('groom_parents', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Invitation Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Unique URL Slug
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => updateField('slug', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
            </div>
          </section>

          <section className="romantic-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#762D46] border-b border-[#F8E8EC] pb-3">
              <Calendar className="w-4 h-4 text-[#E8A0AE]" />
              <h2 className="font-serif text-2xl font-bold">Wedding Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Wedding Date *
                </label>
                <input
                  type="date"
                  value={form.wedding_date}
                  onChange={(e) => updateField('wedding_date', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  From Time *
                </label>
                <input
                  type="time"
                  value={form.wedding_time}
                  onChange={(e) => updateField('wedding_time', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  To Time
                </label>
                <input
                  type="time"
                  value={form.wedding_end_time}
                  onChange={(e) => updateField('wedding_end_time', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Wedding Venue *
                </label>
                <input
                  type="text"
                  value={form.venue_name}
                  onChange={(e) => updateField('venue_name', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Venue City / Address
                </label>
                <input
                  type="text"
                  value={form.venue_address}
                  onChange={(e) => updateField('venue_address', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  Google Maps Location URL
                </span>
              </label>
              <input
                type="url"
                value={form.google_maps_url}
                onChange={(e) => updateField('google_maps_url', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                Family Invitation Message
              </label>
              <textarea
                rows={3}
                value={form.invitation_message}
                onChange={(e) => updateField('invitation_message', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  RSVP Confirm By Date
                </label>
                <input
                  type="text"
                  value={form.rsvp_deadline}
                  onChange={(e) => updateField('rsvp_deadline', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#762D46]/75 mb-1.5">
                  Invitation Crafted By
                </label>
                <input
                  type="text"
                  value={form.crafted_by}
                  onChange={(e) => updateField('crafted_by', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 focus:outline-none focus:border-[#762D46] text-sm bg-[#FFF9F5]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F8E8EC] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#762D46]">
                  <ImageIcon className="w-4 h-4 text-[#E8A0AE]" />
                  Cover Photo
                </div>
                <input
                  type="text"
                  value={form.cover_photo_url}
                  onChange={(e) => updateField('cover_photo_url', e.target.value)}
                  placeholder="Paste image URL or upload"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs bg-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold cursor-pointer hover:bg-[#E8A0AE]/40">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'photo')}
                  />
                </label>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F8E8EC] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#762D46]">
                  <Music className="w-4 h-4 text-[#E8A0AE]" />
                  Background Music (Optional)
                </div>
                <input
                  type="text"
                  value={form.music_title}
                  onChange={(e) => updateField('music_title', e.target.value)}
                  placeholder="Song title"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs bg-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold cursor-pointer hover:bg-[#E8A0AE]/40">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingMusic ? 'Uploading...' : 'Upload MP3 / Audio'}
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'music')}
                  />
                </label>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F8E8EC] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#762D46]">
                  <ImageIcon className="w-4 h-4 text-[#E8A0AE]" />
                  Venue Photo (Optional)
                </div>
                <input
                  type="text"
                  value={form.venue_photo_url}
                  onChange={(e) => updateField('venue_photo_url', e.target.value)}
                  placeholder="Paste venue image URL or upload"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs bg-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold cursor-pointer hover:bg-[#E8A0AE]/40">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingPhoto ? 'Uploading...' : 'Upload Venue Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'venue')}
                  />
                </label>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F8E8EC] space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#762D46]">
                  <ImageIcon className="w-4 h-4 text-[#E8A0AE]" />
                  Bottom Couple Photo (Optional)
                </div>
                <input
                  type="text"
                  value={form.secondary_photo_url}
                  onChange={(e) => updateField('secondary_photo_url', e.target.value)}
                  placeholder="Paste couple image URL or upload"
                  className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs bg-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold cursor-pointer hover:bg-[#E8A0AE]/40">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingPhoto ? 'Uploading...' : 'Upload Couple Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0], 'secondary')}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#3B1E28] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enable_google_calendar}
                  onChange={(e) => updateField('enable_google_calendar', e.target.checked)}
                  className="accent-[#762D46] w-4 h-4"
                />
                Enable Google Calendar Integration
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[#3B1E28] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enable_apple_calendar}
                  onChange={(e) => updateField('enable_apple_calendar', e.target.checked)}
                  className="accent-[#762D46] w-4 h-4"
                />
                Enable Apple Calendar (.ics) Integration
              </label>
            </div>
          </section>

          <section className="romantic-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F8E8EC] pb-3">
              <div className="flex items-center gap-2 text-[#762D46]">
                <Clock className="w-4 h-4 text-[#E8A0AE]" />
                <h2 className="font-serif text-2xl font-bold">Wedding Timeline</h2>
              </div>
              <button
                type="button"
                onClick={addTimelineItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold hover:bg-[#E8A0AE]/40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Event
              </button>
            </div>

            <div className="space-y-3">
              {form.timeline.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#FFF9F5] border border-[#F8E8EC] space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateTimelineItem(idx, 'title', e.target.value)}
                      placeholder="EVENT TITLE"
                      className="flex-1 px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs font-semibold bg-white"
                    />
                    <input
                      type="text"
                      value={item.time}
                      onChange={(e) => updateTimelineItem(idx, 'time', e.target.value)}
                      placeholder="09:55 AM"
                      className="w-28 px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeTimelineItem(idx)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateTimelineItem(idx, 'description', e.target.value)}
                    placeholder="Event description..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E8A0AE]/50 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="xl:col-span-5 xl:sticky xl:top-6 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#762D46]/70">
              Live Invitation Preview
            </span>
            <span className="text-xs text-[#D6B77A] font-medium">Updates as you type</span>
          </div>
          <InvitationPreviewCard data={form} />
        </div>
      </div>
    </div>
  );
}

export default function InvitationEditPage() {
  return (
    <SidebarLayout>
      <InvitationEditorContent />
    </SidebarLayout>
  );
}
