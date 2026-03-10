const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

// In-memory data store (no DB needed to run locally)
const db = {
  users: [
    { id: '1', name: 'Sarah Johnson', email: 'recruiter@company.com', password: 'demo123', role: 'recruiter' },
    { id: '2', name: 'Admin User',    email: 'admin@company.com',     password: 'demo123', role: 'admin' },
    { id: '3', name: 'Arjun Sharma',  email: 'candidate@email.com',   password: 'demo123', role: 'candidate' },
  ],
  interviews: [
    {
      id: 'int001',
      token: 'abc123xyz',
      title: 'Frontend Developer Interview',
      candidateName: 'Arjun Sharma',
      candidateEmail: 'arjun@email.com',
      role: 'Frontend Developer',
      date: '2026-03-04',
      time: '10:30',
      timePerQuestion: 60,
      status: 'completed',
      score: 82,
      flagged: false,
      questions: [
        'Tell me about yourself and your experience.',
        'What is the difference between == and === in JavaScript?',
        'Explain your approach to debugging a production issue.'
      ],
      transcript: [
        { q: 'Tell me about yourself and your experience.', a: 'I am a frontend developer with 3 years of experience in React and TypeScript. I have worked on e-commerce platforms and SaaS dashboards.' },
        { q: 'What is the difference between == and === in JavaScript?', a: 'Double equals performs type coercion. Triple equals checks both value and type without conversion. I always prefer === to avoid unexpected behavior.' },
        { q: 'Explain your approach to debugging a production issue.', a: 'I start by checking error tracking tools like Sentry, reproduce locally, then add targeted breakpoints to identify the root cause.' }
      ],
      proctorLog: [
        { time: '00:00', type: 'ok', msg: 'Session started. Camera & mic verified.' },
        { time: '02:14', type: 'ok', msg: 'Single face detected throughout.' },
        { time: '04:52', type: 'ok', msg: 'No tab switches detected.' },
        { time: '07:30', type: 'ok', msg: 'Session ended. All recordings saved.' }
      ]
    },
    {
      id: 'int002',
      token: 'def456uvw',
      title: 'Backend Engineer Interview',
      candidateName: 'Priya Patel',
      candidateEmail: 'priya@email.com',
      role: 'Backend Engineer',
      date: '2026-03-04',
      time: '12:00',
      timePerQuestion: 60,
      status: 'scheduled',
      score: null,
      flagged: false,
      questions: [
        'Walk me through your backend experience.',
        'How do you handle database optimization?',
        'Explain REST vs GraphQL.'
      ],
      transcript: [],
      proctorLog: []
    },
    {
      id: 'int003',
      token: 'ghi789rst',
      title: 'Data Analyst Interview',
      candidateName: 'Rohan Mehta',
      candidateEmail: 'rohan@email.com',
      role: 'Data Analyst',
      date: '2026-03-03',
      time: '15:00',
      timePerQuestion: 60,
      status: 'completed',
      score: 61,
      flagged: true,
      questions: [
        'Tell me about your data analysis experience.',
        'How do you clean dirty datasets?',
        'Explain a time you found a key insight from data.'
      ],
      transcript: [
        { q: 'Tell me about your data analysis experience.', a: 'I have worked with Python and SQL for 2 years on sales data.' },
        { q: 'How do you clean dirty datasets?', a: 'I use pandas to handle nulls and duplicates.' },
        { q: 'Explain a time you found a key insight from data.', a: 'I found a seasonal pattern in customer churn that helped reduce it by 15%.' }
      ],
      proctorLog: [
        { time: '00:00', type: 'ok',   msg: 'Session started.' },
        { time: '01:30', type: 'warn', msg: 'Multiple faces detected briefly.' },
        { time: '03:45', type: 'warn', msg: 'Tab switch detected.' },
        { time: '06:00', type: 'ok',   msg: 'Session ended.' }
      ]
    }
  ]
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── AUTH ──────────────────────────────────────────────────────────────────
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// ─── INTERVIEWS ────────────────────────────────────────────────────────────
app.get('/api/interviews', (req, res) => {
  res.json(db.interviews.map(i => ({
    id: i.id, token: i.token, title: i.title,
    candidateName: i.candidateName, candidateEmail: i.candidateEmail,
    role: i.role, date: i.date, time: i.time,
    status: i.status, score: i.score, flagged: i.flagged,
    questionCount: i.questions.length
  })));
});

app.get('/api/interviews/:token', (req, res) => {
  const interview = db.interviews.find(i => i.token === req.params.token);
  if (!interview) return res.status(404).json({ error: 'Interview not found' });
  res.json(interview);
});

app.post('/api/interviews', (req, res) => {
  const { candidateName, candidateEmail, role, date, time, timePerQuestion, questions } = req.body;
  const token = uuidv4().replace(/-/g,'').substring(0,10);
  const interview = {
    id: 'int' + Date.now(),
    token,
    title: `${role} Interview`,
    candidateName, candidateEmail, role, date, time,
    timePerQuestion: timePerQuestion || 60,
    status: 'scheduled',
    score: null, flagged: false,
    questions: questions || [],
    transcript: [], proctorLog: []
  };
  db.interviews.push(interview);
  res.json({ success: true, interview, link: `http://localhost:${PORT}/interview/${token}` });
});

app.post('/api/interviews/:token/submit', (req, res) => {
  const interview = db.interviews.find(i => i.token === req.params.token);
  if (!interview) return res.status(404).json({ error: 'Not found' });
  const { answers, proctorLog } = req.body;
  interview.transcript = answers || [];
  interview.proctorLog = proctorLog || [];
  interview.status = 'completed';
  // simple scoring: 20 pts per answer up to 5 answers
  const totalQ = interview.questions.length;
  const answered = (answers || []).filter(a => a.a && a.a.trim().length > 20).length;
  interview.score = Math.round((answered / totalQ) * 100 * 0.85 + Math.random() * 15);
  interview.flagged = (proctorLog || []).some(l => l.type === 'warn' || l.type === 'danger');
  res.json({ success: true, score: interview.score });
});

app.delete('/api/interviews/:id', (req, res) => {
  const idx = db.interviews.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.interviews.splice(idx, 1);
  res.json({ success: true });
});

// ─── STATS ────────────────────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const total = db.interviews.length;
  const completed = db.interviews.filter(i => i.status === 'completed').length;
  const pending = db.interviews.filter(i => i.status === 'scheduled').length;
  const flagged = db.interviews.filter(i => i.flagged).length;
  const scores = db.interviews.filter(i => i.score).map(i => i.score);
  const avgScore = scores.length ? Math.round(scores.reduce((a,b) => a+b, 0) / scores.length) : 0;
  res.json({ total, completed, pending, flagged, avgScore });
});

// ─── SERVE INTERVIEW PAGE ─────────────────────────────────────────────────
app.get('/interview/:token', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   ProctorAI — Interview System           ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║   🚀  http://localhost:${PORT}              ║`);
  console.log('╠══════════════════════════════════════════╣');
  console.log('║   Demo Login Credentials:                ║');
  console.log('║   Recruiter: recruiter@company.com       ║');
  console.log('║   Candidate: candidate@email.com         ║');
  console.log('║   Admin:     admin@company.com           ║');
  console.log('║   Password:  demo123  (all accounts)     ║');
  console.log('╚══════════════════════════════════════════╝\n');
});
