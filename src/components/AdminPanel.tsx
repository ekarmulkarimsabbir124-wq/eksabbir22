import {useCallback, useEffect, useState, type FormEvent} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  Layers,
  LogOut,
  Mail,
  MessageSquareQuote,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  type ArticleItem,
  type ContactMessage,
  type PortfolioCategory,
  type PortfolioProject,
  type SiteContent,
  type TestimonialItem,
} from '../data/defaultSiteContent';
import {AdminImageField} from './AdminImageField';

type AdminTab =
  | 'brand'
  | 'hero'
  | 'skills'
  | 'portfolio'
  | 'blog'
  | 'testimonials'
  | 'contact'
  | 'inbox';

interface AdminPanelProps {
  content: SiteContent;
  onContentSaved: (updated: SiteContent) => void;
  onExit: () => void;
}

const PROJECT_CATEGORY_OPTIONS = PORTFOLIO_CATEGORIES.filter(
  (c): c is Exclude<PortfolioCategory, 'All Projects'> => c !== 'All Projects'
);

const INPUT_CLASS =
  'w-full rounded-[10px] border border-[#333333] bg-black px-3.5 py-2.5 text-[14px] text-white outline-none transition-colors placeholder:text-[#666666] focus:border-white';

const LABEL_CLASS = 'mb-1.5 block text-[12.5px] font-medium text-[#d4d4d4]';

