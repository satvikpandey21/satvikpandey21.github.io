export const contacts = {
  email: 'pandeysatvik337@gmail.com',
  phone: '+917348600994',
  gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=pandeysatvik337@gmail.com&su=Internship%20Opportunity',
  github: 'https://github.com/satvikpandey21',
  linkedin: 'https://www.linkedin.com/in/satvik-pandey-27952a436/',
};

export const systemDescriptions = {
  api: 'The entry point. Validated requests become structured, observable events.',
  security: 'The guardrail. Redis-backed policies enforce rate limits and brute-force protection.',
  queue: 'The handoff. RabbitMQ separates request handling from asynchronous event processing.',
  database: 'The record. PostgreSQL persists events so investigations have a durable source of truth.',
  ai: 'The advisory layer. AI assists analysis; deterministic rules keep enforcement explainable.',
};

export const architecture = [
  { name: 'API Request', detail: 'Controlled traffic', icon: 'globe', description: 'A request enters an owned, controlled API. This is an explanatory animation, not live traffic.' },
  { name: 'ASGI Middleware', detail: 'Capture + enforce', icon: 'shield', description: 'Reusable ASGI middleware validates and records bounded request metadata, then checks synchronous protection policies.' },
  { name: 'Redis Protection', detail: 'Atomic policies', icon: 'lock', description: 'Redis enforces distributed sliding-window rate limits, repeated-login protection and temporary blocks. Events are then published asynchronously by the middleware.' },
  { name: 'RabbitMQ', detail: 'Async transport', icon: 'layers', description: 'A bounded publisher sends sanitized events to RabbitMQ. This handoff keeps event storage and analysis out of the synchronous request path.' },
  { name: 'Event Worker', detail: 'Validate + analyze', icon: 'cpu', description: 'The worker validates events, handles redelivery and bounded retries, and computes explainable risk assessments. Experimental ML supplies advisory evidence only.' },
  { name: 'PostgreSQL', detail: 'Durable events', icon: 'database', description: 'Idempotent PostgreSQL writes persist events and assessments. Committed data remains authoritative even when real-time delivery is interrupted.' },
  { name: 'Admin API', detail: 'Authenticated', icon: 'code', description: 'FastAPI exposes role-protected REST data and ticket-authenticated WebSockets. Live hints follow persistence; reconnecting clients reconcile through REST.' },
  { name: 'Dashboard', detail: 'React + TypeScript', icon: 'layout', description: 'The security dashboard lets authorized operators investigate events, review explanations and manage policies within ADMIN / ANALYST role boundaries.' },
];

