export type PortfolioMode = 'engineer' | 'uiux' | 'recruiter';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  client: string;
  year: string;
  category: string;
  shortDesc: string;
  engineerSummary: string;
  uiuxSummary: string;
  problem: string;
  role: string;
  architectureHighlights: string[];
  stack: string[];
  accentBg: string;
  accentText: string;
  images: string[];
}

export interface SkillItem {
  name: string;
  group: 'engineering' | 'design' | 'core';
}

export const PROFILE = {
  name: 'Nitharshana Devi S',
  title: 'Frontend Developer | React.js | TypeScript',
  subtitle: 'Frontend Developer & UI/UX Engineer',
  phone: '+91 7449155793',
  email: 'snitharshana79@gmail.com',
  linkedin: 'https://linkedin.com/in/snitharshanadevi',
  linkedinLabel: 'linkedin.com/in/snitharshanadevi',
  github: 'https://github.com/snitharshanadevi',
  githubLabel: 'github.com/snitharshanadevi',
  summary:
    'Frontend Developer building responsive, interactive enterprise ERP interfaces, reusable component architectures, dynamic dashboards, and e-commerce web apps with React.js, TypeScript, Tailwind CSS, and GSAP.',
  engineerFocus:
    'Architecting modular React.js & TypeScript interfaces, RBAC permission-driven UIs, and Swagger-backed REST API integrations for enterprise ERP workflows.',
  uiuxFocus:
    'Crafting tactile, human-centered interfaces with Figma design systems, interactive prototyping, visual storytelling, and GPU-accelerated GSAP motion.',
};

export const EXPERIENCE = [
  {
    id: 'navanala',
    role: 'Software Engineer',
    company: 'NavaNala Technologies',
    period: 'April 2026 – Present',
    location: 'Enterprise ERP Systems',
    highlights: [
      'Developed responsive frontend interfaces for enterprise ERP applications using React.js and TypeScript.',
      'Built reusable components and modular architecture across multi-module workflows.',
      'Implemented RBAC and permission-based UI rendering for secure role-scoped views.',
      'Integrated REST APIs and Swagger across User Management, Masters, R&D, and Inventory modules.',
    ],
  },
];

export const EDUCATION = {
  degree: 'B.Tech in Computer Science and Business Systems',
  institution: 'Bannari Amman Institute of Technology, Erode',
  period: '2022–2026',
  cgpa: '7.49',
};

export const ACHIEVEMENT = {
  title: 'Student Trainer — Figma',
  description: 'Led UI/UX design, wireframing, and prototyping sessions for students.',
};

