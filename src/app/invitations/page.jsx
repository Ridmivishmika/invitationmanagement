'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Edit3,
  Eye,
  Globe,
  Copy,
  Calendar,
  MapPin,
  Users,
  X,
  ExternalLink,
} from 'lucide-react';
import SidebarLayout from '@/components/SidebarLayout';
import InvitationPreviewCard from '@/components/InvitationPreviewCard';
import {
  apiRequest,
  formatTime12h,
  formatWeddingDate,
  getPublicInvitationUrl,
} from '@/lib/client-api';
import { useAuth } from '@/context/AuthContext';

function InvitationsContent() {
  const { showToast } = useAuth();
  const router = useRouter();
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewInv, setPreviewInv] = useState(null);

  const load = () => {
    setLoading(true);
    apiRequest('/api/invitations')
      .then((res) => setInvitations(res.invitations || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleTogglePublish = async (inv) => {
    const nextStatus = inv.status === 'published' ? 'draft' : 'published';
    try {
      await apiRequest(`/api/invitations/${inv.id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      showToast(
        nextStatus === 'published'
          ? `"${inv.title}" is now published!`
          : `"${inv.title}" moved to drafts.`
      );
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCopyLink = async (inv) => {
    const url = getPublicInvitationUrl(inv.slug);
    await navigator.clipboard.writeText(url);
    showToast('Invitation link copied to clipboard!');
  };

  const singleInvitation = invitations[0] ? [invitations[0]] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#762D46]">
          My Invitations
        </h1>
        <p className="text-sm text-[#762D46]/70 mt-1">
          Edit, preview, publish, and share your digital wedding invitation.
        </p>
      </div>

      {loading ? (
        <div className="max-w-2xl">
          <div className="h-72 rounded-3xl bg-white/80 animate-pulse border border-[#F8E8EC]" />
        </div>
      ) : singleInvitation.length === 0 ? (
        <div className="romantic-card p-12 text-center">
          <h2 className="font-serif text-2xl font-bold text-[#762D46]">No invitation yet</h2>
          <p className="text-sm text-[#762D46]/70 mt-2">
            No invitation found in your studio.
          </p>
        </div>
      ) : (
        <div className="max-w-2xl">
          {singleInvitation.map((inv) => (
            <div key={inv.id} className="romantic-card romantic-card-hover overflow-hidden flex flex-col">
              <div className="relative h-48 bg-gradient-to-br from-[#762D46] to-[#E8A0AE]">
                {inv.cover_photo_url && (
                  <img
                    src={inv.cover_photo_url}
                    alt={inv.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B1E28]/80 via-[#3B1E28]/25 to-transparent" />
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold shadow-xs ${
                      inv.status === 'published'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white/90 text-[#762D46]'
                    }`}
                  >
                    {inv.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div className="absolute bottom-3 left-5 right-5 text-white">
                  <h2 className="font-serif text-2xl font-bold truncate">
                    {inv.bride_name} &amp; {inv.groom_name}
                  </h2>
                  <p className="text-xs text-white/85 truncate">{inv.title}</p>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2 text-xs text-[#5B3644]">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#E8A0AE] shrink-0" />
                    <span>
                      {formatWeddingDate(inv.wedding_date)} at {formatTime12h(inv.wedding_time)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#E8A0AE] shrink-0" />
                    <span className="truncate">{inv.venue_name}</span>
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8E8EC]/70 text-[#762D46] font-semibold">
                      <Users className="w-3.5 h-3.5" />
                      Bride: {inv.bride_guests || 0}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFE1C4]/60 text-[#762D46] font-semibold">
                      <Users className="w-3.5 h-3.5" />
                      Groom: {inv.groom_guests || 0}
                    </span>
                    <span className="text-[#762D46]/70">
                      {inv.confirmed_count || 0} confirmed
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F8E8EC] flex flex-wrap gap-2">
                  <button
                    onClick={() => router.push(`/invitations/${inv.id}/edit`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold hover:bg-[#E8A0AE]/40 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => setPreviewInv(inv)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF9F5] border border-[#E8A0AE]/50 text-[#762D46] text-xs font-semibold hover:bg-[#F8E8EC]/60 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <button
                    onClick={() => handleTogglePublish(inv)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      inv.status === 'published'
                        ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'bg-[#762D46] text-white hover:bg-[#5B1F34]'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {inv.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  {inv.status === 'published' && (
                    <button
                      onClick={() => handleCopyLink(inv)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF9F5] border border-[#D6B77A]/60 text-[#762D46] text-xs font-semibold hover:bg-[#EFE1C4]/40 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewInv && (
        <div className="fixed inset-0 z-50 bg-[#3B1E28]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 relative shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl font-bold text-[#762D46]">Invitation Preview</h3>
              <button
                onClick={() => setPreviewInv(null)}
                className="p-1.5 rounded-xl text-[#762D46] hover:bg-[#F8E8EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <InvitationPreviewCard data={previewInv} />
            <div className="mt-4 flex justify-end gap-2">
              {previewInv.status === 'published' && (
                <Link
                  href={`/invitation/${previewInv.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#762D46] text-white text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Public Page
                </Link>
              )}
              <button
                onClick={() => setPreviewInv(null)}
                className="px-4 py-2 rounded-xl bg-[#F8E8EC] text-[#762D46] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InvitationsPage() {
  return (
    <SidebarLayout>
      <InvitationsContent />
    </SidebarLayout>
  );
}