export function AdminPanel({content, onContentSaved, onExit}: AdminPanelProps) {
  // Auth state — Bearer token kept strictly in React memory (never localStorage/sessionStorage).
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    bootstrapAllowed: boolean;
  }>({loading: true, configured: true, bootstrapAllowed: false});
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('brand');
  const [draft, setDraft] = useState<SiteContent>(() =>
    JSON.parse(JSON.stringify(content)) as SiteContent
  );
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [saveError, setSaveError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(content)) as SiteContent);
  }, [content]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          configured: Boolean(data.configured),
          bootstrapAllowed: Boolean(data.bootstrapAllowed),
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({loading: false, configured: true, bootstrapAllowed: false});
      });
    return () => {
      active = false;
    };
  }, []);

  const loadMessages = useCallback(async (authToken: string) => {
    setMessagesLoading(true);
    try {
      const response = await fetch('/api/admin/messages', {
        headers: {Authorization: `Bearer ${authToken}`},
      });
      if (response.status === 401) {
        setToken(null);
        setAdminUser('');
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (response.ok) {
        const data = await response.json();
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      }
    } catch {
      // Keep current messages on transient failure.
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadMessages(token);
    }
  }, [token, loadMessages]);

  const mutate = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
    setSaveNotice('');
    setSaveError('');
  };

  const handleAuthSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError('');

    if (authStatus.bootstrapAllowed && password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.bootstrapAllowed ? '/api/admin/setup' : '/api/admin/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: username.trim(), password}),
      });
      const data = await response.json();
      if (!response.ok) {
        setAuthError(data?.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setAdminUser(data.username);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus({loading: false, configured: true, bootstrapAllowed: false});
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
      }).catch(() => {});
    }
    setToken(null);
    setAdminUser('');
    setMessages([]);
    setDirty(false);
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    setSaveError('');
    setSaveNotice('');
    try {
      const response = await fetch('/api/site-content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({content: draft}),
      });
      const data = await response.json();
      if (response.status === 401) {
        setToken(null);
        setAdminUser('');
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!response.ok) {
        setSaveError(data?.error || 'Could not save changes.');
        return;
      }
      onContentSaved(data.content);
      setDirty(false);
      setSaveNotice('All changes saved live.');
      setTimeout(() => setSaveNotice(''), 3000);
    } catch {
      setSaveError('Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!token) return;
    setSaving(true);
    setSaveError('');
    try {
      const response = await fetch('/api/site-content/reset', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
      });
      const data = await response.json();
      if (!response.ok) {
        setSaveError(data?.error || 'Could not reset content.');
        return;
      }
      setDraft(data.content);
      onContentSaved(data.content);
      setDirty(false);
      setConfirmReset(false);
      setSaveNotice('Restored default site content.');
    } catch {
      setSaveError('Network error while resetting.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (response.ok) {
        setMessages((prev) => prev.filter((msg) => msg.id !== id));
      }
    } catch {
      // Ignore transient error.
    }
  };

  if (authStatus.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-[#b5b5b5]">
        Loading admin panel...
      </div>
    );
  }

  // LOGIN OR FIRST-RUN SETUP SCREEN
  if (!token) {
    const isSetup = authStatus.bootstrapAllowed;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 py-12 text-white">
        <div className="w-full max-w-[440px] rounded-[22px] border border-[#2a2a2a] bg-[#0c0c0c] p-8 sm:p-10">
          <button
            type="button"
            onClick={onExit}
            className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-[#9e9e9e] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to website
          </button>

          <p className="text-[12px] font-medium tracking-[0.16em] text-[#9e9e9e]">
            {content.brand.name} ADMIN
          </p>
          <h1 className="mt-2 font-display text-[32px] font-bold tracking-[-0.025em] text-white">
            {isSetup ? 'Set up admin access' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[#b5b5b5]">
            {isSetup
              ? 'Create your admin username and password once to unlock editing for the logo, text, posts, portfolio, and testimonials.'
              : 'Sign in with your admin credentials to edit website content, media, posts, and messages.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="admin-user" className={LABEL_CLASS}>
                Admin Username
              </label>
              <input
                id="admin-user"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className={LABEL_CLASS}>
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSetup ? 'Minimum 8 characters' : 'Enter password'}
                  required
                  className={`${INPUT_CLASS} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8f8f8f] transition-colors hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isSetup && (
              <div>
                <label htmlFor="admin-pass-confirm" className={LABEL_CLASS}>
                  Confirm Password
                </label>
                <input
                  id="admin-pass-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  required
                  className={INPUT_CLASS}
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="text-[13px] font-medium text-[#fca5a5]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="mt-2 inline-flex h-[46px] w-full items-center justify-center rounded-full border border-white bg-white text-[14.5px] font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:opacity-60"
            >
              {authSubmitting
                ? 'Please wait...'
                : isSetup
                  ? 'Create Admin Account'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const TABS: {id: AdminTab; label: string; icon: typeof Palette}[] = [
    {id: 'brand', label: 'Brand & Logo', icon: Palette},
    {id: 'hero', label: 'Hero & About', icon: FileText},
    {id: 'skills', label: 'Skills & Services', icon: Layers},
    {id: 'portfolio', label: 'Portfolio', icon: Briefcase},
    {id: 'blog', label: 'Blog Posts', icon: BookOpen},
    {id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote},
    {id: 'contact', label: 'Contact & Social', icon: Mail},
    {id: 'inbox', label: `Inbox (${messages.length})`, icon: Inbox},
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-30 border-b border-[#262626] bg-black/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] w-full max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#333333] px-3.5 py-1.5 text-[13px] font-medium text-[#d4d4d4] transition-colors hover:border-white hover:text-white whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              View Site
            </button>
            <div className="hidden sm:block">
              <p className="font-display text-[15px] font-bold tracking-[0.08em] text-white">
                {draft.brand.name} CMS
              </p>
              <p className="text-[12px] text-[#8f8f8f]">Signed in as {adminUser}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {saveNotice && (
              <span className="hidden items-center gap-1 text-[13px] text-[#d4d4d4] md:inline-flex">
                <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                {saveNotice}
              </span>
            )}
            {saveError && (
              <span className="hidden text-[13px] text-[#fca5a5] md:inline">{saveError}</span>
            )}

            {activeTab !== 'inbox' && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !dirty}
                className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white px-5 py-2 text-[13.5px] font-medium text-black transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                {saving ? 'Saving...' : dirty ? 'Save Changes' : 'Saved'}
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#333333] px-3.5 py-2 text-[13px] text-[#b5b5b5] transition-colors hover:border-white hover:text-white whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-[12px] px-4 py-2.5 text-left text-[14px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-black'
                      : 'text-[#b5b5b5] hover:bg-[#141414] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden border-t border-[#222222] pt-6 lg:block">
            {confirmReset ? (
              <div className="space-y-3 rounded-[12px] border border-[#333333] bg-[#101010] p-4">
                <p className="text-[12.5px] leading-[1.5] text-[#d4d4d4]">
                  Restore all website sections to default content?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    disabled={saving}
                    className="rounded-full bg-white px-3.5 py-1.5 text-[12px] font-medium text-black"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-full border border-[#333333] px-3.5 py-1.5 text-[12px] text-[#b5b5b5]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-2 text-[13px] text-[#8f8f8f] transition-colors hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset to defaults
              </button>
            )}
          </div>
        </aside>

        {/* Main Editor Pane */}
        <main className="space-y-6 lg:col-span-9">
          {saveError && (
            <div className="rounded-[12px] border border-[#7f1d1d] bg-[#1a0b0b] px-4 py-3 text-[13.5px] text-[#fca5a5] md:hidden">
              {saveError}
            </div>
          )}

          {/* BRAND & LOGO */}
          {activeTab === 'brand' && (
            <div className="space-y-6 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
              <div>
                <h2 className="font-display text-[24px] font-bold text-white">Brand &amp; Logo</h2>
                <p className="mt-1 text-[14px] text-[#9e9e9e]">
                  Update your website name, custom logo image, browser title, and footer details.
                </p>
              </div>

              <AdminImageField
                label="Custom Logo Image (optional — replaces text wordmark in header)"
                value={draft.brand.logoUrl}
                onChange={(url) => mutate((p) => ({...p, brand: {...p.brand, logoUrl: url}}))}
                token={token}
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Brand Name / Wordmark</label>
                  <input
                    type="text"
                    value={draft.brand.name}
                    onChange={(e) =>
                      mutate((p) => ({...p, brand: {...p.brand, name: e.target.value}}))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Owner Full Name</label>
                  <input
                    type="text"
                    value={draft.brand.ownerName}
                    onChange={(e) =>
                      mutate((p) => ({...p, brand: {...p.brand, ownerName: e.target.value}}))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Browser Tab Title</label>
                <input
                  type="text"
                  value={draft.brand.siteTitle}
                  onChange={(e) =>
                    mutate((p) => ({...p, brand: {...p.brand, siteTitle: e.target.value}}))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Footer Tagline</label>
                <input
                  type="text"
                  value={draft.brand.footerTagline}
                  onChange={(e) =>
                    mutate((p) => ({...p, brand: {...p.brand, footerTagline: e.target.value}}))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Copyright Text</label>
                  <input
                    type="text"
                    value={draft.brand.copyrightText}
                    onChange={(e) =>
                      mutate((p) => ({...p, brand: {...p.brand, copyrightText: e.target.value}}))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Footer Note</label>
                  <input
                    type="text"
                    value={draft.brand.footerNote}
                    onChange={(e) =>
                      mutate((p) => ({...p, brand: {...p.brand, footerNote: e.target.value}}))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* HERO, ABOUT & VISION */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <div className="space-y-5 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
                <h2 className="font-display text-[24px] font-bold text-white">Hero Section</h2>

                <AdminImageField
                  label="Hero Character / Portrait Image"
                  value={draft.hero.imageUrl}
                  onChange={(url) => mutate((p) => ({...p, hero: {...p.hero, imageUrl: url}}))}
                  token={token}
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Small Eyebrow Text</label>
                    <input
                      type="text"
                      value={draft.hero.eyebrow}
                      onChange={(e) =>
                        mutate((p) => ({...p, hero: {...p.hero, eyebrow: e.target.value}}))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Main Heading</label>
                    <input
                      type="text"
                      value={draft.hero.heading}
                      onChange={(e) =>
                        mutate((p) => ({...p, hero: {...p.hero, heading: e.target.value}}))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Professional Title</label>
                  <input
                    type="text"
                    value={draft.hero.subtitle}
                    onChange={(e) =>
                      mutate((p) => ({...p, hero: {...p.hero, subtitle: e.target.value}}))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Hero Description</label>
                  <textarea
                    rows={3}
                    value={draft.hero.description}
                    onChange={(e) =>
                      mutate((p) => ({...p, hero: {...p.hero, description: e.target.value}}))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Primary Button Label</label>
                    <input
                      type="text"
                      value={draft.hero.primaryCta}
                      onChange={(e) =>
                        mutate((p) => ({...p, hero: {...p.hero, primaryCta: e.target.value}}))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Secondary Button Label</label>
                    <input
                      type="text"
                      value={draft.hero.secondaryCta}
                      onChange={(e) =>
                        mutate((p) => ({...p, hero: {...p.hero, secondaryCta: e.target.value}}))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
                <h2 className="font-display text-[24px] font-bold text-white">About Me</h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={LABEL_CLASS}>Eyebrow</label>
                    <input
                      type="text"
                      value={draft.about.eyebrow}
                      onChange={(e) =>
                        mutate((p) => ({...p, about: {...p.about, eyebrow: e.target.value}}))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Section Title</label>
                    <input
                      type="text"
                      value={draft.about.title}
                      onChange={(e) =>
                        mutate((p) => ({...p, about: {...p.about, title: e.target.value}}))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>
                    Bio Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    rows={8}
                    value={draft.about.paragraphs.join('\n\n')}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          paragraphs: e.target.value
                            .split(/\n{2,}/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-5 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
                  <h2 className="font-display text-[24px] font-bold text-white">
                    Vision &amp; Goal
                  </h2>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Main Statement</label>
                  <textarea
                    rows={3}
                    value={draft.visionSection.statement}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        visionSection: {...p.visionSection, statement: e.target.value},
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Supporting Note</label>
                  <textarea
                    rows={2}
                    value={draft.visionSection.description}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        visionSection: {...p.visionSection, description: e.target.value},
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SKILLS & SERVICES */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="space-y-5 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-[24px] font-bold text-white">Skills</h2>
                  <button
                    type="button"
                    onClick={() =>
                      mutate((p) => ({
                        ...p,
                        skillsSection: {
                          ...p.skillsSection,
                          items: [
                            ...p.skillsSection.items,
                            {id: `skill-${Date.now()}`, name: 'New Skill', note: 'Short summary'},
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Skill
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.skillsSection.items.map((skill, idx) => (
                    <div
                      key={skill.id}
                      className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#262626] bg-[#080808] p-4 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-5">
                        <label className={LABEL_CLASS}>Skill Name</label>
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.skillsSection.items];
                              items[idx] = {...skill, name: e.target.value};
                              return {...p, skillsSection: {...p.skillsSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className={LABEL_CLASS}>Short Note</label>
                        <input
                          type="text"
                          value={skill.note}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.skillsSection.items];
                              items[idx] = {...skill, note: e.target.value};
                              return {...p, skillsSection: {...p.skillsSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-1 sm:flex sm:justify-end">
                        <button
                          type="button"
                          aria-label={`Delete ${skill.name}`}
                          onClick={() =>
                            mutate((p) => ({
                              ...p,
                              skillsSection: {
                                ...p.skillsSection,
                                items: p.skillsSection.items.filter((i) => i.id !== skill.id),
                              },
                            }))
                          }
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#333333] text-[#9e9e9e] transition-colors hover:border-[#fca5a5] hover:text-[#fca5a5]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-5 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-[24px] font-bold text-white">Services</h2>
                  <button
                    type="button"
                    onClick={() =>
                      mutate((p) => ({
                        ...p,
                        servicesSection: {
                          ...p.servicesSection,
                          items: [
                            ...p.servicesSection.items,
                            {
                              id: `srv-${Date.now()}`,
                              number: String(p.servicesSection.items.length + 1).padStart(2, '0'),
                              title: 'New Service',
                              description: 'Describe what you offer.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Service
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.servicesSection.items.map((srv, idx) => (
                    <div
                      key={srv.id}
                      className="space-y-3 rounded-[12px] border border-[#262626] bg-[#080808] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-2">
                          <label className={LABEL_CLASS}>No.</label>
                          <input
                            type="text"
                            value={srv.number}
                            onChange={(e) =>
                              mutate((p) => {
                                const items = [...p.servicesSection.items];
                                items[idx] = {...srv, number: e.target.value};
                                return {...p, servicesSection: {...p.servicesSection, items}};
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="sm:col-span-9">
                          <label className={LABEL_CLASS}>Service Title</label>
                          <input
                            type="text"
                            value={srv.title}
                            onChange={(e) =>
                              mutate((p) => {
                                const items = [...p.servicesSection.items];
                                items[idx] = {...srv, title: e.target.value};
                                return {...p, servicesSection: {...p.servicesSection, items}};
                              })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="sm:col-span-1 sm:flex sm:items-end sm:justify-end">
                          <button
                            type="button"
                            aria-label={`Delete ${srv.title}`}
                            onClick={() =>
                              mutate((p) => ({
                                ...p,
                                servicesSection: {
                                  ...p.servicesSection,
                                  items: p.servicesSection.items.filter((i) => i.id !== srv.id),
                                },
                              }))
                            }
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#333333] text-[#9e9e9e] transition-colors hover:border-[#fca5a5] hover:text-[#fca5a5]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Description</label>
                        <input
                          type="text"
                          value={srv.description}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.servicesSection.items];
                              items[idx] = {...srv, description: e.target.value};
                              return {...p, servicesSection: {...p.servicesSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[24px] font-bold text-white">
                    Portfolio Projects
                  </h2>
                  <p className="mt-1 text-[14px] text-[#9e9e9e]">
                    Add, update, or remove projects shown in Selected Works.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    mutate((p) => {
                      const newProject: PortfolioProject = {
                        id: `proj-${Date.now()}`,
                        title: 'New Project',
                        category: 'AI Projects',
                        year: String(new Date().getFullYear()),
                        client: '',
                        role: '',
                        description: 'Short project summary shown on the gallery card.',
                        details: '',
                        deliverables: [],
                        imageUrl: '',
                        imageAlt: 'New project preview',
                      };
                      return {
                        ...p,
                        portfolioSection: {
                          ...p.portfolioSection,
                          items: [newProject, ...p.portfolioSection.items],
                        },
                      };
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white px-5 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Project
                </button>
              </div>

              <div className="space-y-5">
                {draft.portfolioSection.items.map((project, idx) => (
                  <div
                    key={project.id}
                    className="space-y-4 rounded-[14px] border border-[#262626] bg-[#080808] p-5"
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-[#222222] pb-3">
                      <span className="font-display text-[17px] font-semibold text-white">
                        {project.title || 'Untitled Project'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          mutate((p) => ({
                            ...p,
                            portfolioSection: {
                              ...p.portfolioSection,
                              items: p.portfolioSection.items.filter((i) => i.id !== project.id),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[12.5px] text-[#9e9e9e] hover:text-[#fca5a5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>

                    <AdminImageField
                      label="Cover Image"
                      value={project.imageUrl}
                      onChange={(url) =>
                        mutate((p) => {
                          const items = [...p.portfolioSection.items];
                          items[idx] = {...project, imageUrl: url};
                          return {...p, portfolioSection: {...p.portfolioSection, items}};
                        })
                      }
                      token={token}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Title</label>
                        <input
                          type="text"
                          value={project.title}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.portfolioSection.items];
                              items[idx] = {...project, title: e.target.value};
                              return {...p, portfolioSection: {...p.portfolioSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Category</label>
                        <select
                          value={project.category}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.portfolioSection.items];
                              items[idx] = {
                                ...project,
                                category: e.target.value as PortfolioProject['category'],
                              };
                              return {...p, portfolioSection: {...p.portfolioSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        >
                          {PROJECT_CATEGORY_OPTIONS.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Year</label>
                        <input
                          type="text"
                          value={project.year}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.portfolioSection.items];
                              items[idx] = {...project, year: e.target.value};
                              return {...p, portfolioSection: {...p.portfolioSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className={LABEL_CLASS}>Client</label>
                        <input
                          type="text"
                          value={project.client}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.portfolioSection.items];
                              items[idx] = {...project, client: e.target.value};
                              return {...p, portfolioSection: {...p.portfolioSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Role</label>
                        <input
                          type="text"
                          value={project.role}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.portfolioSection.items];
                              items[idx] = {...project, role: e.target.value};
                              return {...p, portfolioSection: {...p.portfolioSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Card Description</label>
                      <input
                        type="text"
                        value={project.description}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.portfolioSection.items];
                            items[idx] = {...project, description: e.target.value};
                            return {...p, portfolioSection: {...p.portfolioSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Full Project Details (Modal)</label>
                      <textarea
                        rows={3}
                        value={project.details}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.portfolioSection.items];
                            items[idx] = {...project, details: e.target.value};
                            return {...p, portfolioSection: {...p.portfolioSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Deliverables (comma separated)</label>
                      <input
                        type="text"
                        value={project.deliverables.join(', ')}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.portfolioSection.items];
                            items[idx] = {
                              ...project,
                              deliverables: e.target.value
                                .split(',')
                                .map((d) => d.trim())
                                .filter(Boolean),
                            };
                            return {...p, portfolioSection: {...p.portfolioSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BLOG POSTS */}
          {activeTab === 'blog' && (
            <div className="space-y-6 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[24px] font-bold text-white">
                    Blog Posts (Notes &amp; Thoughts)
                  </h2>
                  <p className="mt-1 text-[14px] text-[#9e9e9e]">
                    Write new essays or edit existing posts shown in the reading modal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    mutate((p) => {
                      const newPost: ArticleItem = {
                        id: `post-${Date.now()}`,
                        category: 'Craft',
                        date: new Date().toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        }),
                        readingTime: '3 min read',
                        title: 'New essay title',
                        description: 'Short summary displayed in the Notes & Thoughts list.',
                        paragraphs: ['Write your article content here.'],
                      };
                      return {
                        ...p,
                        notesSection: {
                          ...p.notesSection,
                          items: [newPost, ...p.notesSection.items],
                        },
                      };
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white px-5 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New Post
                </button>
              </div>

              <div className="space-y-5">
                {draft.notesSection.items.map((post, idx) => (
                  <div
                    key={post.id}
                    className="space-y-4 rounded-[14px] border border-[#262626] bg-[#080808] p-5"
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-[#222222] pb-3">
                      <span className="font-display text-[17px] font-semibold text-white">
                        {post.title || 'Untitled Post'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          mutate((p) => ({
                            ...p,
                            notesSection: {
                              ...p.notesSection,
                              items: p.notesSection.items.filter((i) => i.id !== post.id),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[12.5px] text-[#9e9e9e] hover:text-[#fca5a5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Category</label>
                        <input
                          type="text"
                          value={post.category}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.notesSection.items];
                              items[idx] = {...post, category: e.target.value};
                              return {...p, notesSection: {...p.notesSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Date</label>
                        <input
                          type="text"
                          value={post.date}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.notesSection.items];
                              items[idx] = {...post, date: e.target.value};
                              return {...p, notesSection: {...p.notesSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Reading Time</label>
                        <input
                          type="text"
                          value={post.readingTime}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.notesSection.items];
                              items[idx] = {...post, readingTime: e.target.value};
                              return {...p, notesSection: {...p.notesSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Article Title</label>
                      <input
                        type="text"
                        value={post.title}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.notesSection.items];
                            items[idx] = {...post, title: e.target.value};
                            return {...p, notesSection: {...p.notesSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Short Excerpt</label>
                      <input
                        type="text"
                        value={post.description}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.notesSection.items];
                            items[idx] = {...post, description: e.target.value};
                            return {...p, notesSection: {...p.notesSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>
                        Full Article Content (separate paragraphs with a blank line)
                      </label>
                      <textarea
                        rows={6}
                        value={post.paragraphs.join('\n\n')}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.notesSection.items];
                            items[idx] = {
                              ...post,
                              paragraphs: e.target.value
                                .split(/\n{2,}/)
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            return {...p, notesSection: {...p.notesSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[24px] font-bold text-white">Testimonials</h2>
                  <p className="mt-1 text-[14px] text-[#9e9e9e]">
                    Manage client reviews displayed on your live portfolio site.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    mutate((p) => {
                      const newTestimonial: TestimonialItem = {
                        id: `test-${Date.now()}`,
                        name: 'Client Name',
                        role: 'Founder',
                        company: 'Company Name',
                        quote: 'Share a genuine quote about working together.',
                        rating: 5,
                        avatarUrl: '',
                      };
                      return {
                        ...p,
                        testimonialsSection: {
                          ...p.testimonialsSection,
                          items: [...p.testimonialsSection.items, newTestimonial],
                        },
                      };
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-white px-5 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Testimonial
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.testimonialsSection.title}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        testimonialsSection: {...p.testimonialsSection, title: e.target.value},
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Section Subtitle</label>
                  <input
                    type="text"
                    value={draft.testimonialsSection.subtitle}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        testimonialsSection: {...p.testimonialsSection, subtitle: e.target.value},
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-5">
                {draft.testimonialsSection.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-4 rounded-[14px] border border-[#262626] bg-[#080808] p-5"
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-[#222222] pb-3">
                      <span className="font-display text-[17px] font-semibold text-white">
                        {item.name || 'Client'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          mutate((p) => ({
                            ...p,
                            testimonialsSection: {
                              ...p.testimonialsSection,
                              items: p.testimonialsSection.items.filter((i) => i.id !== item.id),
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[12.5px] text-[#9e9e9e] hover:text-[#fca5a5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>

                    <AdminImageField
                      label="Client Avatar (optional)"
                      value={item.avatarUrl}
                      onChange={(url) =>
                        mutate((p) => {
                          const items = [...p.testimonialsSection.items];
                          items[idx] = {...item, avatarUrl: url};
                          return {...p, testimonialsSection: {...p.testimonialsSection, items}};
                        })
                      }
                      token={token}
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                      <div>
                        <label className={LABEL_CLASS}>Name</label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.testimonialsSection.items];
                              items[idx] = {...item, name: e.target.value};
                              return {...p, testimonialsSection: {...p.testimonialsSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Role</label>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.testimonialsSection.items];
                              items[idx] = {...item, role: e.target.value};
                              return {...p, testimonialsSection: {...p.testimonialsSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Company</label>
                        <input
                          type="text"
                          value={item.company}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.testimonialsSection.items];
                              items[idx] = {...item, company: e.target.value};
                              return {...p, testimonialsSection: {...p.testimonialsSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Rating</label>
                        <select
                          value={item.rating}
                          onChange={(e) =>
                            mutate((p) => {
                              const items = [...p.testimonialsSection.items];
                              items[idx] = {...item, rating: Number(e.target.value)};
                              return {...p, testimonialsSection: {...p.testimonialsSection, items}};
                            })
                          }
                          className={INPUT_CLASS}
                        >
                          {[5, 4, 3, 2, 1].map((num) => (
                            <option key={num} value={num}>
                              {num} Stars
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Quote</label>
                      <textarea
                        rows={3}
                        value={item.quote}
                        onChange={(e) =>
                          mutate((p) => {
                            const items = [...p.testimonialsSection.items];
                            items[idx] = {...item, quote: e.target.value};
                            return {...p, testimonialsSection: {...p.testimonialsSection, items}};
                          })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT & SOCIAL */}
          {activeTab === 'contact' && (
            <div className="space-y-6 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
              <h2 className="font-display text-[24px] font-bold text-white">
                Contact &amp; Social Links
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.contactSection.title}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        contactSection: {...p.contactSection, title: e.target.value},
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Availability / Location</label>
                  <input
                    type="text"
                    value={draft.contactSection.location}
                    onChange={(e) =>
                      mutate((p) => ({
                        ...p,
                        contactSection: {...p.contactSection, location: e.target.value},
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Contact Email</label>
                <input
                  type="email"
                  value={draft.contactSection.email}
                  onChange={(e) =>
                    mutate((p) => ({
                      ...p,
                      contactSection: {...p.contactSection, email: e.target.value},
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Contact Description</label>
                <textarea
                  rows={2}
                  value={draft.contactSection.description}
                  onChange={(e) =>
                    mutate((p) => ({
                      ...p,
                      contactSection: {...p.contactSection, description: e.target.value},
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="border-t border-[#222222] pt-6">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h3 className="font-display text-[18px] font-semibold text-white">
                    Social Links
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      mutate((p) => ({
                        ...p,
                        contactSection: {
                          ...p.contactSection,
                          socials: [
                            ...p.contactSection.socials,
                            {id: `soc-${Date.now()}`, label: 'Website', url: 'https://'},
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Link
                  </button>
                </div>

                <div className="space-y-3">
                  {draft.contactSection.socials.map((social, idx) => (
                    <div
                      key={social.id}
                      className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-4">
                        <label className={LABEL_CLASS}>Platform Name</label>
                        <input
                          type="text"
                          value={social.label}
                          onChange={(e) =>
                            mutate((p) => {
                              const socials = [...p.contactSection.socials];
                              socials[idx] = {...social, label: e.target.value};
                              return {...p, contactSection: {...p.contactSection, socials}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-7">
                        <label className={LABEL_CLASS}>URL</label>
                        <input
                          type="url"
                          value={social.url}
                          onChange={(e) =>
                            mutate((p) => {
                              const socials = [...p.contactSection.socials];
                              socials[idx] = {...social, url: e.target.value};
                              return {...p, contactSection: {...p.contactSection, socials}};
                            })
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="sm:col-span-1 sm:flex sm:justify-end">
                        <button
                          type="button"
                          aria-label={`Delete ${social.label}`}
                          onClick={() =>
                            mutate((p) => ({
                              ...p,
                              contactSection: {
                                ...p.contactSection,
                                socials: p.contactSection.socials.filter((s) => s.id !== social.id),
                              },
                            }))
                          }
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#333333] text-[#9e9e9e] transition-colors hover:border-[#fca5a5] hover:text-[#fca5a5]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* INBOX MESSAGES */}
          {activeTab === 'inbox' && (
            <div className="space-y-5 rounded-[18px] border border-[#262626] bg-[#101010] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[24px] font-bold text-white">Inbox Messages</h2>
                  <p className="mt-1 text-[14px] text-[#9e9e9e]">
                    Messages submitted through the website contact form.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loadMessages(token)}
                  className="rounded-full border border-[#333333] px-4 py-1.5 text-[13px] text-[#d4d4d4] transition-colors hover:border-white hover:text-white"
                >
                  Refresh
                </button>
              </div>

              {messagesLoading ? (
                <p className="py-10 text-center text-[14.5px] text-[#9e9e9e]">Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="rounded-[12px] border border-[#262626] bg-[#080808] py-12 text-center text-[14.5px] text-[#9e9e9e]">
                  No messages yet. Submissions from the Contact form will appear here.
                </p>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-[14px] border border-[#262626] bg-[#080808] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-[16px] font-semibold text-white">{msg.subject}</p>
                          <p className="mt-0.5 text-[13px] text-[#9e9e9e]">
                            {msg.name} · {msg.email} · {msg.sentAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="inline-flex items-center gap-1 text-[12.5px] text-[#9e9e9e] hover:text-[#fca5a5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[14.5px] leading-[1.65] text-[#d4d4d4]">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
