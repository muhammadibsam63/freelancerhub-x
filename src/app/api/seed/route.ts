import { connectDB } from "@/lib/db";
import { User, Assessment, Question, FreelancerProfile, PortfolioItem, Project } from "@/lib/models";
import { hashPassword } from "@/lib/auth";

export async function GET(req: Request) {
  // Seeding is destructive and creates an admin account, so it is only allowed
  // with a private secret. Without SEED_SECRET configured the route stays closed.
  const secret = process.env.SEED_SECRET;
  const key = new URL(req.url).searchParams.get("key") || req.headers.get("x-seed-secret");
  if (!secret || key !== secret) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  try {
    await connectDB();
  } catch {
    return Response.json({ error: "Database not configured" }, { status: 503 });
  }
  // Admin bootstrap
  const adminEmail = process.env.ADMIN_EMAIL || "admin@freelancerhub.com";
  const adminPass = process.env.ADMIN_PASSWORD || "Admin123!";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({ name: "Super Admin", email: adminEmail, passwordHash: await hashPassword(adminPass), role: "superadmin", status: "active", emailVerified: true });
  }

  // Demo freelancer
  let fl = await User.findOne({ email: "freelancer@demo.com" });
  if (!fl) {
    fl = await User.create({ name: "Demo Freelancer", email: "freelancer@demo.com", passwordHash: await hashPassword("Demo123!"), role: "freelancer", status: "active", emailVerified: true });
    await FreelancerProfile.create({ userId: fl._id, headline: "Full-Stack Developer", skills: ["React","Node.js","TypeScript"], hourlyRate: 45, availability: "available", talentScore: 85, profileCompletion: 80, verified: true });
  }
  let cl = await User.findOne({ email: "client@demo.com" });
  if (!cl) {
    cl = await User.create({ name: "Demo Client", email: "client@demo.com", passwordHash: await hashPassword("Demo123!"), role: "client", status: "active", emailVerified: true });
  }

  // Assessments
  const count = await Assessment.countDocuments();
  if (count === 0) {
    const a1 = await Assessment.create({ title: "JavaScript Fundamentals", category: "JavaScript", difficulty: "easy", mode: "mcq", timeLimit: 20, published: true, createdBy: admin._id });
    const qs = [
      { prompt: "What is a closure?", options: ["A function with access to outer scope", "A loop", "A class", "A promise"], correctIndex: 0, points: 1 },
      { prompt: "Which keyword declares a block-scoped variable?", options: ["var", "let", "function", "global"], correctIndex: 1, points: 1 },
      { prompt: "What does === do?", options: ["Assigns", "Compares value and type", "Compares value only", "None"], correctIndex: 1, points: 1 },
    ];
    for (const q of qs) await Question.create({ assessmentId: a1._id, type: "mcq", ...q });
    const a2 = await Assessment.create({ title: "React Essentials", category: "React", difficulty: "medium", mode: "mcq", timeLimit: 25, published: true, createdBy: admin._id });
    const qs2 = [
      { prompt: "What is JSX?", options: ["JavaScript XML", "JSON", "Java", "None"], correctIndex: 0, points: 1 },
      { prompt: "Which hook manages state?", options: ["useEffect", "useState", "useMemo", "useRef"], correctIndex: 1, points: 1 },
    ];
    for (const q of qs2) await Question.create({ assessmentId: a2._id, type: "mcq", ...q });
  }

  // Demo cohort — real database records for local exploration. All accounts use
  // the password Demo123! and are clearly named as demo data.
  const client = await User.findOne({ email: "client@demo.com" });
  const demoFreelancers = [
    { email: "ayesha@demo.com", name: "Muhammad Ibsam", headline: "Full-Stack Web Developer · Blockchain & Web3 Developer", skills: ["HTML5", "CSS3", "JavaScript", "React", "Node.js", "Firebase", "Git", "GitHub", "REST APIs", "Solidity", "Web3 Fundamentals"], rate: 65, location: "Karachi, Pakistan", verified: true, score: 92 },
    { email: "daniel@demo.com", name: "Daniel Okafor", headline: "Full-Stack Engineer · React & Node", skills: ["React", "Node.js", "TypeScript", "MongoDB"], rate: 72, location: "Lagos, NG", verified: false, score: 84 },
    { email: "mei@demo.com", name: "Mei Lin", headline: "Mobile Engineer · iOS & Android", skills: ["React Native", "Swift", "Kotlin", "Expo"], rate: 80, location: "Singapore", verified: true, score: 88 },
    { email: "sara@demo.com", name: "Sara Ahmed", headline: "Blockchain Developer · Solidity", skills: ["Solidity", "Hardhat", "TypeScript", "Web3"], rate: 90, location: "Dubai, AE", verified: false, score: 76 },
    { email: "marco@demo.com", name: "Marco Rossi", headline: "Brand & Motion Designer", skills: ["Branding", "After Effects", "Illustration", "Figma"], rate: 55, location: "Milan, IT", verified: false, score: 81 },
  ];

  for (const f of demoFreelancers) {
    let user = await User.findOne({ email: f.email });
    if (!user) {
      user = await User.create({ name: f.name, email: f.email, passwordHash: await hashPassword("Demo123!"), role: "freelancer", status: "active", emailVerified: true });
    }
    const exists = await FreelancerProfile.findOne({ userId: user._id });
    if (!exists) {
      await FreelancerProfile.create({
        userId: user._id,
        headline: f.headline,
        about: `Demo profile for ${f.name}. ${f.headline}, working remotely with product teams on evidence-backed delivery.`,
        skills: f.skills,
        hourlyRate: f.rate,
        availability: "available",
        location: f.location,
        talentScore: f.score,
        profileCompletion: 70,
        verified: f.verified,
      });
    }
  }

  if (client && (await Project.countDocuments({ status: "approved" })) === 0) {
    const demoProjects = [
      { title: "Design system for a B2B analytics platform", description: "We are rebuilding our analytics product and need a comprehensive design system: tokens, component library in Figma, and documentation. You will work directly with our front-end team to hand off production-ready components.", category: "UI/UX Design", skills: ["Figma", "Design Systems", "UI/UX"], min: 3500, max: 6000, duration: "4 weeks", level: "expert" },
      { title: "Realtime dashboard with Next.js and WebSockets", description: "Build a live operations dashboard with authenticated routes, streaming updates and exportable reports. Existing REST endpoints are documented; MongoDB is already provisioned.", category: "Web Development", skills: ["Next.js", "TypeScript", "Node.js"], min: 5000, max: 9000, duration: "6 weeks", level: "expert" },
      { title: "React Native app for a fitness subscription", description: "Cross-platform app with onboarding, subscription paywall, workout tracking and offline support. Designs are complete in Figma; API contract is ready.", category: "Mobile Development", skills: ["React Native", "TypeScript", "Expo"], min: 6000, max: 12000, duration: "8 weeks", level: "intermediate" },
      { title: "Smart contract audit and gas optimisation", description: "Review an ERC-20 staking contract, document findings and propose gas optimisations with tests. Hardhat test suite exists and must keep passing.", category: "Blockchain & Web3", skills: ["Solidity", "Hardhat", "Security"], min: 2500, max: 4500, duration: "2 weeks", level: "expert" },
      { title: "Brand identity refresh for a fintech startup", description: "Refresh our visual identity: logo refinement, type system, colour palette and a concise brand guideline. Looking for a designer with a strong editorial sensibility.", category: "UI/UX Design", skills: ["Branding", "Illustration", "Figma"], min: 1800, max: 3200, duration: "3 weeks", level: "intermediate" },
      { title: "Technical content series for a developer tool", description: "Write six in-depth tutorials covering setup, advanced configuration and real-world integrations. We provide product access and a technical reviewer.", category: "Writing", skills: ["Technical Writing", "Developer Tooling"], min: 1200, max: 2400, duration: "5 weeks", level: "entry" },
    ];
    for (const p of demoProjects) {
      await Project.create({
        clientId: client._id, title: p.title, description: p.description, category: p.category,
        skills: p.skills, budgetMin: p.min, budgetMax: p.max, duration: p.duration,
        experienceLevel: p.level, status: "approved", proposalsCount: 0,
      });
    }
  }

  const firstFreelancer = await User.findOne({ email: "ayesha@demo.com" });
  if (firstFreelancer && (await PortfolioItem.countDocuments({ userId: firstFreelancer._id })) === 0) {
    await PortfolioItem.create([
      { userId: firstFreelancer._id, title: "Northwind Analytics — design system", description: "Token architecture, 60+ components, accessibility notes and a handoff guide used by four product squads.", type: "link", url: "https://example.com/case-study", technologies: ["Figma", "Design Tokens"], verificationStatus: "human_reviewed" },
      { userId: firstFreelancer._id, title: "Mobile banking onboarding", description: "Reduced drop-off in a five-step onboarding flow through progressive disclosure and clearer error states.", type: "link", url: "https://example.com/onboarding", technologies: ["Figma", "Prototyping"], verificationStatus: "evidence_checked" },
    ]);
  }

  return Response.json({ ok: true, adminEmail, demoAccounts: demoFreelancers.length + 2 });
}