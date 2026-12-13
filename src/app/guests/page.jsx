'use client';

import { useEffect, useState } from 'react';
import {
  UserPlus,
  Search,
  Edit3,
  Trash2,
  Send,
  Copy,
  MessageCircle,
  Users,
  X,
} from 'lucide-react';
import SidebarLayout from '@/components/SidebarLayout';
import { apiRequest, getPublicInvitationUrl } from '@/lib/client-api';
import { useAuth } from '@/context/AuthContext';

const PRESET_CATEGORIES = ['Family', 'Friends', 'Relatives'];
const GUEST_TITLES = ['Mr.', 'Ms.', 'Mrs.', 'Mr. & Mrs.', 'Dr.', 'None'];

const emptyGuest = {
  invitation_id: '',
  title: 'Ms.',
  name: '',
  category: 'Family',
  customCategory: '',
  side: 'Bride',
  attendees_count: 1,
  invitation_status: 'Not Sent',
  rsvp_status: 'Pending',
  meal_preference: '',
  special_requests: '',
};

function splitGuestTitle(fullName = '') {
  const trimmed = fullName.trim();
  for (const t of ['Mr. & Mrs.', 'Mrs.', 'Ms.', 'Mr.', 'Dr.']) {
    if (trimmed.toLowerCase().startsWith(t.toLowerCase() + ' ')) {
      return { title: t, name: trimmed.slice(t.length).trim() };
    }
  }
  return { title: 'None', name: trimmed };
}

const filterTabs = [
  { id: 'all', label: 'All Guests' },
  { id: 'bride', label: "Bride's Guests" },
  { id: 'groom', label: "Groom's Guests" },
  { id: 'sent', label: 'Invitations Sent' },
  { id: 'accepted', label: 'Confirmed' },
  { id: 'pending', label: 'Pending' },
  { id: 'declined', label: 'Declined' },
];

