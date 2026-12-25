export interface ProjectItem {
  index: string;
  title: string;
  tagline: string;
  description: string;
  techStack: readonly string[];
  screenshots: readonly string[];
  placeholderGradient?: string;
}

const enc = (path: string) => encodeURI(path);

export const PROJECTS: readonly ProjectItem[] = [
  {
    index: '01',
    title: 'Enterprise ERP Application',
    tagline: 'NavaNala Technologies',
    description:
      'Enterprise ERP interfaces with dynamic dashboards, user management and module navigation. Reusable components, API integration and permission-controlled UI elements support business workflows.',
    techStack: ['React.js', 'TypeScript', 'REST APIs', 'ASP.NET Core Web API'],
    screenshots: [
      enc('/images/erp/Screenshot 2026-12-21 175501.png'),
      enc('/images/erp/Screenshot 2026-12-21 175538.png'),
      enc('/images/erp/Screenshot 2026-12-21 175639.png'),
      enc('/images/erp/Screenshot 2026-12-21 175733.png'),
      enc('/images/erp/Screenshot 2026-12-21 175835.png'),
      enc('/images/erp/Screenshot 2026-12-22 101356.png'),
    ],
  },
  {
    index: '02',
    title: 'Aurevya – Jewellery E-commerce',
    tagline: 'Premium jewellery storefront',
    description:
      'Premium jewellery e-commerce frontend with customer registration, login, product presentation and order-tracking interfaces. Includes a UPI payment flow as UI only, with responsive layouts and reusable components.',
    techStack: ['React.js', 'TypeScript', 'Vite', 'CSS'],
    screenshots: [
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094135.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094224.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094256.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094413.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094438.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094538.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094612.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094626.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094652.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094829.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 094847.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 095125.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 095154.png'),
      enc('/images/jweles-ecomemrce/Screenshot 2026-12-22 095213.png'),
    ],
  },
  {
    index: '03',
    title: 'Aavera – Fashion & Footwear',
    tagline: 'Modern fashion storefront',
    description:
      'Modern fashion storefront with interactive navigation, product collections, wishlist, shopping bag and campaign sections. Animations, transitions and responsive layouts enhance user engagement.',
    techStack: ['React.js', 'TypeScript', 'Vite', 'Tailwind CSS', 'GSAP'],
    screenshots: [],
    placeholderGradient:
      'bg-gradient-to-br from-indigo-100 via-zinc-100 to-rose-100',
  },
  {
    index: '04',
    title: 'Artisan Bakery – Brand Showcase',
    tagline: 'Visual storytelling website',
    description:
      'Visually engaging bakery website with pastry showcases, product-focused sections and interactive landing page elements. Focused on modern layouts, animations and responsive user experiences.',
    techStack: ['React.js', 'TypeScript', 'CSS', 'Responsive Web Design'],
    screenshots: [
      enc('/images/bakery/Screenshot 2026-12-22 102317.png'),
      enc('/images/bakery/Screenshot 2026-12-22 102359.png'),
      enc('/images/bakery/Screenshot 2026-12-22 102446.png'),
      enc('/images/bakery/Screenshot 2026-12-22 102518.png'),
      enc('/images/bakery/Screenshot 2026-12-22 102609.png'),
      enc('/images/bakery/Screenshot 2026-12-22 102656.png'),
    ],
  },
] as const;
