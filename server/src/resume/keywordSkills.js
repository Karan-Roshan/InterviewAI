// Finds skills in resume text by searching for known words (no AI needed).

// Each row: [skill name, words to search for, interview topic].
const SKILLS = [
  ["React", String.raw`react(?:\.?js)?`, "react"],
  ["Next.js", String.raw`next\.?js`, "react"],
  ["Redux", String.raw`redux`, "react"],
  ["React Native", String.raw`react native`, "react"],
  ["JavaScript", String.raw`javascript|ecmascript|es6`, "javascript"],
  ["TypeScript", String.raw`typescript`, "javascript"],
  ["HTML", String.raw`html5?`, "javascript"],
  ["CSS", String.raw`css3?`, "javascript"],
  ["Tailwind CSS", String.raw`tailwind(?:\s?css)?`, "javascript"],
  ["Vue", String.raw`vue(?:\.?js)?`, "javascript"],
  ["Angular", String.raw`angular`, "javascript"],
  ["Node.js", String.raw`node(?:\.?js)?`, "nodejs"],
  ["Express", String.raw`Express(?:\.?js)?|express\.?js`, "nodejs", { caseSensitive: true }],
  ["REST APIs", String.raw`restful(?:\s?apis?)?|rest\s?apis?`, "nodejs"],
  ["GraphQL", String.raw`graphql`, "nodejs"],
  ["NestJS", String.raw`nest\.?js`, "nodejs"],
  ["Data Structures", String.raw`data structures?`, "dsa"],
  ["Algorithms", String.raw`algorithms?`, "dsa"],
  ["Competitive Programming", String.raw`competitive programming|leetcode|codeforces|codechef|hackerrank`, "dsa"],
  ["C++", String.raw`c\+\+`, "dsa"],
  ["Java", String.raw`java(?!script)`, "dsa"],
  ["Python", String.raw`python`, "dsa"],
  ["System Design", String.raw`system design|distributed systems?|scalab(?:le|ility)`, "system-design"],
  ["Microservices", String.raw`micro-?services?`, "system-design"],
  ["Docker", String.raw`docker`, "system-design"],
  ["Kubernetes", String.raw`kubernetes|k8s`, "system-design"],
  ["AWS", String.raw`aws|amazon web services`, "system-design"],
  ["Redis", String.raw`redis`, "system-design"],
  ["Kafka", String.raw`kafka`, "system-design"],
  ["CI/CD", String.raw`ci\s?/\s?cd|github actions|jenkins`, "system-design"],
  ["SQL", String.raw`sql`, "sql"],
  ["MySQL", String.raw`mysql`, "sql"],
  ["PostgreSQL", String.raw`postgres(?:ql)?`, "sql"],
  ["MongoDB", String.raw`mongo(?:db)?`, "sql"],
  ["Git", String.raw`git(?:hub)?`, null],
  ["Team Leadership", String.raw`led a team|team lead|mentor(?:ed|ing)?`, "behavioral"],
  ["Communication", String.raw`communication|presentation skills?`, "behavioral"],
  ["Agile", String.raw`agile|scrum`, "behavioral"],
];

// Match whole words only, so "Java" doesn't match "JavaScript".
const MATCHERS = SKILLS.map(([name, pattern, topic, options = {}]) => ({
  name,
  topic,
  regex: new RegExp(`(?<![A-Za-z0-9+#.])(?:${pattern})(?![A-Za-z0-9+#])`, options.caseSensitive ? "" : "i"),
}));

// Topics for skill names, e.g. "PostgreSQL" → "sql".
export function topicsForSkills(skillNames) {
  const topics = new Set();
  for (const name of skillNames) {
    for (const m of MATCHERS) {
      if (m.topic && m.regex.test(name)) topics.add(m.topic);
    }
  }
  return [...topics];
}

// Finds known skills in the text.
export function findSkillsByKeywords(text) {
  const found = MATCHERS.filter((m) => m.regex.test(text));
  return {
    skills: found.map((m) => m.name),
    topics: [...new Set(found.map((m) => m.topic).filter(Boolean))],
  };
}
