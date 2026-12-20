import {useEffect, useState, type FormEvent} from 'react';
import {ArrowUpRight, Check, Copy, Mail, MapPin} from 'lucide-react';
import type {SiteContent} from '../data/defaultSiteContent';
import {Reveal} from './Reveal';

interface ContactSectionProps {
  section: SiteContent['contactSection'];
  prefillSubject: string;
}

export function ContactSection({section, prefillSubject}: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    email: string;
    subject: string;
    sentAt: string;
  } | null>(null);

  useEffect(() => {
    if (prefillSubject) {
      setSubject(prefillSubject);
      setSubmittedInfo(null);
    }
  }, [prefillSubject]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(section.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      setError('Please complete all fields before sending your message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not send message. Please try again.');
        return;
      }

      setSubmittedInfo({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        sentAt: data?.message?.sentAt || 'just now',
      });
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error while sending message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-t border-[#1e1e1e] py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                {section.eyebrow}
              </p>
              <h2 className="mt-3 text-balance font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
                {section.title}
              </h2>
              <p className="mt-4 max-w-[400px] text-[15.5px] leading-[1.68] text-[#b5b5b5]">
                {section.description}
              </p>

              <div className="mt-10 space-y-5 border-t border-[#262626] pt-8">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-white" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] text-[#8f8f8f]">Email</p>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="mt-0.5 inline-flex items-center gap-2 text-[15px] font-medium text-white transition-opacity hover:opacity-80"
                    >
                      <span className="break-all">{section.email}</span>
                      {copied ? (
                        <Check className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0 text-[#8f8f8f]" aria-hidden="true" />
                      )}
                    </button>
                    {copied && <p className="mt-1 text-[12px] text-[#b5b5b5]">Copied to clipboard</p>}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-white" aria-hidden="true" />
                  <div>
                    <p className="text-[12.5px] text-[#8f8f8f]">Availability</p>
                    <p className="mt-0.5 text-[15px] text-white">{section.location}</p>
                  </div>
                </div>
              </div>

              {section.socials.filter((social) => /^https?:\/\//i.test(social.url)).length > 0 && (
                <div className="mt-10 border-t border-[#262626] pt-8">
                  <p className="text-[12.5px] text-[#8f8f8f]">Social Profiles</p>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                    {section.socials
                      .filter((social) => /^https?:\/\//i.test(social.url))
                      .map((social) => (
                        <a
                          key={social.id}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center justify-between rounded-lg border border-[#262626] bg-[#101010] px-4 py-2.5 text-[14px] text-[#d4d4d4] transition-colors hover:border-white hover:text-white"
                        >
                          <span>{social.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#777777] transition-colors group-hover:text-white" />
                        </a>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[20px] border border-[#262626] bg-[#101010] p-7 sm:p-10">
                {submittedInfo ? (
                  <div className="py-6">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white text-white">
                      <Check className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-[28px] font-bold tracking-[-0.02em] text-white">
                      Message sent, {submittedInfo.name}.
                    </h3>
                    <p className="mt-3 max-w-[460px] text-[15px] leading-[1.68] text-[#b5b5b5]">
                      Thanks for reaching out about{' '}
                      <span className="font-medium text-white">{submittedInfo.subject}</span>. Your
                      message has been saved to the inbox and I will respond to{' '}
                      <span className="font-medium text-white">{submittedInfo.email}</span> shortly.
                    </p>
                    <p className="mt-5 border-t border-[#262626] pt-4 text-[13px] text-[#8f8f8f]">
                      Sent on {submittedInfo.sentAt}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedInfo(null)}
                      className="mt-7 rounded-full border border-white px-7 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-white hover:text-black"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="full-name"
                          className="mb-2 block text-[13px] font-medium text-[#e0e0e0]"
                        >
                          Full Name
                        </label>
                        <input
                          id="full-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full rounded-[12px] border border-[#333333] bg-black px-4 py-3 text-[15px] text-white outline-none transition-colors placeholder:text-[#6b6b6b] focus:border-white"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="email-address"
                          className="mb-2 block text-[13px] font-medium text-[#e0e0e0]"
                        >
                          Email Address
                        </label>
                        <input
                          id="email-address"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-[12px] border border-[#333333] bg-black px-4 py-3 text-[15px] text-white outline-none transition-colors placeholder:text-[#6b6b6b] focus:border-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="mb-2 block text-[13px] font-medium text-[#e0e0e0]"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="What would you like to discuss?"
                        className="w-full rounded-[12px] border border-[#333333] bg-black px-4 py-3 text-[15px] text-white outline-none transition-colors placeholder:text-[#6b6b6b] focus:border-white"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-body"
                        className="mb-2 block text-[13px] font-medium text-[#e0e0e0]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-body"
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell me about your project, goals, or feedback..."
                        className="w-full resize-none rounded-[12px] border border-[#333333] bg-black px-4 py-3 text-[15px] leading-[1.6] text-white outline-none transition-colors placeholder:text-[#6b6b6b] focus:border-white"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-[13.5px] font-medium text-[#fca5a5]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-[48px] items-center justify-center rounded-full border border-white bg-white px-9 text-[15px] font-medium text-black transition-colors duration-200 hover:bg-transparent hover:text-white disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
