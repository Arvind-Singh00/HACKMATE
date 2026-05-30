const categoryMap = {
  frontend: ['React', 'Next.js', 'Vue', 'Angular', 'HTML/CSS', 'Tailwind'],
  backend: ['Node.js', 'Express', 'Django', 'Flask', 'Spring Boot'],
  languages: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Go', 'Rust'],
  database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Firebase', 'Redis'],
  ml: ['TensorFlow', 'PyTorch', 'LangChain', 'OpenAI', 'Hugging Face'],
  mobile: ['React Native', 'Flutter', 'Android', 'iOS', 'Swift'],
  devops: ['Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD'],
  design: ['Figma', 'Adobe XD', 'Canva'],
  tools: ['Git', 'Linux', 'REST API', 'GraphQL', 'Socket.io'],
};

const colorClasses = {
  frontend: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  backend: 'bg-green-500/20 text-green-300 border-green-500/30',
  languages: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  database: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  ml: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  mobile: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  devops: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  design: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  tools: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  default: 'bg-dark-700/50 text-dark-300 border-dark-600/50',
};

export function getSkillColor(skill) {
  for (const [category, skills] of Object.entries(categoryMap)) {
    if (skills.includes(skill)) return colorClasses[category];
  }
  return colorClasses.default;
}

export function getSkillCategory(skill) {
  for (const [category, skills] of Object.entries(categoryMap)) {
    if (skills.includes(skill)) return category;
  }
  return 'other';
}