export const SKILLS: SkillItem[] = [
  { name: 'React.js', group: 'core' },
  { name: 'TypeScript', group: 'core' },
  { name: 'GSAP', group: 'design' },
  { name: 'Tailwind CSS', group: 'core' },
  { name: 'REST APIs', group: 'engineering' },
  { name: 'Figma', group: 'design' },
  { name: 'Vite', group: 'engineering' },
  { name: 'ASP.NET Core Web API', group: 'engineering' },
  { name: 'CSS', group: 'design' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'enterprise-erp',
    index: '01',
    title: 'Enterprise ERP Application',
    client: 'NavaNala Technologies',
    year: '2026',
    category: 'Enterprise Architecture & RBAC',
    shortDesc:
      'Dynamic dashboards, user management, module navigation, and RBAC/permission-controlled UI.',
    engineerSummary:
      'Modular React + TypeScript ERP frontend with Swagger-integrated REST APIs, RBAC route/component guards, and multi-module state.',
    uiuxSummary:
      'Structured information hierarchy for dense User Management, Masters, R&D, and Inventory workflows with clear visual affordances.',
    problem:
      'Enterprise teams needed a unified, responsive interface to manage complex User Management, Masters, R&D, and Inventory workflows without exposing unauthorized actions across roles.',
    role: 'Frontend Software Engineer — architected reusable UI primitives, RBAC permission-based rendering, and Swagger-documented REST API integrations.',
    architectureHighlights: [
      'Permission-based UI rendering & RBAC guards for role-scoped actions',
      'Reusable component library & modular folder architecture',
      'REST API & Swagger integration across User Management, Masters, R&D, and Inventory',
      'Dynamic operational dashboards with responsive layouts',
    ],
    stack: ['React.js', 'TypeScript', 'REST APIs', 'ASP.NET Core Web API'],
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-700',
    images: [
      '/images/erp/Screenshot 2026-12-21 175501.png',
      '/images/erp/Screenshot 2026-12-21 175538.png',
      '/images/erp/Screenshot 2026-12-21 175639.png',
      '/images/erp/Screenshot 2026-12-21 175733.png',
    ],
  },
  {
    id: 'aavera-fashion',
    index: '02',
    title: 'Aavera — Fashion & Footwear Website',
    client: 'Aavera',
    year: '2025',
    category: 'Interactive E-Commerce & Motion',
    shortDesc:
      'Interactive navigation, product collections, wishlist, shopping bag, campaign sections, and GSAP animations.',
    engineerSummary:
      'Component-driven storefront built with React, TypeScript, Vite, and Tailwind CSS with stateful wishlist and shopping bag flows.',
    uiuxSummary:
      'Editorial campaign sections, tactile micro-interactions, and smooth GSAP-choreographed collection transitions.',
    problem:
      'Modern fashion shoppers expect editorial storytelling alongside fast, frictionless collection browsing, wishlist saving, and bag management.',
    role: 'Frontend & UI/UX Developer — designed interactive navigation, collection views, wishlist/bag state, and GSAP motion.',
    architectureHighlights: [
      'GSAP-powered section entrances and interactive collection transitions',
      'Stateful Wishlist and Shopping Bag drawers with instant feedback',
      'Modular product card and campaign section components',
      'Responsive Tailwind CSS layout tuned for mobile and desktop',
    ],
    stack: ['React.js', 'TypeScript', 'Vite', 'Tailwind CSS', 'GSAP'],
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-800',
    images: [],
  },
  {
    id: 'aurevya-jewellery',
    index: '03',
    title: 'Aurevya — Jewellery E-commerce Website',
    client: 'Aurevya',
    year: '2025',
    category: 'E-Commerce & Checkout Flow',
    shortDesc:
      'Customer registration/login, product presentation, UPI payment flow UI, and order tracking.',
    engineerSummary:
      'End-to-end e-commerce frontend featuring auth flows, structured product detail views, UPI checkout UI, and order tracking.',
    uiuxSummary:
      'Refined, high-trust jewellery presentation with clear pricing, streamlined UPI payment steps, and transparent order status.',
    problem:
      'High-consideration jewellery purchases require a trustworthy, distraction-free browsing experience and a familiar, low-friction UPI checkout and tracking flow.',
    role: 'Frontend Developer — built customer registration/login, product showcase, UPI payment flow UI, and order tracking.',
    architectureHighlights: [
      'Customer registration & login flow with form validation',
      'Dedicated UPI payment flow UI designed for clarity and speed',
      'Real-time-style order tracking interface for post-purchase visibility',
      'Fast Vite + React + TypeScript build',
    ],
    stack: ['React.js', 'TypeScript', 'Vite', 'CSS'],
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    images: [
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094135.png',
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094224.png',
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094256.png',
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094413.png',
    ],
  },
  {
    id: 'artisan-bakery',
    index: '04',
    title: 'Artisan Bakery — Brand Showcase Website',
    client: 'Artisan Bakery',
    year: '2024',
    category: 'Visual Storytelling & Web',
    shortDesc:
      'Visual storytelling, pastry showcases, interactive landing page elements, and responsive layouts.',
    engineerSummary:
      'Clean, lightweight React + TypeScript brand site with modular showcase sections and responsive CSS grid/flex layouts.',
    uiuxSummary:
      'Warm visual storytelling, editorial pastry showcases, and interactive landing page elements.',
    problem:
      'An artisanal bakery needed a digital presence that translates the warmth and craft of its pastries into an inviting, responsive web experience.',
    role: 'Frontend & UI Developer — crafted the landing page narrative, pastry showcase grid, and responsive layouts.',
    architectureHighlights: [
      'Interactive landing page elements highlighting signature pastries',
      'Responsive CSS architecture across mobile, tablet, and desktop',
      'Clean component separation for menu and story sections',
    ],
    stack: ['React.js', 'TypeScript', 'CSS'],
    accentBg: 'bg-stone-100',
    accentText: 'text-stone-800',
    images: [
      '/images/bakery/Screenshot 2026-12-22 102317.png',
      '/images/bakery/Screenshot 2026-12-22 102359.png',
      '/images/bakery/Screenshot 2026-12-22 102446.png',
      '/images/bakery/Screenshot 2026-12-22 102518.png',
    ],
  },
];
