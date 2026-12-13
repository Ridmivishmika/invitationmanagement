'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MailOpen,
  Users,
  Send,
  CheckCircle2,
  Clock,
  XCircle,
  Edit3,
  Heart,
  ExternalLink,
} from 'lucide-react';
import SidebarLayout from '@/components/SidebarLayout';
import { apiRequest } from '@/lib/client-api';

function DashboardContent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/invitations/dashboard')
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-3xl bg-[#F8E8EC]/60" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(7)].map((_, idx) => (
            <div key={idx} className="h-28 rounded-2xl bg-white/80 border border-[#F8E8EC]" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="romantic-card p-6 text-[#762D46]">Failed to load dashboard: {error}</div>
    );
  }

  const { summary, upcomingInvitation } = data;

  const statCards = [
    {
      label: 'Total Invitations',
      value: summary.totalInvitations,
      sub: `${summary.publishedInvitations} published`,
      icon: MailOpen,
      accent: 'bg-[#F8E8EC] text-[#762D46]',
    },
    {
      label: 'Total Guests – Bride',
      value: summary.totalGuestsBride,
      sub: `${summary.brideEntries} invitations`,
      icon: Users,
      accent: 'bg-[#F8E8EC] text-[#762D46]',
    },
    {
      label: 'Total Guests – Groom',
      value: summary.totalGuestsGroom,
      sub: `${summary.groomEntries} invitations`,
      icon: Users,
      accent: 'bg-[#EFE1C4]/60 text-[#762D46]',
    },
    {
      label: 'Invitations Sent',
      value: summary.invitationsSent,
      sub: `of ${summary.totalGuestEntries} guests`,
      icon: Send,
      accent: 'bg-[#F8E8EC] text-[#762D46]',
    },
    {
      label: 'Confirmed Guests',
      value: summary.confirmedGuests,
      sub: `${summary.confirmedEntries} accepted`,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pending Responses',
      value: summary.pendingResponses,
      sub: `${summary.maybeResponses} maybe`,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Declined Invitations',
      value: summary.declinedInvitations,
      sub: 'unable to attend',
      icon: XCircle,
      accent: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl p-7 sm:p-9 bg-gradient-to-br from-[#5B1F34] via-[#762D46] to-[#9E4764] text-white border border-[#D6B77A]/50 relative overflow-hidden shadow-xl">
        <div className="absolute -right-6 -top-6 opacity-15 pointer-events-none">
          <Heart className="w-44 h-44 fill-[#EFE1C4]" />
        </div>
        <div className="absolute right-24 bottom-2 opacity-10 pointer-events-none">
          <Heart className="w-20 h-20 fill-current" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wide text-[#FFF9F5]">
              Roshini &amp; Shaveen Homecoming
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={upcomingInvitation ? `/invitations/${upcomingInvitation.id}/edit` : '/invitations'}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FFF9F5] to-[#EFE1C4] text-[#762D46] font-semibold text-sm shadow-md hover:shadow-lg transition-all"
            >
              <Edit3 className="w-4 h-4" />
              Edit Invitation
            </Link>
            {upcomingInvitation?.status === 'published' && (
              <Link
                href={`/invitation/${upcomingInvitation.slug}`}
                target="_blank"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium text-sm border border-[#D6B77A]/40 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                View Live Card
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="romantic-card romantic-card-hover p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#762D46]/65">
                    {card.label}
                  </p>
                  <p className="font-serif text-3xl font-bold text-[#3B1E28] mt-1.5">
                    {card.value}
                  </p>
                  <p className="text-xs text-[#762D46]/70 mt-1">{card.sub}</p>
                </div>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <SidebarLayout>
      <DashboardContent />
    </SidebarLayout>
  );
}
