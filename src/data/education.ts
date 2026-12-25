export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  grade: string;
}

export const EDUCATION: readonly EducationItem[] = [
  {
    period: '2022 – 2026',
    degree: 'Bachelor of Technology, Computer Science and Business Systems',
    institution: 'Bannari Amman Institute of Technology, Erode',
    grade: 'CGPA: 7.49',
  },
  {
    period: '2021 – 2022',
    degree: 'Higher Secondary Certificate (HSC)',
    institution: 'Lions Matriculation Higher Secondary School',
    grade: 'Percentage: 75.6%',
  },
  {
    period: '2019 – 2020',
    degree: 'Secondary School Leaving Certificate (SSLC)',
    institution: 'Lions Matriculation Higher Secondary School',
    grade: 'Percentage: 84%',
  },
] as const;

export const ACHIEVEMENT = {
  title: 'Student Trainer – Figma.',
  description:
    'Conducted Figma training sessions and guided fellow students in UI/UX design. Introduced peers to interface design, prototyping and design workflows.',
} as const;
