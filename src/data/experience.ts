export interface ExperienceItem {
  period: string;
  company: string;
  role: string;
  highlights: readonly string[];
}

export const EXPERIENCE: ExperienceItem = {
  period: 'April 2026 – Present',
  company: 'NavaNala Technologies',
  role: 'Software Engineer',
  highlights: [
    'Develop responsive, dynamic frontend interfaces for enterprise ERP applications using React.js and TypeScript.',
    'Build reusable components and maintain a modular frontend architecture.',
    'Implement role-based access control and permission-based UI rendering.',
    'Integrate REST APIs to display and manage dynamic application data.',
    'Develop interfaces for User Management, Masters, R&D, Inventory and other ERP modules.',
    'Work alongside backend API development, using Swagger for API documentation and integration.',
  ],
};
