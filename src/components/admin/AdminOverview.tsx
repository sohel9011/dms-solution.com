import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  FolderKanban,
  Image,
  Mail,
  Wrench,
} from 'lucide-react';
import { AdminWorkspaceBundle } from '../../lib/firestoreService';
import { SiteConfig } from '../../types/portfolio';

export type AdminTab =
  | 'overview'
  | 'profile'
  | 'skills'
  | 'services'
  | 'projects'
  | 'testimonials'
  | 'appearance'
  | 'seo'
  | 'media'
  | 'messages';

interface AdminOverviewProps {
  draftConfig: SiteConfig;
  adminData: AdminWorkspaceBundle;
  onNavigate: (tab: AdminTab) => void;
}

export function AdminOverview({
  draftConfig,
  adminData,
  onNavigate,
}: AdminOverviewProps) {
  const publishedProjects = adminData.projects.filter((p) => p.isPublished).length;
  const unreadMessages = adminData.messages.filter((m) => m.status === 'unread').length;

  const checklist = [
    {
      label: 'Personal Information (Name, Title, Bio)',
      done: Boolean(
        draftConfig.personal.fullName.trim() &&
          draftConfig.personal.professionalTitle.trim() &&
          draftConfig.personal.aboutMe.trim()
      ),
      tab: 'profile' as AdminTab,
    },
    {
      label: 'Social Media Links (At least 1 URL)',
      done: Object.values(draftConfig.socials).some((v) => Boolean(v.trim())),
      tab: 'profile' as AdminTab,
    },
    {
      label: 'Skills Added',
      done: adminData.skills.length > 0,
      tab: 'skills' as AdminTab,
    },
    {
      label: 'Services Configured',
      done: adminData.services.length > 0,
      tab: 'services' as AdminTab,
    },
    {
      label: 'Portfolio Projects Added',
      done: adminData.projects.length > 0,
      tab: 'projects' as AdminTab,
    },
    {
      label: 'Contact Information Set',
      done: Boolean(
        draftConfig.contact.contactEmail.trim() ||
          draftConfig.contact.businessPhone.trim()
      ),
      tab: 'profile' as AdminTab,
    },
    {
      label: 'Website Published Live',
      done: adminData.hasPublishedConfig,
      tab: 'appearance' as AdminTab,
    },
  ];

  const completedCount = checklist.filter((c) => c.done).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Studio Overview</h1>
        <p className="text-sm text-slate-400 mt-1">
          Live portfolio metrics, setup checklist, and recent visitor inquiries.
        </p>
      </div>

      {/* Real Overview Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Portfolio Projects"
          value={adminData.projects.length}
          sub={`${publishedProjects} published live`}
          icon={<FolderKanban className="w-5 h-5 text-cyan-400" />}
          onClick={() => onNavigate('projects')}
        />
        <StatCard
          label="Skills & Services"
          value={adminData.skills.length + adminData.services.length}
          sub={`${adminData.skills.length} skills · ${adminData.services.length} services`}
          icon={<Wrench className="w-5 h-5 text-blue-400" />}
          onClick={() => onNavigate('skills')}
        />
        <StatCard
          label="Inbox Messages"
          value={adminData.messages.length}
          sub={`${unreadMessages} unread inquiries`}
          icon={<Mail className="w-5 h-5 text-violet-400" />}
          onClick={() => onNavigate('messages')}
        />
        <StatCard
          label="Media Assets"
          value={adminData.media.length}
          sub="Uploaded images stored"
          icon={<Image className="w-5 h-5 text-emerald-400" />}
          onClick={() => onNavigate('media')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Setup Progress */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Portfolio Setup Checklist
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {completedCount} of {checklist.length} milestones completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              <span>Open Setup Wizard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-300"
              style={{ width: `${Math.round((completedCount / checklist.length) * 100)}%` }}
            />
          </div>

          <div className="divide-y divide-slate-800/80">
            {checklist.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.tab)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.02] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                  <span
                    className={`text-sm ${
                      item.done ? 'text-slate-300' : 'text-slate-200 font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Recent Messages */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-white">Recent Inquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              View All
            </button>
          </div>

          {adminData.messages.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Briefcase className="w-6 h-6 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">No visitor messages yet.</p>
              <p className="text-xs text-slate-500">
                Inquiries submitted via your public Contact form will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {adminData.messages.slice(0, 5).map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => onNavigate('messages')}
                  className="w-full py-3 text-left space-y-1 hover:bg-white/[0.02] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white truncate">
                      {msg.senderName}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        msg.status === 'unread' ? 'text-cyan-300' : 'text-slate-500'
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{msg.subject}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
  onClick,
}: {
  label: string;
  value: number;
  sub: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl border border-slate-800 bg-[#0A1024] p-5 text-left hover:border-blue-500/40 transition-colors space-y-3 cursor-pointer"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        {icon}
      </div>
      <p className="font-display text-3xl font-bold text-white tabular-nums">{value}</p>
      <p className="text-xs text-slate-500">{sub}</p>
    </button>
  );
}
