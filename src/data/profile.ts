export interface NavLink {
  label: string;
  href: string;
}

export interface ContactLink {
  label: string;
  href: string;
  external?: boolean;
}

export const NAV_LINKS: readonly NavLink[] = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
] as const;

export const PROFILE = {
  firstName: 'Nitharshana',
  lastName: 'Devi',
  fullName: 'Nitharshana Devi S',
  watermark: 'NITHARSHANA',
  badge: 'Frontend Developer · React.js · TypeScript',
  greeting: 'Hi, I am',
  heroSummary:
    'Experienced in building React and TypeScript interfaces, reusable UI components, responsive layouts, and REST API integration.',
  aboutStatement:
    'Frontend Developer with hands-on experience building responsive, interactive and user-friendly web applications using React.js, TypeScript, JavaScript and modern frontend tools. Experienced in developing enterprise ERP interfaces, reusable UI components, dynamic dashboards and e-commerce websites. Familiar with REST API integration, backend development concepts and database management, with a focus on scalable frontend solutions, clean code and seamless user experiences.',
  bannerImage: '/images/self/banner.png',
  portraitImage: '/images/self/person-color.png',
  email: 'snitharshana79@gmail.com',
  phone: '+91 7449155793',
  phoneHref: 'tel:+917449155793',
  linkedin: 'https://linkedin.com/in/snitharshanadevi',
  github: 'https://github.com/snitharshanadevi',
  contactLinks: [
    { label: '+91 7449155793', href: 'tel:+917449155793', external: false },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/snitharshanadevi', external: true },
    { label: 'GitHub', href: 'https://github.com/snitharshanadevi', external: true },
  ] satisfies readonly ContactLink[],
} as const;