export const caseStudies = {
  sentinel: [
    ['The problem', 'Request abuse and repeated failed logins need timely enforcement. Operators also need a durable, explainable record without making every request wait for storage and analysis.'],
    ['What I built', 'Reusable FastAPI/ASGI protection, Redis rate limiting and brute-force controls, a RabbitMQ worker pipeline, PostgreSQL persistence, and a React/TypeScript dashboard with RBAC and authenticated WebSockets.'],
    ['Architecture & decisions', 'Synchronous Redis policies enforce protections; asynchronous workers persist events with idempotency and bounded retries. Deterministic risk scores explain decisions. Experimental scikit-learn Isolation Forest is advisory only and never independently blocks traffic.'],
    ['Implementation challenges', 'Queue redelivery, dependency outages, session revocation and WebSocket reconnects require explicit behavior. Persistence is authoritative; live messages are hints reconciled through the admin REST API.'],
    ['Validation & operations', 'The recorded project results appear above. Docker Compose and GitHub Actions support repeatable checks; Prometheus and Grafana expose operational behavior. Local HTTPS/WSS acceptance is documented in the project.'],
    ['Known boundaries', 'A student engineering system for controlled APIs, not an enterprise WAF. No permanent public demo is claimed. ML is experimental. Detailed phase reports and README totals reflect different snapshots; project tests were not rerun by this portfolio.'],
  ],
  medsage: [
    ['The problem & solution', 'Medication information can be scattered across documents and routines. MedSage organizes reviewed prescriptions, pharmacy bill comparisons, schedules, dose activity and stock in one prototype.'],
    ['My contributions', 'Developed prescription extraction and reviewable bill comparisons; integrated medication scheduling, dose tracking, low-stock alerts, caretaker access and a voice-enabled AI assistant.'],
    ['Technical architecture', 'React/Vite on Cloudflare Pages connects to FastAPI on Render for Gemini analysis, and to Supabase for authentication, PostgreSQL data, row-level security, private storage and notification records.'],
    ['Decisions & challenges', 'AI-extracted details remain reviewable. Authorization uses Supabase Auth and RLS; stored documents require private access. Browser reminders and voice support vary across devices, so their boundaries must stay visible.'],
    ['Evidence', 'The public repository documents the features, architecture and deployment. The live prototype is linked above. No clinical trials, accuracy benchmarks or automated-test totals are claimed here.'],
    ['Known limitations', 'AI may misread prescriptions and cannot validate safe doses or interactions. Human review is essential. Reminders require the app to be open and browser support; closed-browser delivery is not guaranteed. Use sample data in the demo.'],
  ],
  nova: [
    ['The problem & proposed solution', 'Procurement uncertainty makes informed selling decisions difficult. The team’s farmer-focused concept brings market and demand information into a React web interface.'],
    ['My contributions', 'Contributed research, problem analysis, code refinement, GitHub collaboration and presentation of the working demo. This is shared team work; I do not claim sole ownership of the application.'],
    ['Technical architecture', 'React components and a Vite build form the frontend, with Supabase as the data platform. The working concept is hosted on Vercel. The repository is available for implementation review.'],
    ['Decisions & challenges', 'The work focused on clarifying the farmer procurement problem, refining the existing implementation and communicating the solution as a team. No separate system-scale design or performance benchmark is documented.'],
    ['Validation & evidence', 'The résumé records 16th position out of 124 teams in the internal college Smart India Hackathon round, with selection for the next round. This is a team achievement, not a national ranking.'],
    ['Known limitations', 'A hackathon concept, not a proven procurement service. No farmer adoption figures, verified market-data accuracy, transaction outcomes or production-scale testing are claimed.'],
  ],
};

