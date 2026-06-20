import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Days offset from today, for readable follow-up dates.
function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

const applications = [
  {
    companyName: 'Acme Corp',
    jobTitle: 'Full Stack Developer',
    jobUrl: 'https://acme.example/jobs/42',
    location: 'Remote — EU',
    workType: 'REMOTE',
    employmentType: 'FULL_TIME',
    salaryMin: 60000,
    salaryMax: 80000,
    currency: 'EUR',
    status: 'TECHNICAL_INTERVIEW',
    appliedDate: daysFromNow(-14),
    followUpDate: daysFromNow(0), // due today
    contactName: 'Jane Recruiter',
    contactEmail: 'jane@acme.example',
    notes: 'Three interview stages mentioned: tech discussion, experience, onsite.',
  },
  {
    companyName: 'Globex',
    jobTitle: 'Backend Engineer',
    location: 'Berlin',
    workType: 'HYBRID',
    employmentType: 'FULL_TIME',
    salaryMin: 65000,
    salaryMax: 85000,
    currency: 'EUR',
    status: 'APPLIED',
    appliedDate: daysFromNow(-7),
    followUpDate: daysFromNow(-2), // overdue
    contactName: 'Tom HR',
    contactEmail: 'tom@globex.example',
    notes: 'Follow up about technical interview result.',
  },
  {
    companyName: 'Initech',
    jobTitle: 'Frontend Developer',
    location: 'Remote — Worldwide',
    workType: 'REMOTE',
    employmentType: 'CONTRACT',
    salaryMin: 50,
    salaryMax: 70,
    currency: 'USD',
    status: 'RECRUITER_CALL',
    appliedDate: daysFromNow(-10),
    followUpDate: daysFromNow(3), // upcoming
    contactName: 'Bill Lumbergh',
    notes: 'Day rate role. Recruiter call went well.',
  },
  {
    companyName: 'Umbrella Co',
    jobTitle: 'DevOps Engineer',
    location: 'London',
    workType: 'ONSITE',
    employmentType: 'FULL_TIME',
    salaryMin: 70000,
    salaryMax: 90000,
    currency: 'GBP',
    status: 'FINAL_INTERVIEW',
    appliedDate: daysFromNow(-21),
    followUpDate: daysFromNow(5),
    contactName: 'Alice Stone',
    contactEmail: 'alice@umbrella.example',
    notes: 'Final interview scheduled next Monday.',
  },
  {
    companyName: 'Hooli',
    jobTitle: 'Software Engineer',
    location: 'Remote — US',
    workType: 'REMOTE',
    employmentType: 'FULL_TIME',
    salaryMin: 120000,
    salaryMax: 150000,
    currency: 'USD',
    status: 'OFFER',
    appliedDate: daysFromNow(-30),
    contactName: 'Gavin Belson',
    contactEmail: 'gavin@hooli.example',
    notes: 'Offer received. Negotiating start date.',
  },
  {
    companyName: 'Stark Industries',
    jobTitle: 'Senior React Developer',
    location: 'New York',
    workType: 'HYBRID',
    employmentType: 'FULL_TIME',
    status: 'REJECTED',
    appliedDate: daysFromNow(-25),
    notes: 'Rejected after take-home test.',
  },
  {
    companyName: 'Wayne Enterprises',
    jobTitle: 'Platform Engineer',
    location: 'Remote — EU',
    workType: 'REMOTE',
    employmentType: 'FULL_TIME',
    status: 'SAVED',
    notes: 'Interesting role, not applied yet.',
  },
  {
    companyName: 'Cyberdyne',
    jobTitle: 'ML Engineer',
    location: 'San Francisco',
    workType: 'ONSITE',
    employmentType: 'FULL_TIME',
    salaryMin: 140000,
    salaryMax: 180000,
    currency: 'USD',
    status: 'RECRUITER_CONTACTED',
    appliedDate: daysFromNow(-3),
    followUpDate: daysFromNow(2),
    contactName: 'Miles Dyson',
    contactEmail: 'miles@cyberdyne.example',
    notes: 'Recruiter reached out on LinkedIn.',
  },
  {
    companyName: 'Pied Piper',
    jobTitle: 'Full Stack Developer',
    location: 'Remote — Worldwide',
    workType: 'REMOTE',
    employmentType: 'FREELANCE',
    status: 'GHOSTED',
    appliedDate: daysFromNow(-40),
    notes: 'No response after second interview.',
  },
  {
    companyName: 'Soylent Corp',
    jobTitle: 'Junior Developer',
    location: 'Remote — EU',
    workType: 'REMOTE',
    employmentType: 'INTERNSHIP',
    salaryMin: 30000,
    salaryMax: 35000,
    currency: 'EUR',
    status: 'WITHDRAWN',
    appliedDate: daysFromNow(-18),
    notes: 'Withdrew — accepted another process.',
  },
];

async function main() {
  await prisma.jobApplication.deleteMany();
  for (const data of applications) {
    await prisma.jobApplication.create({ data });
  }
  console.log(`Seeded ${applications.length} applications.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
