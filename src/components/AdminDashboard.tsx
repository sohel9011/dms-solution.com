import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  FolderKanban,
  Globe,
  Image,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Palette,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldAlert,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { publishSiteConfig, saveDraftSiteConfig } from '../lib/firestoreService';
import { createEmptySiteConfig, SiteConfig } from '../types/portfolio';
import { AdminOverview, AdminTab } from './admin/AdminOverview';
import { AppearanceManager } from './admin/AppearanceManager';
import { MediaManager } from './admin/MediaManager';
import { MessagesManager } from './admin/MessagesManager';
import { ProfileSetupWizard } from './admin/ProfileSetupWizard';
import { ProjectsManager } from './admin/ProjectsManager';
import { SeoManager } from './admin/SeoManager';
import { ServicesManager } from './admin/ServicesManager';
import { SkillsManager } from './admin/SkillsManager';
import { TestimonialsManager } from './admin/TestimonialsManager';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onPreviewSite: () => void;
}

export function AdminDashboard({ onBackToSite, onPreviewSite }: AdminDashboardProps) {
  const {
    authReady,
    user,
    isAdmin,
    loadingAdmin,
    adminData,
    loginWithGoogle,
    logout,
    refreshAdmin,
    refreshPublic,
    pushToast,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(createEmptySiteConfig());
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [savingAction, setSavingAction] = useState<'draft' | 'save' | 'publish' | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (adminData?.draftConfig && !hasUnsavedChanges) {
      setDraftConfig(adminData.draftConfig);
    }
  }, [adminData?.draftConfig, hasUnsavedChanges]);

  const handleConfigChange = (next: SiteConfig) => {
    setDraftConfig(next);
    setHasUnsavedChanges(true);
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setSavingAction('draft');
    try {
      await saveDraftSiteConfig(draftConfig, user.uid);
      setHasUnsavedChanges(false);
      await refreshAdmin();
      pushToast('success', 'Draft saved securely.');
    } catch {
      pushToast('error', 'Failed to save draft.');
    } finally {
      setSavingAction(null);
    }
  };

  const handleSaveChanges = async () => {
    if (!user) return;
    setSavingAction('save');
    try {
      await saveDraftSiteConfig(draftConfig, user.uid);
      if (adminData?.hasPublishedConfig) {
        await publishSiteConfig(draftConfig, user.uid);
        await refreshPublic();
      }
      setHasUnsavedChanges(false);
      await refreshAdmin();
      pushToast('success', 'Changes saved.');
    } catch {
      pushToast('error', 'Failed to save changes.');
    } finally {
      setSavingAction(null);
    }
  };

  const handlePublishChanges = async () => {
    if (!user) return;
    setSavingAction('publish');
    try {
      await publishSiteConfig(draftConfig, user.uid);
      setHasUnsavedChanges(false);
      await Promise.all([refreshAdmin(), refreshPublic()]);
      pushToast('success', 'Website published live.');
    } catch {
      pushToast('error', 'Failed to publish changes.');
    } finally {
      setSavingAction(null);
    }
  };

  const handlePreview = async () => {
    if (user && hasUnsavedChanges) {
      try {
        await saveDraftSiteConfig(draftConfig, user.uid);
        setHasUnsavedChanges(false);
        await refreshAdmin();
      } catch {
        pushToast('error', 'Could not sync latest draft before preview.');
        return;
      }
    }
    onPreviewSite();
  };

  const handleConfirmReset = () => {
    setDraftConfig(createEmptySiteConfig());
    setHasUnsavedChanges(true);
    setConfirmResetOpen(false);
    pushToast('info', 'Form reset to empty fields. Click Save Draft or Publish to persist.');
  };

  // Auth loading state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#050814] flex items-center justify-center text-slate-300">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#050814] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-[#0A1024] p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-cyan-300">
              DMS Solution
            </p>
            <h1 className="font-display text-2xl font-bold text-white">
              Administrator Studio
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Sign in with your authorized administrator Google account to manage your portfolio,
              projects, services, and media library.
            </p>
          </div>

          <button
            type="button"
            disabled={signingIn}
            onClick={handleSignIn}
            className="w-full flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
            style={{
              background:
                'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
            }}
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            <span>{signingIn ? 'Signing In...' : 'Sign in with Google'}</span>
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-800 hover:bg-white/5 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  // Non-admin Account Guard
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#050814] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-rose-900/50 bg-[#0A1024] p-8 space-y-5">
          <div className="w-11 h-11 rounded-xl bg-rose-950/60 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-white">Access Restricted</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              The account <span className="font-medium text-white">{user.email}</span> does not
              have administrator privileges for DMS Solution.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Return to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = adminData?.messages.filter((m) => m.status === 'unread').length || 0;

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile Setup', icon: <UserCog className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills', icon: <Wrench className="w-4 h-4" /> },
    { id: 'services', label: 'Services', icon: <Globe className="w-4 h-4" /> },
    { id: 'projects', label: 'Portfolio', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Testimonials', icon: <MessageSquareQuote className="w-4 h-4" /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette className="w-4 h-4" /> },
    { id: 'seo', label: 'SEO Settings', icon: <Search className="w-4 h-4" /> },
    { id: 'media', label: 'Media Library', icon: <Image className="w-4 h-4" /> },
    {
      id: 'messages',
      label: 'Messages',
      icon: <Mail className="w-4 h-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const isConfigTab =
    activeTab === 'profile' || activeTab === 'appearance' || activeTab === 'seo';

  return (
    <div className="min-h-screen bg-[#050814] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-slate-800/90 bg-[#070B19] shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-800/90 flex items-center justify-between">
          <span className="font-display text-base font-bold text-white tracking-tight">
            DMS Studio
          </span>
          <button
            type="button"
            onClick={onBackToSite}
            className="text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Live Site
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-blue-600/20 text-cyan-200 border border-blue-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.03] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="text-xs font-mono font-semibold text-cyan-300 tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/90 space-y-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate">
              {user.displayName || 'Administrator'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-800 hover:bg-white/5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 bg-[#070B19] border-r border-slate-800 h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-base font-bold text-white">DMS Studio</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-400 hover:text-white"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    activeTab === item.id
                      ? 'bg-blue-600/20 text-cyan-200 border border-blue-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="text-xs font-mono text-cyan-300 tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-800 space-y-2">
              <button
                type="button"
                onClick={onBackToSite}
                className="w-full py-2 rounded-xl border border-slate-700 text-xs font-medium text-slate-200"
              >
                Back to Public Site
              </button>
              <button
                type="button"
                onClick={logout}
                className="w-full py-2 rounded-xl border border-slate-800 text-xs font-medium text-rose-300"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Action Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#050814]/90 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-white"
                aria-label="Open admin navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="text-xs sm:text-sm text-slate-400 flex items-center gap-2">
                <span>Admin</span>
                <span aria-hidden="true">/</span>
                <span className="text-white font-medium capitalize">{activeTab}</span>
                {hasUnsavedChanges && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 text-xs">Unsaved edits</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isConfigTab && (
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset Form</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Website</span>
              </button>

              <button
                type="button"
                disabled={savingAction !== null}
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingAction === 'draft' ? 'Saving...' : 'Save Draft'}</span>
              </button>

              <button
                type="button"
                disabled={savingAction !== null}
                onClick={handleSaveChanges}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500/40 bg-blue-600/20 hover:bg-blue-600/30 text-xs font-semibold text-cyan-200 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                <span>{savingAction === 'save' ? 'Saving...' : 'Save Changes'}</span>
              </button>

              <button
                type="button"
                disabled={savingAction !== null}
                onClick={handlePublishChanges}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
                style={{
                  background:
                    'linear-gradient(135deg, var(--dms-primary, #2563eb), var(--dms-accent, #06b6d4))',
                }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{savingAction === 'publish' ? 'Publishing...' : 'Publish Changes'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loadingAdmin || !adminData ? (
            <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <p className="text-sm">Loading studio workspace...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <AdminOverview
                  draftConfig={draftConfig}
                  adminData={adminData}
                  onNavigate={setActiveTab}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileSetupWizard config={draftConfig} onChange={handleConfigChange} />
              )}
              {activeTab === 'skills' && <SkillsManager skills={adminData.skills} />}
              {activeTab === 'services' && <ServicesManager services={adminData.services} />}
              {activeTab === 'projects' && <ProjectsManager projects={adminData.projects} />}
              {activeTab === 'testimonials' && (
                <TestimonialsManager testimonials={adminData.testimonials} />
              )}
              {activeTab === 'appearance' && (
                <AppearanceManager config={draftConfig} onChange={handleConfigChange} />
              )}
              {activeTab === 'seo' && (
                <SeoManager config={draftConfig} onChange={handleConfigChange} />
              )}
              {activeTab === 'media' && <MediaManager media={adminData.media} />}
              {activeTab === 'messages' && <MessagesManager messages={adminData.messages} />}
            </>
          )}
        </main>
      </div>

      {/* Reset Form Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-[#0A1024] p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-white">Reset Form Fields?</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              This will clear all profile, social, professional, contact, and customization fields
              back to empty defaults in the editor. Your published website remains untouched until
              you publish.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
