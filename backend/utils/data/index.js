const questionText = require('./questions');
const roles = require('./roles');

const interviewCategories = [
  'Technical Interview', 'HR Interview', 'Behavioral Interview', 'Aptitude Interview', 'Coding and DSA Interview',
  'Database and SQL Interview', 'System Design Interview', 'Project-Based Interview',
];

const DEV = ['Software Development Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer'];
const DATA = ['Data Analyst', 'Data Scientist', 'AI/ML Engineer'];
const OPS = ['DevOps Engineer', 'Cloud Engineer', 'Cybersecurity Analyst'];
const ALL = roles.map((r) => r.title);

// Which roles each question category is relevant to
const relevance = {
  'C Programming': ['Software Development Engineer', 'Cybersecurity Analyst'],
  'C++': ['Software Development Engineer', 'AI/ML Engineer'],
  Java: ['Software Development Engineer', 'Backend Developer'],
  Python: [...DATA, 'Backend Developer', 'DevOps Engineer', 'Cloud Engineer'],
  'Data Structures and Algorithms': [...DEV, 'AI/ML Engineer', 'Data Scientist'],
  DBMS: [...DEV, ...DATA],
  'Operating Systems': ['Software Development Engineer', ...OPS],
  'Computer Networks': ['Software Development Engineer', 'Backend Developer', ...OPS],
  OOP: DEV,
  SQL: [...DEV, ...DATA, 'Product Manager'],
  'Web Development': ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'UI/UX Designer', 'Cybersecurity Analyst'],
  'HR Interview': ALL,
  'Logical Reasoning': ALL,
  'Quantitative Aptitude': ALL,
  'Verbal Ability': ALL,
};

const questions = [];
for (const [category, block] of Object.entries(questionText)) {
  block.trim().split('\n').forEach((line) => {
    const [difficulty, topic, text, answer] = line.split('@@');
    questions.push({ category, difficulty, topic, text, answer, roles: relevance[category], tags: [category, topic] });
  });
}

module.exports = { roles, questions, questionCategories: Object.keys(questionText), interviewCategories };
