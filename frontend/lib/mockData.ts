// Mock resume data for UI testing (模拟简历数据)
// Replace with real user data in production

export interface BulletPoint {
  id: string;
  text: string;
  aiSuggestion?: string;
  accepted?: boolean;
}

export interface Experience {
  id: string;
  company: string;
  title: string;
  location: string;
  period: string;
  bullets: BulletPoint[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  major: string;
  period: string;
  gpa?: string;
  awards?: string[];
}

export interface ResumeData {
  name: string;
  email: string;
  phone: string;
  linkedin?: string;
  location: string;
  summary?: string;
  education: Education[];
  experiences: Experience[];
  skills: {
    category: string;
    items: string[];
  }[];
}

export const mockResumeData: ResumeData = {
  name: "Li Xinqian",
  email: "xinqian.li@email.com",
  phone: "+86 138-0000-0000",
  linkedin: "linkedin.com/in/xinqianli",
  location: "Shanghai, China",
  education: [
    {
      id: "edu-1",
      school: "Fudan University",
      degree: "Bachelor of Economics",
      major: "Finance",
      period: "Sep 2018 – Jun 2022",
      gpa: "3.8 / 4.0",
      awards: ["National Scholarship (Top 1%)", "Outstanding Graduate"],
    },
  ],
  experiences: [
    {
      id: "exp-1",
      company: "McKinsey & Company",
      title: "Business Analyst",
      location: "Shanghai",
      period: "Jul 2022 – Present",
      bullets: [
        {
          id: "b-1-1",
          text: "Led a cross-functional team of 6 to deliver a market-entry strategy for a Fortune 500 consumer goods client, resulting in projected $120M revenue uplift in Year 1.",
          aiSuggestion:
            "Spearheaded a 6-person cross-functional team to design and deliver a go-to-market strategy for a Fortune 500 FMCG client; analysis identified 3 high-priority segments projected to drive $120M incremental revenue in Year 1.",
        },
        {
          id: "b-1-2",
          text: "Built financial models and scenario analyses to support strategic decisions for a $2B retail transformation project.",
          aiSuggestion:
            "Developed 5-year DCF and sensitivity models underpinning a $2B retail-transformation business case; stress-tested 12 scenarios and presented findings to C-suite, accelerating board approval by 3 weeks.",
        },
        {
          id: "b-1-3",
          text: "Conducted 40+ expert interviews and synthesized insights to identify operational efficiency opportunities, delivering 18% cost reduction recommendations.",
        },
      ],
    },
    {
      id: "exp-2",
      company: "Goldman Sachs",
      title: "Summer Analyst, Investment Banking",
      location: "Hong Kong",
      period: "Jun 2021 – Aug 2021",
      bullets: [
        {
          id: "b-2-1",
          text: "Supported a $450M healthcare sector M&A transaction by preparing pitchbooks, comps analysis, and management presentations.",
          aiSuggestion:
            "Contributed to live-deal execution of a $450M healthcare M&A transaction; built trading comps and precedent transaction analyses and prepared management presentation materials reviewed by Managing Director.",
        },
        {
          id: "b-2-2",
          text: "Screened 120+ potential acquisition targets using financial metrics and strategic fit criteria for a technology buy-side mandate.",
        },
      ],
    },
    {
      id: "exp-3",
      company: "Bain & Company",
      title: "Associate Consultant Intern",
      location: "Beijing",
      period: "Dec 2020 – Feb 2021",
      bullets: [
        {
          id: "b-3-1",
          text: "Analyzed pricing strategy for a leading Chinese e-commerce platform, delivering recommendations that increased average order value by 9%.",
        },
        {
          id: "b-3-2",
          text: "Interviewed 25 industry experts and synthesized competitive landscape report used in final client delivery.",
        },
      ],
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["Mandarin (Native)", "English (Fluent, IELTS 8.5)", "Cantonese (Conversational)"],
    },
    {
      category: "Tools & Software",
      items: ["Excel (Advanced)", "PowerPoint", "Python (Pandas, NumPy)", "SQL", "Tableau"],
    },
    {
      category: "Certifications",
      items: ["CFA Level II Candidate", "Bloomberg Market Concepts"],
    },
  ],
};

export const mockJD = `
Position: Associate Consultant
Company: Boston Consulting Group (BCG)

We are looking for high-performing candidates with:
- Strong analytical and problem-solving skills
- Experience in management consulting or equivalent
- Excellent communication and stakeholder management
- Proficiency in quantitative modeling and data analysis
- Leadership experience in team settings
- Business-level English and Mandarin required

Responsibilities:
- Drive insight generation through data analysis and market research
- Develop strategic recommendations for Fortune 500 clients
- Build financial models and business cases
- Present findings to senior client leadership
`;

export const TEMPLATES = [
  {
    id: "consulting",
    name: "Consulting",
    description: "McKinsey / BCG style",
    preview: "Clean single-column, strong hierarchy",
  },
  {
    id: "tech",
    name: "Tech",
    description: "FAANG / Startup style",
    preview: "Skills-forward, concise bullets",
  },
  {
    id: "minimalist",
    name: "Minimalist",
    description: "Scandinavian minimal",
    preview: "Maximum whitespace, elegant typography",
  },
];
