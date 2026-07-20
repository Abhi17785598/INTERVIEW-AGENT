export const candidate = {
  name: "Alex Morgan",
  firstName: "Alex",
  role: "Full Stack Developer",
  targetRole: "Senior Full Stack Engineer",
  email: "alex.morgan@example.com",
  avatar: "AM",
  stats: {
    totalInterviews: 24,
    avgScore: 82,
    learningHours: 47,
    streak: 12,
  },
};

export const weeklyProgress = [
  { day: "Mon", score: 68, activity: 45 },
  { day: "Tue", score: 74, activity: 60 },
  { day: "Wed", score: 71, activity: 30 },
  { day: "Thu", score: 82, activity: 75 },
  { day: "Fri", score: 78, activity: 55 },
  { day: "Sat", score: 88, activity: 90 },
  { day: "Sun", score: 85, activity: 70 },
];

export const skillProgress = [
  { skill: "React", value: 88 },
  { skill: "JavaScript", value: 82 },
  { skill: "SQL", value: 65 },
  { skill: "System Design", value: 54 },
  { skill: "Node.js", value: 76 },
  { skill: "Communication", value: 79 },
];

export const recentInterviews = [
  { id: "int-001", role: "React Developer", type: "Technical", date: "Jul 8, 2026", score: 88, status: "Completed" },
  { id: "int-002", role: "Full Stack Engineer", type: "Mixed", date: "Jul 5, 2026", score: 74, status: "Completed" },
  { id: "int-003", role: "Frontend Developer", type: "Technical", date: "Jul 2, 2026", score: 91, status: "Completed" },
  { id: "int-004", role: "Node.js Developer", type: "Technical", date: "Jun 28, 2026", score: 67, status: "Completed" },
  { id: "int-005", role: "System Design Round", type: "Technical", date: "Jun 24, 2026", score: 58, status: "Completed" },
  { id: "int-006", role: "HR Screening", type: "HR", date: "Jun 20, 2026", score: 85, status: "Completed" },
];

export const jobRoles = [
  { id: "frontend", label: "Frontend Developer", icon: "Layout" },
  { id: "backend", label: "Backend Developer", icon: "Server" },
  { id: "react", label: "React", icon: "Atom" },
  { id: "node", label: "Node.js", icon: "Hexagon" },
  { id: "dotnet", label: ".NET", icon: "Boxes" },
  { id: "java", label: "Java", icon: "Coffee" },
  { id: "python", label: "Python", icon: "Braces" },
  { id: "fullstack", label: "Full Stack", icon: "Layers" },
  { id: "data", label: "Data Analyst", icon: "BarChart3" },
  { id: "devops", label: "DevOps", icon: "GitBranch" },
  { id: "ai", label: "AI Engineer", icon: "Sparkles" },
];

export const learningTopics = [
  { id: "react-hooks", title: "React Hooks", icon: "Atom", difficulty: "Intermediate", time: "45 min", progress: 60, priority: "high", note: "From your last interview" },
  { id: "javascript", title: "Advanced JavaScript", icon: "Braces", difficulty: "Advanced", time: "1h 20min", progress: 30, priority: "medium" },
  { id: "sql", title: "SQL Mastery", icon: "Database", difficulty: "Intermediate", time: "1h", progress: 15, priority: "high", note: "Weak area detected" },
  { id: "nodejs", title: "Node.js Fundamentals", icon: "Hexagon", difficulty: "Beginner", time: "50 min", progress: 100, priority: "low" },
  { id: "dotnet", title: ".NET Core Essentials", icon: "Boxes", difficulty: "Intermediate", time: "1h 15min", progress: 0, priority: "low" },
  { id: "system-design", title: "System Design", icon: "Network", difficulty: "Advanced", time: "2h", progress: 22, priority: "high", note: "Improve for senior roles" },
  { id: "rest-apis", title: "REST APIs", icon: "Radio", difficulty: "Beginner", time: "40 min", progress: 80, priority: "low" },
  { id: "auth", title: "Authentication", icon: "Lock", difficulty: "Intermediate", time: "55 min", progress: 45, priority: "medium" },
  { id: "git", title: "Git & Workflows", icon: "GitBranch", difficulty: "Beginner", time: "35 min", progress: 100, priority: "low" },
  { id: "docker", title: "Docker Basics", icon: "Container", difficulty: "Intermediate", time: "1h", progress: 0, priority: "medium" },
];

export const evaluation = {
  overallScore: 82,
  grade: "Great",
  summary:
    "Strong grasp of React fundamentals and clear communication. Sharpen system design and SQL for senior-level readiness.",
  subScores: [
    { label: "Technical Knowledge", value: 84 },
    { label: "Communication", value: 88 },
    { label: "Problem Solving", value: 78 },
    { label: "Confidence", value: 76 },
  ],
  radar: [
    { skill: "React", value: 88 },
    { skill: "JS", value: 82 },
    { skill: "SQL", value: 58 },
    { skill: "System Design", value: 54 },
    { skill: "APIs", value: 80 },
    { skill: "Testing", value: 70 },
  ],
  topics: [
    { topic: "React Hooks", score: 90 },
    { topic: "State Mgmt", score: 82 },
    { topic: "SQL Joins", score: 55 },
    { topic: "System Design", score: 54 },
    { topic: "REST", score: 84 },
    { topic: "Auth", score: 72 },
  ],
  strengths: ["React Hooks", "Component Design", "Clear Communication", "REST APIs"],
  weaknesses: ["SQL Query Optimization", "System Design", "Caching Strategies"],
  feedback: [
    "Your explanation of React's rendering model was concise and accurate — you clearly reason at the level of hooks and reconciliation.",
    "On the SQL question about window functions, the answer was partial. Review PARTITION BY and framing clauses.",
    "System design lacked concrete capacity estimates. Practice back-of-the-envelope math and trade-off framing.",
  ],
  suggestions: [
    { text: "Deep-dive: SQL window functions & indexing", topic: "sql" },
    { text: "System design fundamentals — scalability tradeoffs", topic: "system-design" },
    { text: "Advanced React patterns & performance", topic: "react-hooks" },
  ],
};

export const questionsMock = [
  { role: "ai" as const, text: "Welcome, Alex. Let's begin. Could you walk me through how the React reconciliation algorithm decides when to re-render a component?" },
  { role: "user" as const, text: "React compares the new virtual DOM tree with the previous one using a diffing algorithm. It uses keys and component identity to decide what changed, then only updates the affected DOM nodes." },
  { role: "ai" as const, text: "Great. Now, what's the difference between useMemo and useCallback, and when would you reach for each?" },
];
