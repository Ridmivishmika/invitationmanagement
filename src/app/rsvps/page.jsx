'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, HelpCircle, XCircle, Utensils, MessageSquare } from 'lucide-react';
import SidebarLayout from '@/components/SidebarLayout';
import { apiRequest } from '@/lib/client-api';
import { useAuth } from '@/context/AuthContext';

function RsvpContent() {
  const { showToast } = useAuth();
  const [guests, setGuests] = useState([]);
  const [counts, setCounts] = useState({});
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'All') params.set('rsvpStatus', statusFilter);

    apiRequest(`/api/guests?${params.toString()}`)
      .then((res) => {
        setGuests(res.guests || []);
        setCounts(res.counts || {});
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  const cards = [
    { label: 'Accepted', count: counts.acceptedCount || 0, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-50' },
    { label: 'Maybe', count: counts.maybeCount || 0, icon: HelpCircle, tone: 'text-purple-700 bg-purple-50' },
    { label: 'Pending', count: counts.pendingCount || 0, icon: Clock, tone: 'text-amber-700 bg-amber-50' },
    { label: 'Declined', count: counts.declinedCount || 0, icon: XCircle, tone: 'text-rose-700 bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#762D46]">
          RSVP Management
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              onClick={() => setStatusFilter(statusFilter === c.label ? 'All' : c.label)}
              className={`romantic-card p-5 text-left transition-all cursor-pointer ${
                statusFilter === c.label ? 'ring-2 ring-[#762D46]' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#762D46]/70">
                    {c.label}
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#3B1E28] mt-1">{c.count}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', 'Accepted', 'Maybe', 'Pending', 'Declined'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
              statusFilter === st
                ? 'bg-[#762D46] text-white'
                : 'bg-[#F8E8EC] text-[#762D46] hover:bg-[#E8A0AE]/40'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="romantic-card p-8 text-sm text-[#762D46]/70">Loading responses...</div>
        ) : guests.length === 0 ? (
          <div className="romantic-card p-8 text-sm text-[#762D46]/70">
            No RSVP entries match this filter.
          </div>
        ) : (
          guests.map((g) => (
            <div key={g.id} className="romantic-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-[#3B1E28]">{g.name}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F8E8EC] text-[#762D46]">
                      {g.side} Side
                    </span>
                  </div>
                  <p className="text-xs text-[#762D46]/70 mt-0.5">
                    {g.invitation_title} · {g.attendees_count} attendee
                    {g.attendees_count > 1 ? 's' : ''}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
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
              </div>

              {(g.meal_preference || g.special_requests) && (
                <div className="pt-2 border-t border-[#F8E8EC] space-y-1.5 text-xs text-[#5B3644]">
                  {g.meal_preference && (
                    <div className="flex items-center gap-2">
                      <Utensils className="w-3.5 h-3.5 text-[#E8A0AE]" />
                      <span>Meal: {g.meal_preference}</span>
                    </div>
                  )}
                  {g.special_requests && (
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-[#E8A0AE]" />
                      <span>Note: {g.special_requests}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function RsvpsPage() {
  return (
    <SidebarLayout>
      <RsvpContent />
    </SidebarLayout>
  );
}