export const projectNames = { sentinel: 'Sentinel AI', medsage: 'MedSage AI', nova: 'Nova Farm' };
const item = (name, description, projects = [], level = 'Hands-on project exposure') => ({ name, description, projects, level });
export const skills = [
  { id: 'backend', name: 'Backend engineering', icon: 'terminal', title: 'Where requests become systems.', description: 'API design, reusable protection and authenticated real-time communication.', items: [
    item('FastAPI & REST APIs', 'Python services, validation and structured API integration.', ['sentinel', 'medsage']),
    item('ASGI middleware', 'Reusable request capture and synchronous protection.', ['sentinel']),
    item('WebSockets & RBAC', 'Authenticated streams and role-restricted operations.', ['sentinel']),
    item('Authentication', 'Session boundaries, Supabase Auth and access controls.', ['sentinel', 'medsage']),
  ] },
  { id: 'languages', name: 'Programming languages', icon: 'code', title: 'A practical language toolkit.', description: 'Languages used in real projects, with foundations clearly distinguished.', items: [
    item('Python', 'Backend APIs, event workers and detection logic.', ['sentinel', 'medsage']),
    item('JavaScript & TypeScript', 'JavaScript interfaces; TypeScript used in the security dashboard.', ['sentinel', 'medsage', 'nova']),
    item('SQL', 'Relational data access, schema work and authorization policies.', ['sentinel', 'medsage']),
    item('C', 'Coursework and programming fundamentals.', [], 'Foundational knowledge'),
  ] },
  { id: 'frontend', name: 'Frontend development', icon: 'layout', title: 'Interfaces with a purpose.', description: 'Responsive, API-connected web interfaces, from healthcare workflows to security operations.', items: [
    item('React', 'Component-based dashboards and application workflows.', ['sentinel', 'medsage', 'nova']),
    item('Vite', 'Local development and static frontend builds.', ['sentinel', 'medsage', 'nova']),
    item('HTML & CSS', 'Semantic layouts, responsive interfaces and styling.', ['sentinel', 'medsage', 'nova']),
    item('TypeScript', 'Typed frontend contracts and dashboard components.', ['sentinel']),
  ] },
  { id: 'databases', name: 'Databases', icon: 'database', title: 'State that can be trusted.', description: 'Persistence, authorization and clear sources of truth.', items: [
    item('PostgreSQL', 'Idempotent event records and relational persistence.', ['sentinel']),
    item('Supabase', 'Hosted PostgreSQL, Auth, RLS and private storage.', ['medsage', 'nova']),
    item('Redis', 'Atomic protection state and post-commit real-time hints.', ['sentinel']),
  ] },
  { id: 'distributed', name: 'Distributed systems', icon: 'network', title: 'Decoupled, by design.', description: 'Project exposure to messaging, retries and explicit failure behavior.', items: [
    item('RabbitMQ', 'Asynchronous transport between API and event worker.', ['sentinel']),
    item('Event processing', 'Idempotency, bounded retries and durable records.', ['sentinel']),
    item('Redis coordination', 'Distributed rate-limit state and policy enforcement.', ['sentinel']),
    item('System design', 'Strengthening reasoning about failure modes and production tradeoffs.', [], 'Ongoing learning'),
  ] },
  { id: 'ai', name: 'AI integration', icon: 'sparkles', title: 'Useful AI. Explicit boundaries.', description: 'Reviewable model outputs and a clear distinction between advice and enforcement.', items: [
    item('Gemini API', 'Prescription extraction, bill comparison and assistant integration.', ['medsage']),
    item('scikit-learn', 'Experimental, advisory-only Isolation Forest.', ['sentinel']),
    item('Explainable risk scoring', 'Deterministic scoring with contextual evidence.', ['sentinel']),
  ] },
  { id: 'devops', name: 'DevOps & infrastructure', icon: 'box', title: 'Make the setup repeatable.', description: 'Containers, CI and deployment exposure through student projects.', items: [
    item('Docker Compose', 'Local service orchestration and deployment topology.', ['sentinel']),
    item('GitHub Actions', 'Automated backend, frontend and integration checks.', ['sentinel']),
    item('Cloudflare Pages & Render', 'Static frontend and backend hosting.', ['medsage']),
    item('Production operations', 'Continuing to learn deployment, recovery and operational tradeoffs.', [], 'Ongoing learning'),
  ] },
  { id: 'quality', name: 'Testing & observability', icon: 'activity', title: 'Evidence over assumptions.', description: 'Recorded verification and visibility into how a system behaves.', items: [
    item('Pytest', 'Backend unit and integration verification.', ['sentinel']),
    item('Playwright', 'Browser scenarios for dashboard and authentication behavior.', ['sentinel']),
    item('Prometheus & Grafana', 'Private metrics and operational dashboards.', ['sentinel']),
  ] },
  { id: 'tools', name: 'Development tools', icon: 'git', title: 'Build, review, improve.', description: 'A collaborative development workflow and an honest learning process.', items: [
    item('Git & GitHub', 'Source control, repository collaboration and documentation.', ['sentinel', 'medsage', 'nova']),
    item('AI-assisted development', 'Use of coding assistance while strengthening code-level understanding.', ['sentinel', 'medsage']),
    item('Independent debugging', 'Deepening problem isolation, data structures and algorithmic fundamentals.', [], 'Ongoing learning'),
  ] },
];

export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const renderCase = (id) => caseStudies[id].map(([heading, description]) => `<div><h4>${escapeHTML(heading)}</h4><p>${escapeHTML(description)}</p></div>`).join('');
