import {useEffect, useState} from 'react';
import {
  ArrowRight,
  ArrowUp,
  Bot,
  Code2,
  Cpu,
  Film,
  Layout,
  Lock,
  Megaphone,
  PenTool,
  Smartphone,
  Sparkles,
  Target,
} from 'lucide-react';
import {Navbar} from './components/Navbar';
import {PortfolioSection} from './components/PortfolioSection';
import {ArticleModal} from './components/ArticleModal';
import {TestimonialsSection} from './components/TestimonialsSection';
import {ContactSection} from './components/ContactSection';
import {AdminPanel} from './components/AdminPanel';
import {Reveal} from './components/Reveal';
import {
  DEFAULT_SITE_CONTENT,
  type ArticleItem,
  type SiteContent,
} from './data/defaultSiteContent';

const SKILL_ICON_MAP = {
  ai: Cpu,
  automation: Bot,
  'graphic-design': PenTool,
  'digital-marketing': Megaphone,
  ads: Target,
  wordpress: Layout,
  'web-dev': Code2,
  'app-dev': Smartphone,
  'video-editing': Film,
  content: Sparkles,
} as const;

export default function App() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [view, setView] = useState<'site' | 'admin'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#admin' ? 'admin' : 'site'
  );
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [arrowBouncing, setArrowBouncing] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/site-content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.content) {
          setContent(data.content);
        }
      })
      .catch(() => {
        // Keep bundled defaults if API is temporarily unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = content.brand.siteTitle || content.brand.name;
  }, [content.brand.siteTitle, content.brand.name]);

  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash === '#admin' ? 'admin' : 'site');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAdmin = () => {
    window.history.pushState(null, '', '#admin');
    setView('admin');
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const closeAdmin = () => {
    window.history.pushState(null, '', window.location.pathname);
    setView('site');
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const scrollToContact = (subject?: string) => {
    if (subject) {
      setContactSubject(subject);
    }
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleBackToTop = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
    setArrowBouncing(false);
    requestAnimationFrame(() => setArrowBouncing(true));
    setTimeout(() => setArrowBouncing(false), 340);
  };

  if (view === 'admin') {
    return (
      <AdminPanel
        content={content}
        onContentSaved={(updated) => setContent(updated)}
        onExit={closeAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      <Navbar brandName={content.brand.name} logoUrl={content.brand.logoUrl} />

      <main>
        {/* HERO SECTION */}
        <section
          id="home"
          className="relative flex min-h-[calc(100vh-72px)] items-center overflow-hidden border-b border-[#1e1e1e]"
        >
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-6 py-14 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-16">
            <div className="lg:col-span-7">
              <p className="animate-hero-in text-[13px] font-medium tracking-[0.18em] text-[#b5b5b5]">
                {content.hero.eyebrow}
              </p>

              <h1 className="animate-hero-delay-1 mt-4 text-balance font-display text-[44px] font-bold leading-[1.04] tracking-[-0.03em] text-white sm:text-[58px] lg:text-[66px]">
                {content.hero.heading}
              </h1>

              <p className="animate-hero-delay-1 mt-5 max-w-[540px] text-[18px] font-medium leading-[1.45] text-[#e8e8e8] sm:text-[20px]">
                {content.hero.subtitle}
              </p>

              <p className="animate-hero-delay-2 mt-4 max-w-[540px] text-[15.5px] leading-[1.7] text-[#b5b5b5]">
                {content.hero.description}
              </p>

              <div className="animate-hero-delay-2 mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#portfolio"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('portfolio')?.scrollIntoView({behavior: 'smooth'});
                  }}
                  className="inline-flex h-[48px] items-center justify-center rounded-full border border-white bg-white px-8 text-[15px] font-medium text-black transition-colors duration-200 hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {content.hero.primaryCta}
                </a>

                <button
                  type="button"
                  onClick={() => scrollToContact()}
                  className="inline-flex h-[48px] items-center justify-center rounded-full border border-[#444444] bg-transparent px-8 text-[15px] font-medium text-white transition-colors duration-200 hover:border-white hover:bg-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {content.hero.secondaryCta}
                </button>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative animate-hero-delay-1 w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[430px]">
                <img
                  src={content.hero.imageUrl}
                  alt={content.hero.imageAlt}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="block h-auto w-full select-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black via-black/45 to-transparent"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT ME SECTION */}
        <section id="about" className="py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
            <Reveal>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5">
                  <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                    {content.about.eyebrow}
                  </p>
                  <h2 className="mt-3 text-balance font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
                    {content.about.title}
                  </h2>
                </div>

                <div className="space-y-5 text-[16px] leading-[1.78] text-[#cfcfcf] lg:col-span-7">
                  {content.about.paragraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === content.about.paragraphs.length - 1 ? 'font-medium text-white' : ''
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section id="skills" className="border-t border-[#1e1e1e] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
            <Reveal>
              <div className="max-w-[540px]">
                <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                  {content.skillsSection.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
                  {content.skillsSection.title}
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {content.skillsSection.items.map((skill, index) => {
                const Icon = SKILL_ICON_MAP[skill.id as keyof typeof SKILL_ICON_MAP] ?? Sparkles;
                return (
                  <Reveal key={skill.id} delayMs={index * 25}>
                    <div className="group flex h-full flex-col justify-between rounded-[14px] border border-[#262626] bg-[#101010] p-5 transition-colors duration-200 hover:border-white">
                      <Icon
                        className="h-5 w-5 text-white transition-transform duration-200 group-hover:-translate-y-0.5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <div className="mt-6">
                        <h3 className="text-[15px] font-semibold leading-[1.35] text-white">
                          {skill.name}
                        </h3>
                        <p className="mt-1.5 text-[13px] leading-[1.5] text-[#9e9e9e]">
                          {skill.note}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* SERVICES SECTION */}
        <section id="services" className="border-t border-[#1e1e1e] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
            <Reveal>
              <div className="max-w-[540px]">
                <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                  {content.servicesSection.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
                  {content.servicesSection.title}
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {content.servicesSection.items.map((service, index) => (
                <Reveal key={service.id} delayMs={index * 40}>
                  <div className="group flex h-full flex-col rounded-[16px] border border-[#262626] bg-[#101010] p-7 transition-colors duration-200 hover:border-white">
                    <span className="tabular-nums text-[13px] font-medium text-[#8f8f8f]">
                      {service.number}.
                    </span>
                    <h3 className="mt-4 font-display text-[22px] font-semibold tracking-[-0.015em] text-white">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-[15px] leading-[1.65] text-[#b5b5b5]">
                      {service.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToContact(`Service inquiry: ${service.title}`)}
                      className="mt-7 inline-flex items-center gap-1.5 self-start text-[13.5px] font-medium text-[#d4d4d4] transition-colors group-hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      Discuss service
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* PORTFOLIO SECTION */}
        <PortfolioSection
          section={content.portfolioSection}
          onRequestProject={(subject) => scrollToContact(subject)}
        />

        {/* NOTES & THOUGHTS (BLOG) SECTION */}
        <section id="notes" className="border-t border-[#1e1e1e] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
            <Reveal>
              <div className="max-w-[580px]">
                <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                  {content.notesSection.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
                  {content.notesSection.title}
                </h2>
                <p className="mt-4 text-[15.5px] leading-[1.68] text-[#b5b5b5]">
                  {content.notesSection.subtitle}
                </p>
              </div>
            </Reveal>

            <div className="mt-12 divide-y divide-[#262626] border-y border-[#262626]">
              {content.notesSection.items.map((article, index) => (
                <Reveal key={article.id} delayMs={index * 35}>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="group flex w-full flex-col gap-4 py-8 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    <div className="max-w-[700px]">
                      <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#9e9e9e]">
                        <span>{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readingTime}</span>
                      </div>

                      <h3 className="mt-2 font-display text-[22px] font-semibold tracking-[-0.015em] text-white transition-opacity group-hover:opacity-85 sm:text-[26px]">
                        {article.title}
                      </h3>

                      <p className="mt-2.5 text-[15px] leading-[1.65] text-[#b5b5b5]">
                        {article.description}
                      </p>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#333333] px-5 py-2 text-[13.5px] font-medium text-white transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black sm:self-center">
                      Read
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <TestimonialsSection section={content.testimonialsSection} />

        {/* VISION & GOAL SECTION */}
        <section className="border-t border-[#1e1e1e] py-20 sm:py-28">
          <div className="mx-auto w-full max-w-[920px] px-6 text-center sm:px-8">
            <Reveal>
              <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                {content.visionSection.eyebrow}
              </p>
              <h2 className="mt-5 text-balance font-display text-[30px] font-semibold leading-[1.24] tracking-[-0.02em] text-white sm:text-[42px]">
                {content.visionSection.statement}
              </h2>
              <p className="mx-auto mt-6 max-w-[620px] text-[16px] leading-[1.72] text-[#b5b5b5]">
                {content.visionSection.description}
              </p>
            </Reveal>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <ContactSection section={content.contactSection} prefillSubject={contactSubject} />
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#222222] bg-[#050505] py-12">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start justify-between gap-8 px-6 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-display text-[18px] font-bold tracking-[0.14em] text-white">
              {content.brand.name}
            </p>
            <p className="mt-2 text-[14px] text-[#b5b5b5]">{content.brand.footerTagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#8a8a8a]">
              <span>{content.brand.copyrightText}</span>
              <span aria-hidden="true">·</span>
              <span>{content.brand.footerNote}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={openAdmin}
                className="inline-flex items-center gap-1 text-[#8a8a8a] transition-colors hover:text-white"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                Admin
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#333333] bg-[#101010] text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className={arrowBouncing ? 'inline-flex animate-arrow-bounce' : 'inline-flex'}>
              <ArrowUp className="h-4 w-4" />
            </span>
          </button>
        </div>
      </footer>

      <ArticleModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
        onDiscuss={(subject) => scrollToContact(subject)}
      />
    </div>
  );
}
