// Rule-based resume analysis (keyword and section matching, no AI)
const fs = require('fs/promises');
const mammoth = require('mammoth');
const roles = require('./data/roles');
const { escapeRegex } = require('./helpers');

async function extractText(file, mimeType) {
  const buffer = await fs.readFile(file);
  if (mimeType === 'application/pdf') {
    const { getDocumentProxy, extractText: pdfText } = await import('unpdf');
    const { text } = await pdfText(await getDocumentProxy(new Uint8Array(buffer)), { mergePages: false });
    return text.join('\n');
  }
  return (await mammoth.extractRawText({ buffer })).value;
}

const ALIASES = {
  JavaScript: ['javascript', 'js'], 'Node.js': ['node.js', 'nodejs', 'node js'], React: ['react', 'react.js', 'reactjs'],
  'Data Structures': ['data structures', 'dsa'], OOP: ['oop', 'oops', 'object oriented', 'object-oriented'],
  'REST APIs': ['rest api', 'rest apis', 'restful'], AWS: ['aws', 'amazon web services'], 'Machine Learning': ['machine learning', 'ml'],
  MongoDB: ['mongodb', 'mongo db'], 'CI/CD': ['ci/cd', 'continuous integration'],
};
const KNOWN = [...new Set(roles.flatMap((r) => [...r.technicalSkills, ...r.languages, ...r.tools]).concat(['C', 'Express', 'MySQL', 'Arduino', 'Qiskit']))];

// Match whole words only, so "C" does not match every letter c and "Java" does not match "JavaScript"
const has = (text, skill) => (ALIASES[skill] || [skill]).some((word) =>
  skill === 'C' || skill === 'R'
    ? new RegExp(`(^|[\\s,(/:])${skill}($|[\\s,)/]|\\.\\s)`, 'm').test(text)
    : new RegExp(`(?<![A-Za-z0-9])${escapeRegex(word)}(?![A-Za-z0-9+#])`, 'i').test(text));

const HEADINGS = {
  education: /^(education|academic (background|qualifications?|details))$/i,
  projects: /^((academic |personal |key )?projects?( work)?)$/i,
  experience: /^((work |professional )?experience|internships?( experience)?|employment( history)?)$/i,
  other: /^((technical )?skills|certifications?|achievements|awards|activities|interests|languages|summary|objective|profile|references|declaration|hobbies)$/i,
};

// Collects the lines written under each section heading
function sections(text) {
  const found = { education: [], projects: [], experience: [] };
  let current = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const key = Object.keys(HEADINGS).find((k) => HEADINGS[k].test(line.replace(/[:\-\s]+$/, '')));
    if (key) current = key;
    else if (found[current] && found[current].length < 8) found[current].push(line.slice(0, 160));
  }
  return found;
}

async function analyse(file, mimeType) {
  try {
    const text = await extractText(file, mimeType);
    return { readable: text.trim().length > 30, skills: KNOWN.filter((s) => has(text, s)), ...sections(text) };
  } catch {
    return { readable: false, skills: [], education: [], projects: [], experience: [] };
  }
}

module.exports = { analyse, has };