function GuestsContent() {
  const { showToast } = useAuth();
  const [invitations, setInvitations] = useState([]);
  const [selectedInvId, setSelectedInvId] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [guests, setGuests] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyGuest);

  useEffect(() => {
    apiRequest('/api/invitations')
      .then((res) => {
        setInvitations(res.invitations || []);
      })
      .catch((err) => showToast(err.message, 'error'));
  }, []);

  const fetchGuests = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedInvId !== 'all') params.set('invitationId', selectedInvId);
    if (search.trim()) params.set('search', search.trim());

    if (activeFilter === 'bride') params.set('side', 'Bride');
    if (activeFilter === 'groom') params.set('side', 'Groom');
    if (activeFilter === 'sent') params.set('invitationStatus', 'Sent');
    if (activeFilter === 'accepted') params.set('rsvpStatus', 'Accepted');
    if (activeFilter === 'pending') params.set('rsvpStatus', 'Pending');
    if (activeFilter === 'declined') params.set('rsvpStatus', 'Declined');

    apiRequest(`/api/guests?${params.toString()}`)
      .then((res) => {
        setGuests(res.guests || []);
        setCounts(res.counts || {});
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchGuests();
  }, [selectedInvId, activeFilter, search]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyGuest,
      invitation_id:
        selectedInvId !== 'all'
          ? selectedInvId
          : invitations[0]?.id
          ? String(invitations[0].id)
          : '',
    });
    setModalOpen(true);
  };

  const openEditModal = (guest) => {
    setEditingId(guest.id);
    const isPreset = PRESET_CATEGORIES.includes(guest.category);
    const { title, name } = splitGuestTitle(guest.name);
    setForm({
      invitation_id: String(guest.invitation_id),
      title,
      name,
      category: isPreset ? guest.category : 'Other',
      customCategory: isPreset ? '' : guest.category === 'Other' ? '' : guest.category,
      side: guest.side,
      attendees_count: guest.attendees_count,
      invitation_status: guest.invitation_status,
      rsvp_status: guest.rsvp_status,
      meal_preference: guest.meal_preference || '',
      special_requests: guest.special_requests || '',
    });
    setModalOpen(true);
  };

  const handleSaveGuest = async (e) => {
    e.preventDefault();
    const finalCategory =
      form.category === 'Other'
        ? form.customCategory.trim() || 'Other'
        : form.category;
    const fullName =
      form.title && form.title !== 'None'
        ? `${form.title} ${form.name.trim()}`
        : form.name.trim();
    const payload = {
      ...form,
      invitation_id: form.invitation_id || (invitations[0]?.id ? String(invitations[0].id) : ''),
      name: fullName,
      category: finalCategory,
    };
    delete payload.customCategory;
    delete payload.title;

    try {
      if (editingId) {
        await apiRequest(`/api/guests/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Guest updated!');
      } else {
        await apiRequest('/api/guests', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Guest added!');
      }
      setModalOpen(false);
      fetchGuests();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteGuest = async (guest) => {
    if (!window.confirm(`Remove ${guest.name} from guest list?`)) return;
    try {
      await apiRequest(`/api/guests/${guest.id}`, { method: 'DELETE' });
      showToast('Guest removed.');
      fetchGuests();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkSent = async (guest) => {
    try {
      await apiRequest(`/api/guests/${guest.id}/send`, { method: 'PATCH' });
      showToast(`Marked invitation as sent to ${guest.name}`);
      fetchGuests();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCopyPersonalLink = async (guest) => {
    const url = getPublicInvitationUrl(guest.invitation_slug, guest.rsvp_token);
    await navigator.clipboard.writeText(url);
    showToast(`Copied invitation link for ${guest.name}!`);
  };

  const getWhatsAppShareUrl = (guest) => {
    const url = getPublicInvitationUrl(guest.invitation_slug, guest.rsvp_token);
    const text = `Dear ${guest.name}, you are warmly invited to ${guest.invitation_title}! Open your personal digital wedding invitation & RSVP here: ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#762D46]">
            Guest Management
          </h1>
          <p className="text-sm text-[#762D46]/70 mt-1">
            Organize Bride&apos;s side and Groom&apos;s side guests, share via WhatsApp, or copy personal links.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#762D46] to-[#8E3A57] text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Add Guest
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="romantic-card p-4 bg-gradient-to-br from-white to-[#F8E8EC]/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#762D46]/70">
            Bride&apos;s Side Guests
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="font-serif text-3xl font-bold text-[#762D46]">
              {counts.brideHeadcount || 0}
            </span>
            <span className="text-xs text-[#762D46]/70">{counts.brideEntries || 0} entries</span>
          </div>
        </div>
        <div className="romantic-card p-4 bg-gradient-to-br from-white to-[#EFE1C4]/40">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#762D46]/70">
            Groom&apos;s Side Guests
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="font-serif text-3xl font-bold text-[#762D46]">
              {counts.groomHeadcount || 0}
            </span>
            <span className="text-xs text-[#762D46]/70">{counts.groomEntries || 0} entries</span>
          </div>
        </div>
        <div className="romantic-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#762D46]/70">
            Invitations Sent
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="font-serif text-3xl font-bold text-[#762D46]">
              {counts.sentCount || 0}
            </span>
            <span className="text-xs text-[#762D46]/70">of {counts.total || 0}</span>
          </div>
        </div>
        <div className="romantic-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#762D46]/70">
            Confirmed / Pending
          </p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="font-serif text-3xl font-bold text-emerald-700">
              {counts.acceptedCount || 0}
            </span>
            <span className="text-xs text-amber-700 font-semibold">
              {counts.pendingCount || 0} pending
            </span>
          </div>
        </div>
      </div>

      <div className="romantic-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#E8A0AE] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest by name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm bg-[#FFF9F5]/40 focus:outline-none focus:border-[#762D46]"
            />
          </div>
          <select
            value={selectedInvId}
            onChange={(e) => setSelectedInvId(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm bg-[#FFF9F5]/60 text-[#3B1E28] focus:outline-none focus:border-[#762D46]"
          >
            <option value="all">All Invitations</option>
            {invitations.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-[#762D46] text-white shadow-xs'
                  : 'bg-[#F8E8EC]/70 text-[#762D46] hover:bg-[#F8E8EC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="romantic-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#762D46]/70">Loading guests...</div>
        ) : guests.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-[#E8A0AE] mx-auto mb-2" />
            <p className="font-serif text-xl font-bold text-[#762D46]">No matching guests found</p>
            <p className="text-xs text-[#762D46]/70 mt-1">
              Try changing your filters or add a new guest.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FFF9F5] border-b border-[#F8E8EC] text-[11px] uppercase tracking-wider text-[#762D46]/75">
                  <th className="py-3.5 px-4">Guest</th>
                  <th className="py-3.5 px-4">Side</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Attendees</th>
                  <th className="py-3.5 px-4">Invitation</th>
                  <th className="py-3.5 px-4">RSVP</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8E8EC] text-sm">
                {guests.map((g) => (
                    <tr key={g.id} className="hover:bg-[#FFF9F5]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#3B1E28]">{g.name}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            g.side === 'Bride'
                              ? 'bg-[#F8E8EC] text-[#762D46]'
                              : 'bg-[#EFE1C4]/70 text-[#762D46]'
                          }`}
                        >
                          {g.side}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#5B3644]">{g.category}</td>
                      <td className="py-3.5 px-4 font-semibold text-[#762D46]">
                        {g.attendees_count}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            g.invitation_status === 'Sent'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {g.invitation_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            g.rsvp_status === 'Accepted'
                              ? 'bg-emerald-50 text-emerald-700'
                              : g.rsvp_status === 'Declined'
                              ? 'bg-rose-50 text-rose-700'
                              : g.rsvp_status === 'Maybe'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {g.rsvp_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={getWhatsAppShareUrl(g)}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => showToast(`Opening WhatsApp for ${g.name}...`)}
                            title="Share via WhatsApp"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">WhatsApp</span>
                          </a>
                          <button
                            onClick={() => handleCopyPersonalLink(g)}
                            title="Copy invitation link"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8E8EC]/80 text-[#762D46] hover:bg-[#F8E8EC] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span className="hidden xl:inline">Copy Link</span>
                          </button>
                          {g.invitation_status !== 'Sent' && (
                            <button
                              onClick={() => handleMarkSent(g)}
                              title="Mark invitation sent"
                              className="p-2 rounded-lg text-sky-700 hover:bg-sky-50 cursor-pointer"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => openEditModal(g)}
                            title="Edit guest"
                            className="p-2 rounded-lg text-[#762D46] hover:bg-[#F8E8EC] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteGuest(g)}
                            title="Delete guest"
                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#3B1E28]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl font-bold text-[#762D46]">
                {editingId ? 'Edit Guest' : 'Add New Guest'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-[#762D46] hover:bg-[#F8E8EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGuest} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                    Title
                  </label>
                  <select
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm bg-[#FFF9F5]"
                  >
                    {GUEST_TITLES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Ridmi Vishmika"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                    Guest Side
                  </label>
                  <select
                    value={form.side}
                    onChange={(e) => setForm({ ...form, side: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm"
                  >
                    <option value="Bride">Bride</option>
                    <option value="Groom">Groom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm"
                  >
                    <option value="Family">Family</option>
                    <option value="Friends">Friends</option>
                    <option value="Relatives">Relatives</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                    Attendees
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.attendees_count}
                    onChange={(e) => setForm({ ...form, attendees_count: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm"
                  />
                </div>
              </div>

              {form.category === 'Other' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                    Custom Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customCategory}
                    onChange={(e) => setForm({ ...form, customCategory: e.target.value })}
                    placeholder="e.g. Colleagues, Neighbors, VIP..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm bg-[#FFF9F5]/40"
                  />
                </div>
              )}

              {editingId && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                      Invitation Status
                    </label>
                    <select
                      value={form.invitation_status}
                      onChange={(e) => setForm({ ...form, invitation_status: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm"
                    >
                      <option value="Not Sent">Not Sent</option>
                      <option value="Sent">Sent</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#762D46]/75 mb-1">
                      RSVP Status
                    </label>
                    <select
                      value={form.rsvp_status}
                      onChange={(e) => setForm({ ...form, rsvp_status: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E8A0AE]/50 text-sm"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Maybe">Maybe</option>
                      <option value="Declined">Declined</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#762D46] text-white text-xs font-semibold cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Add Guest'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GuestsPage() {
  return (
    <SidebarLayout>
      <GuestsContent />
    </SidebarLayout>
  );
}
