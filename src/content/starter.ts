/**
 * Starter content. It serves two purposes:
 *  1. the site renders it when no database is configured;
 *  2. `npm run seed:generate` turns it into supabase/seed.sql.
 * Once a database is connected, edit content in the dashboard, not here.
 *
 * Only facts supplied by Dickson belong in this file. Leave a field empty when
 * something is unknown: the site hides empty fields.
 */
import type { Project, Service, SiteData } from '../lib/types';

export const starterSite: SiteData = {
  profile: {
    full_name: 'Dickson Emmanuel',
    headline: 'Software developer and cybersecurity researcher',
    biography:
      "I'm a technology professional based in Tanzania, working where software engineering, cybersecurity and infrastructure meet.\n\nI build practical digital solutions, research security challenges and experiment with emerging technologies. The work I enjoy most starts with a real problem and ends with something people can use.",
    profile_image: null,
    location: 'Tanzania',
    email: null,
    whatsapp_number: null,
    availability_status: 'Open to meaningful projects and collaborations',
    social_links: {},
  },
  settings: {
    hero: {
      eyebrow: "Hello, I'm Dickson Emmanuel",
      heading: ['Building technology.', 'Exploring security.', 'Creating impact.'],
      description:
        "I'm a technology professional passionate about software development, cybersecurity, and building digital solutions that solve real-world problems.",
    },
    about: {
      statement:
        'I like knowing how things work, how they fail, and how to build them so they hold up.',
      journey: [
        {
          period: '',
          title: 'Building digital platforms',
          body: 'Designing and developing web platforms and product concepts, from healthcare information and online services to food delivery.',
        },
        {
          period: '',
          title: 'Practising and sharing cybersecurity',
          body: 'Working on security tooling and research, and on initiatives that help students and communities learn cybersecurity through hands-on challenges.',
        },
        {
          period: '',
          title: 'Exploring local AI',
          body: 'Setting up private infrastructure for running AI models locally, and looking at where automation and integrations can be useful.',
        },
      ],
      philosophy: [
        {
          title: 'Learn by taking things apart',
          body: 'Reading about a system is a start. I understand it once I have run it, broken it and put it back together.',
        },
        {
          title: 'Engineer for the person after me',
          body: 'Clear structure, plain names and honest documentation matter as much as working code, because someone has to maintain it.',
        },
        {
          title: 'Research with permission and care',
          body: 'Security work needs clear authorization, careful notes and findings that help the owner fix the problem.',
        },
        {
          title: 'Solve the problem that is there',
          body: 'I start with what people need to get done, then choose the simplest technology that does it well.',
        },
      ],
      skills: [
        {
          title: 'Development',
          items: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'HTML', 'CSS', 'Tailwind CSS', 'Python'],
        },
        {
          title: 'Cybersecurity',
          items: [
            'Web application security',
            'Penetration testing',
            'Security research',
            'Vulnerability assessment',
            'CTF challenges',
            'Network security',
          ],
        },
        {
          title: 'Infrastructure',
          items: ['Linux', 'Docker', 'VPS administration', 'Git', 'GitHub', 'Deployment and server management'],
        },
        {
          title: 'Emerging technologies',
          items: ['Artificial intelligence', 'Local AI systems', 'Automation', 'API integrations'],
        },
      ],
    },
    seo: {
      title: 'Dickson Emmanuel',
      description:
        'Dickson Emmanuel is a technology professional in Tanzania working in software development, cybersecurity research, infrastructure and digital solutions.',
    },
    footer: {
      tagline: 'Building technology. Exploring security. Creating impact.',
      note: '',
    },
  },
};

const project = (
  order: number,
  p: Pick<Project, 'title' | 'slug' | 'category' | 'short_description' | 'full_description'> & Partial<Project>,
): Project => ({
  id: p.slug,
  problem: '',
  solution: '',
  implementation: '',
  challenges: '',
  status: null,
  technologies: [],
  thumbnail_url: null,
  thumbnail_alt: '',
  gallery: [],
  updates: [],
  github_url: null,
  live_url: null,
  documentation_url: null,
  featured: true,
  published: true,
  published_at: null,
  display_order: order,
  ...p,
});

