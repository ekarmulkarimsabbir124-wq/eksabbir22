export type PortfolioCategory =
  | 'All Projects'
  | 'AI Projects'
  | 'Graphic Design'
  | 'Web Development'
  | 'App Development'
  | 'Digital Marketing'
  | 'Video Editing';

export interface SkillItem {
  id: string;
  name: string;
  note: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All Projects'>;
  year: string;
  client: string;
  role: string;
  description: string;
  details: string;
  deliverables: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface ArticleItem {
  id: string;
  category: string;
  date: string;
  readingTime: string;
  title: string;
  description: string;
  paragraphs: string[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  avatarUrl: string;
}

export interface SocialLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: string;
}

export interface SiteContent {
  brand: {
    name: string;
    logoUrl: string;
    ownerName: string;
    siteTitle: string;
    footerTagline: string;
    copyrightText: string;
    footerNote: string;
  };
  hero: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    imageUrl: string;
    imageAlt: string;
  };
  about: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
  };
  skillsSection: {
    eyebrow: string;
    title: string;
    items: SkillItem[];
  };
  servicesSection: {
    eyebrow: string;
    title: string;
    items: ServiceItem[];
  };
  portfolioSection: {
    eyebrow: string;
    title: string;
    description: string;
    items: PortfolioProject[];
  };
  notesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: ArticleItem[];
  };
  testimonialsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: TestimonialItem[];
  };
  visionSection: {
    eyebrow: string;
    statement: string;
    description: string;
  };
  contactSection: {
    eyebrow: string;
    title: string;
    description: string;
    email: string;
    location: string;
    socials: SocialLinkItem[];
  };
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All Projects',
  'AI Projects',
  'Graphic Design',
  'Web Development',
  'App Development',
  'Digital Marketing',
  'Video Editing',
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    name: 'EK SABBIR',
    logoUrl: '',
    ownerName: 'Ekramul Karim Sabbir',
    siteTitle: 'EK SABBIR — Ekramul Karim Sabbir | AI & Creative Portfolio',
    footerTagline: 'Creative Ideas. Smart Technology. Digital Innovation.',
    copyrightText: '© 2026 Ekramul Karim Sabbir. All Rights Reserved.',
    footerNote: 'Designed with creativity and powered by technology.',
  },
  hero: {
    eyebrow: "HELLO, I'M",
    heading: 'EKRAMUL KARIM SABBIR',
    subtitle: 'AI Specialist, Creative Designer & Digital Technology Professional.',
    description:
      'I create innovative digital experiences through Artificial Intelligence, Graphic Design, Digital Marketing, Website Development, App Development, and Video Editing.',
    primaryCta: 'Explore My Work',
    secondaryCta: 'Contact Me',
    imageUrl: '/src/assets/images/male_3d_hero_1797742600939.jpg',
    imageAlt:
      'Smiling young 3D male cartoon character with short black hair and white T-shirt giving a peace sign on pure black background',
  },
  about: {
    eyebrow: 'ABOUT ME',
    title: 'Creativity Meets Technology.',
    paragraphs: [
      'I am an AI Specialist, Graphic Designer, Digital Marketer, Web Developer, App Developer, and Video Editor.',
      'I have experience working with modern AI tools and digital technologies. I love creating innovative designs, developing websites and applications, building AI automation solutions, and helping businesses grow online.',
      'I believe in creativity, innovation, continuous learning, and using technology to solve real-world problems.',
      'My mission is to combine creativity and technology to create meaningful digital experiences.',
    ],
  },
  skillsSection: {
    eyebrow: 'MY SKILLS',
    title: 'Capabilities & Craft',
    items: [
      {id: 'ai', name: 'Artificial Intelligence (AI)', note: 'Modern AI tools & workflows'},
      {id: 'automation', name: 'AI Automation', note: 'Smart systems that save time'},
      {id: 'graphic-design', name: 'Graphic Design', note: 'Branding, posters & visuals'},
      {id: 'digital-marketing', name: 'Digital Marketing', note: 'Online growth & strategy'},
      {id: 'ads', name: 'Facebook & Google Ads', note: 'Targeted campaign execution'},
      {id: 'wordpress', name: 'WordPress & Elementor', note: 'Custom responsive sites'},
      {id: 'web-dev', name: 'Website Development', note: 'Fast, modern web builds'},
      {id: 'app-dev', name: 'App Development', note: 'Mobile-first digital products'},
      {id: 'video-editing', name: 'Video Editing', note: 'Clean cuts for social & web'},
      {id: 'content', name: 'Creative Content Creation', note: 'Cohesive storytelling assets'},
    ],
  },
  servicesSection: {
    eyebrow: 'MY SERVICES',
    title: 'What I Can Build',
    items: [
      {
        id: 'srv-1',
        number: '01',
        title: 'AI Solutions & Automation',
        description: 'Smart AI-powered workflows and automation solutions.',
      },
      {
        id: 'srv-2',
        number: '02',
        title: 'Graphic Design',
        description: 'Creative branding, social media graphics, posters, and visual identity.',
      },
      {
        id: 'srv-3',
        number: '03',
        title: 'Digital Marketing',
        description: 'Facebook Ads, Google Ads, social media marketing, and lead generation.',
      },
      {
        id: 'srv-4',
        number: '04',
        title: 'Website Development',
        description: 'Professional responsive websites using WordPress and Elementor.',
      },
      {
        id: 'srv-5',
        number: '05',
        title: 'App Development',
        description: 'Modern mobile applications and digital solutions.',
      },
      {
        id: 'srv-6',
        number: '06',
        title: 'Video Editing',
        description: 'Creative video editing for social media, businesses, and digital content.',
      },
    ],
  },
  portfolioSection: {
    eyebrow: 'SELECTED WORKS',
    title: 'Selected Works',
    description:
      'A collection of creative projects, digital experiences, and innovative solutions.',
    items: [
      {
        id: 'neuro-automate',
        title: 'Neuro Automate Workflow',
        category: 'AI Projects',
        year: '2026',
        client: 'Internal Studio System',
        role: 'AI Automation & Workflow Design',
        description: 'Automated multi-step AI pipeline connecting intake, drafting, and delivery.',
        details:
          'Designed a calm monochrome automation dashboard and node workflow that connects lead intake, AI summarization, and client notifications—reducing repetitive manual tasks across projects.',
        deliverables: ['AI Workflow Architecture', 'Automation Nodes', 'Dashboard UI'],
        imageUrl: '/src/assets/images/portfolio_ai_automation_1797742335625.jpg',
        imageAlt:
          'Dark minimalist laptop showing monochrome AI automation node workflow on a glass desk',
      },
      {
        id: 'nova-studio-identity',
        title: 'Nova Studio Identity',
        category: 'Graphic Design',
        year: '2026',
        client: 'Nova Studio',
        role: 'Brand Identity & Print',
        description: 'Geometric monochrome emblem, manifesto poster, and tactile stationery suite.',
        details:
          'Built from modular diagonal geometry and stark black-on-white contrast that translates sharply across canvas tote bags, matte cotton business cards, and risograph posters.',
        deliverables: ['Brand Mark', 'Stationery Suite', 'Risograph Poster'],
        imageUrl: '/src/assets/images/portfolio_line_club_1797740830569.jpg',
        imageAlt:
          'Flat-lay of minimalist black-and-white tote bag, business cards, and manifesto poster on concrete',
      },
      {
        id: 'quiet-desk',
        title: 'Quiet Desk Platform',
        category: 'Web Development',
        year: '2026',
        client: 'Quiet Tools Co.',
        role: 'Responsive Web Development',
        description: 'Fast, minimalist writing workspace built for clarity and generous whitespace.',
        details:
          'Engineered a clean responsive web interface centered on fast load times, intuitive navigation, and distraction-free reading across desktop and mobile screens.',
        deliverables: ['Responsive Website', 'Component System', 'Performance Tuning'],
        imageUrl: '/src/assets/images/portfolio_quiet_desk_1797740831013.jpg',
        imageAlt: 'Minimalist laptop on a pale oak desk showing a clean monochrome writing interface',
      },
      {
        id: 'kind-note-app',
        title: 'Kind Note Mobile',
        category: 'App Development',
        year: '2025',
        client: 'Kind Note Studio',
        role: 'Mobile & Tablet App Design',
        description: 'Lightweight notes and message card app tailored for everyday clarity.',
        details:
          'Crafted a serene mobile and tablet experience replacing cluttered task suites with clean cards, fast note capture, and effortless reply flows.',
        deliverables: ['iOS & Android UI', 'Interactive Prototype', 'UX Writing'],
        imageUrl: '/src/assets/images/portfolio_kind_note_1797740831291.jpg',
        imageAlt:
          'Minimalist smartphone and tablet displaying clean white-and-black note and message screens',
      },
      {
        id: 'architectural-lines-campaign',
        title: 'Architectural Lines Launch',
        category: 'Digital Marketing',
        year: '2025',
        client: 'Mono Press',
        role: 'Digital Strategy & Paid Campaigns',
        description:
          'Editorial launch campaign pairing social funnels with high-contrast visuals.',
        details:
          'Planned the complete launch funnel across Facebook and Google Ads alongside editorial landing creatives to drive qualified readership and pre-orders for a quarterly publication.',
        deliverables: ['Campaign Strategy', 'Ad Creatives', 'Conversion Funnel'],
        imageUrl: '/src/assets/images/portfolio_mono_press_1797740831093.jpg',
        imageAlt:
          'Open monochrome Swiss grid design magazine next to a matte white hardcover book on stone',
      },
      {
        id: 'short-city-reel',
        title: 'Short City Film Cut',
        category: 'Video Editing',
        year: '2025',
        client: 'Independent Creators',
        role: 'Video Editing & Color Grading',
        description: 'Paced monochrome social reel and promotional cut with crisp audio design.',
        details:
          'Edited multi-camera sequences into tight editorial cuts designed for strong retention on social platforms, finished with timeless black-and-white grading and balanced sound.',
        deliverables: ['Full Edit', 'Monochrome Grade', 'Social Cutdowns'],
        imageUrl: '/src/assets/images/portfolio_video_editing_1797742337688.jpg',
        imageAlt:
          'Dark video editing studio desk with ultrawide monitor showing monochrome film timeline and headphones',
      },
    ],
  },
  notesSection: {
    eyebrow: 'NOTES & THOUGHTS',
    title: 'Notes & Thoughts',
    subtitle:
      'Short essays on minimal interfaces, drawing expressive line art, and listening to good feedback.',
    items: [
      {
        id: 'why-i-keep-coming-back',
        category: 'Craft',
        date: 'March 14, 2026',
        readingTime: '4 min read',
        title: 'Why I keep coming back to black ink and white space',
        description:
          'Removing color early forces every proportion, weight, and line break to earn its place on the canvas.',
        paragraphs: [
          'When a layout feels uncertain, it is tempting to reach for a louder accent color or a soft gradient box. More often than not, the real problem is spacing, proportion, or hierarchy.',
          'Working in pure black and white removes every shortcut. You quickly notice when a heading feels too timid next to a body paragraph, or when a button needs a calmer outline instead of a heavy fill.',
          'Once a screen feels clear, balanced, and unmistakably readable in monochrome—often with a single expressive drawing or crisp photograph—you rarely need to add much else.',
        ],
      },
      {
        id: 'drawing-expressive-hands',
        category: 'Illustration',
        date: 'February 2, 2026',
        readingTime: '5 min read',
        title: 'Drawing expressive hands with fewer lines',
        description:
          'Notes from sketching dozens of waving, pointing, and peace-sign gestures with one uniform brush weight.',
        paragraphs: [
          'Hands carry almost as much warmth as a smile, especially on a personal portfolio or contact page where someone is deciding whether to reach out.',
          'The trick I rely on is exaggerating the silhouette first. If a gesture still reads clearly as a simple shape at small scale, the final line art will feel effortless at full hero size.',
          'Keeping the sleeve bold and uncluttered lets the fingers stay light, friendly, and unmistakable without unnecessary creases or visual noise.',
        ],
      },
      {
        id: 'making-contact-pages-human',
        category: 'UX Writing',
        date: 'January 18, 2026',
        readingTime: '3 min read',
        title: 'Making contact pages feel like a real hello',
        description:
          'People rarely hesitate because a form is broken—they hesitate because the page sounds cold or corporate.',
        paragraphs: [
          'Too many contact pages feel like a ticket queue: stiff labels, endless required fields, and zero human warmth. That friction stops real conversations before they begin.',
          'Replacing formal jargon with a genuine greeting and a short, clear invitation to share ideas or feedback immediately lowers the barrier.',
          'Great digital work starts with an easy hello. Every interaction should reflect the same care you put into the final product.',
        ],
      },
      {
        id: 'how-i-sort-feedback',
        category: 'Process',
        date: 'December 5, 2025',
        readingTime: '4 min read',
        title: 'How I sort and act on creative feedback',
        description:
          'A small habit for turning quick reader replies and peer critiques into sharper design decisions.',
        paragraphs: [
          'The sharpest critiques rarely arrive in long slide decks. Usually it is a quick two-line note noticing that a label felt slightly unclear or a margin looked tight on a smaller screen.',
          'I keep a simple running note of each observation alongside what the person was trying to accomplish. Patterns surface surprisingly fast when you review them calmly.',
          'Whenever I ship an improvement, following up with the person who shared the note turns casual feedback into lasting collaboration.',
        ],
      },
    ],
  },
  testimonialsSection: {
    eyebrow: 'TESTIMONIALS',
    title: 'Client Feedback',
    subtitle: 'Kind words from people and teams I have collaborated with across design, AI, and web.',
    items: [
      {
        id: 'test-1',
        name: 'Arif Rahman',
        role: 'Founder',
        company: 'Northwave Digital',
        quote:
          'Ekramul turned our manual onboarding and lead follow-ups into a smooth automated workflow in days. His blend of AI know-how and clean design made everything effortless.',
        rating: 5,
        avatarUrl: '',
      },
      {
        id: 'test-2',
        name: 'Nadia Islam',
        role: 'Creative Lead',
        company: 'Mono Studio',
        quote:
          'Sharp taste, fast communication, and zero unnecessary clutter. Our new website and brand visuals immediately gave our studio a calmer, more confident presence.',
        rating: 5,
        avatarUrl: '',
      },
      {
        id: 'test-3',
        name: 'Tanvir Hossain',
        role: 'Operations Manager',
        company: 'Apex Commerce',
        quote:
          'From video creatives to Facebook and Google Ads targeting, every deliverable arrived polished and ready to launch. Highly recommend working with Ekramul.',
        rating: 5,
        avatarUrl: '',
      },
    ],
  },
  visionSection: {
    eyebrow: 'MY VISION & GOAL',
    statement:
      'To become a successful AI professional, continuously learn new technologies, and build innovative digital solutions for the future.',
    description:
      'I want to use my creativity, technical knowledge, and AI skills to help people and businesses achieve their goals.',
  },
  contactSection: {
    eyebrow: 'CONTACT',
    title: "Let's Work Together",
    description: "Have a project in mind? Let's create something amazing together.",
    email: 'ekarmulkarimsabbir.124@gmail.com',
    location: 'Tongi College Gate, Gazipur',
    socials: [
      {id: 'facebook', label: 'Facebook', url: 'https://facebook.com'},
      {id: 'instagram', label: 'Instagram', url: 'https://instagram.com'},
      {id: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com'},
      {id: 'github', label: 'GitHub', url: 'https://github.com'},
      {id: 'youtube', label: 'YouTube', url: 'https://youtube.com'},
      {id: 'fiverr', label: 'Fiverr', url: 'https://fiverr.com'},
    ],
  },
};
