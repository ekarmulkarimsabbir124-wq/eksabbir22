import {Star} from 'lucide-react';
import type {SiteContent} from '../data/defaultSiteContent';
import {Reveal} from './Reveal';

interface TestimonialsSectionProps {
  section: SiteContent['testimonialsSection'];
}

export function TestimonialsSection({section}: TestimonialsSectionProps) {
  if (!section.items.length) return null;

  return (
    <section id="testimonials" className="border-t border-[#1e1e1e] py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
        <Reveal>
          <div className="max-w-[560px]">
            <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
              {section.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
              {section.title}
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.68] text-[#b5b5b5]">{section.subtitle}</p>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {section.items.map((item, index) => (
            <Reveal key={item.id} delayMs={index * 45}>
              <figure className="flex h-full flex-col justify-between rounded-[16px] border border-[#262626] bg-[#101010] p-7">
                <div>
                  <div
                    className="flex items-center gap-1"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({length: 5}).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className={`h-3.5 w-3.5 ${
                          starIdx < item.rating ? 'fill-white text-white' : 'text-[#3a3a3a]'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  <blockquote className="mt-5 text-[15.5px] leading-[1.7] text-[#dcdcdc]">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <figcaption className="mt-7 flex items-center gap-3.5 border-t border-[#222222] pt-5">
                  {item.avatarUrl ? (
                    <img
                      src={item.avatarUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 shrink-0 rounded-full border border-[#333333] object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#333333] bg-[#1a1a1a] text-[13px] font-semibold text-white"
                    >
                      {item.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-semibold text-white">{item.name}</p>
                    <p className="truncate text-[13px] text-[#9e9e9e]">
                      {[item.role, item.company].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
