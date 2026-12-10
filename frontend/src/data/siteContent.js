// Centralized content configuration — edit this file to adapt the entire site to any new case study.

export const siteConfig = {
  brandName: 'Aetheris',
  tagline: 'Modern Full-Stack Architecture',
  navLinks: [
    { label: 'Overview', href: '#overview' },
    { label: 'Highlights', href: '#features' },
    { label: 'Collection', href: '#collection' },
    { label: 'Contact', href: '#contact' },
  ],
};

export const heroContent = {
  badge: 'Open & Customizable Architecture',
  title: 'Build Clean, Expressive Web Experiences',
  subtitle:
    'A thoughtfully structured full-stack foundation combining React, Tailwind CSS, Framer Motion, Express, and MongoDB. Designed to be adapted effortlessly to any case study or topic.',
  primaryCta: { label: 'Explore Collection', href: '#collection' },
  secondaryCta: { label: 'Get in Touch', href: '#contact' },
};

export const infoSections = [
  {
    id: 'overview',
    eyebrow: 'Modular Design',
    title: 'Structured for Clarity and Rapid Customization',
    description:
      'Every section, card, and data model is decoupled from hardcoded business logic. Swap out the copy in a single configuration file, adjust the color palette, or extend the Mongoose schemas to fit any domain.',
    points: [
      'Centralized content configuration for instant case-study adaptation',
      'Clean separation between UI components, API services, and backend routes',
      'Accessible typography and balanced whitespace across all screen sizes',
    ],
    stats: [
      { value: '100%', label: 'Responsive Layout' },
      { value: 'REST', label: 'Express API' },
      { value: 'CRUD', label: 'MongoDB Ready' },
    ],
  },
];

export const featureCards = [
  {
    id: 'f1',
    icon: 'Layers',
    title: 'Reusable Components',
    description:
      'Modular React components built with clean props and consistent spacing so you can rearrange or extend sections without friction.',
  },
  {
    id: 'f2',
    icon: 'Sparkles',
    title: 'Fluid Motion',
    description:
      'Subtle, GPU-accelerated entrance and hover transitions powered by Framer Motion that enhance readability without distracting.',
  },
  {
    id: 'f3',
    icon: 'Database',
    title: 'Live MongoDB Persistence',
    description:
      'Full Create, Read, Update, and Delete operations backed by Mongoose schemas with server-side validation and clean error handling.',
  },
  {
    id: 'f4',
    icon: 'ShieldCheck',
    title: 'Validated Forms',
    description:
      'Client-side and server-side validation working together, complete with loading indicators and instant feedback notifications.',
  },
  {
    id: 'f5',
    icon: 'Smartphone',
    title: 'Responsive Navigation',
    description:
      'A sticky glassmorphic header with smooth anchor scrolling and an animated mobile drawer for smaller viewports.',
  },
  {
    id: 'f6',
    icon: 'Sliders',
    title: 'Environment Configured',
    description:
      'Separate .env configurations for frontend and backend, keeping API endpoints, ports, and database URIs clean and portable.',
  },
];

export const footerContent = {
  description:
    'A clean, generic full-stack web foundation built with React, Vite, Tailwind CSS, Express, and MongoDB.',
  links: [
    { label: 'Overview', href: '#overview' },
    { label: 'Highlights', href: '#features' },
    { label: 'Collection', href: '#collection' },
    { label: 'Contact', href: '#contact' },
  ],
  copyright: `© ${new Date().getFullYear()} Aetheris Template. Built for modern web projects.`,
};