export const starterProjects: Project[] = [
  project(1, {
    title: 'Charles Kulwa Memorial Hospital',
    slug: 'charles-kulwa-memorial-hospital',
    category: 'web-applications',
    short_description: 'A hospital website and digital platform for healthcare information and online services.',
    full_description:
      'A hospital website and digital platform project involving healthcare information, online services, CMS functionality, and digital patient engagement.',
  }),
  project(2, {
    title: 'College Cyber Arena',
    slug: 'college-cyber-arena',
    category: 'cybersecurity',
    short_description: 'A CTF platform where college students practise cybersecurity through structured challenges.',
    full_description:
      'A cybersecurity capture-the-flag (CTF) platform designed for college students to practise cybersecurity through structured challenges.',
  }),
  project(3, {
    title: 'EC AI',
    slug: 'ec-ai',
    category: 'ai-automation',
    short_description: 'Private infrastructure for running AI models locally.',
    full_description: 'A private local AI infrastructure project focused on running AI models locally.',
  }),
  project(4, {
    title: 'SAHANI',
    slug: 'sahani',
    category: 'software-development',
    short_description: 'A food delivery concept that connects customers, kitchens, riders and administrators.',
    full_description:
      'A food delivery platform concept with customer, kitchen, rider, and administration experiences.',
  }),
  project(5, {
    title: 'Pentest-Swarm',
    slug: 'pentest-swarm',
    category: 'research',
    short_description: 'A cybersecurity tooling and research project.',
    full_description: 'A cybersecurity tooling and research project.',
    featured: false,
  }),
  project(6, {
    title: 'ATC Cyber Alliance',
    slug: 'atc-cyber-alliance',
    category: 'cybersecurity',
    short_description: 'A cybersecurity learning and community initiative.',
    full_description: 'A cybersecurity learning and community initiative.',
    featured: false,
  }),
];

const service = (
  order: number,
  name: string,
  slug: string,
  description: string,
  deliverables: string[],
  client_type: string,
  requires_authorization = false,
): Service => ({
  id: slug,
  name,
  slug,
  description,
  deliverables,
  client_type,
  starting_price: null,
  currency: 'USD',
  requires_authorization,
  active: true,
  display_order: order,
});

export const starterServices: Service[] = [
  service(1, 'Website Development', 'website-development',
    'A fast, accessible website that explains what you do and is easy to keep up to date.',
    ['Responsive design and build', 'Search and social metadata', 'Launch and handover notes'],
    'Businesses, organizations and individuals who need a professional web presence'),
  service(2, 'Web Application Development', 'web-application-development',
    'Browser-based products with accounts, data and workflows, built around how your users work.',
    ['Interface and application build', 'Database and access rules', 'Deployment and documentation'],
    'Teams replacing manual processes or launching an online product'),
  service(3, 'Software Development', 'software-development',
    'Custom software and internal tools for a specific problem that off-the-shelf products do not solve.',
    ['Requirements and technical plan', 'Working software in stages', 'Source code and documentation'],
    'Organizations with a defined operational need'),
  service(4, 'Cybersecurity Consulting', 'cybersecurity-consulting',
    'Practical advice on reducing risk across your applications, accounts and infrastructure.',
    ['Review of your current setup', 'Prioritized recommendations', 'Follow-up session'],
    'Small and growing organizations without a dedicated security team', true),
  service(5, 'Web Application Security Assessment', 'web-application-security-assessment',
    'An authorized assessment of a web application, with findings explained clearly enough to fix.',
    ['Agreed written scope', 'Findings report with severity and evidence', 'Remediation guidance'],
    'Owners of web applications who want issues found and fixed', true),
  service(6, 'Technical Infrastructure Setup', 'technical-infrastructure-setup',
    'Servers, domains, deployments and environments set up properly from the start.',
    ['Infrastructure plan', 'Configured environments', 'Access and operations notes'],
    'Teams launching or moving a digital service'),
  service(7, 'Linux and VPS Administration', 'linux-vps-administration',
    'Setup, hardening and maintenance of Linux servers and the services that run on them.',
    ['Server configuration', 'Updates, backups and basic hardening', 'Maintenance notes'],
    'Anyone running services on their own servers'),
  service(8, 'API Integration and Automation', 'api-integration-automation',
    'Connecting the tools you already use, so information moves without copying and pasting.',
    ['Integration design', 'Tested connections or automations', 'Error handling and documentation'],
    'Teams with repetitive work spread across several systems'),
  service(9, 'AI Implementation and Integration', 'ai-implementation-integration',
    'Useful AI features in your product or workflow, including models that run on your own hardware.',
    ['Use-case and feasibility review', 'Working integration', 'Usage and data-handling notes'],
    'Organizations exploring AI for a concrete task'),
  service(10, 'Technical Consultation', 'technical-consultation',
    'A focused conversation about an idea, a decision or a technical problem you are stuck on.',
    ['Consultation session', 'Written summary', 'Suggested next steps'],
    'Founders, students and teams who need a clear technical opinion'),
];
