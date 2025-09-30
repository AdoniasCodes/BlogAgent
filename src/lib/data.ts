import type { Project, Preference, Keyword, Idea, Blog } from './types';

let projects: Project[] = [
  { id: 'proj_1', name: 'StatsAware' },
  { id: 'proj_2', name: 'NextGen Retail' },
];

let preferences: Preference[] = [
  { id: 'pref_1', projectId: 'proj_1', type: 'Tone', value: 'Authoritative yet accessible' },
  { id: 'pref_2', projectId: 'proj_1', type: 'Style', value: 'Data-driven storytelling' },
  { id: 'pref_3', projectId: 'proj_1', type: 'Structure', value: 'Start with a key insight, provide evidence, then conclude with actionable advice.' },
];

let keywords: Keyword[] = [
  { id: 'key_1', projectId: 'proj_1', word: 'data analytics' },
  { id: 'key_2', projectId: 'proj_1', word: 'business intelligence' },
  { id: 'key_3', projectId: 'proj_1', word: 'statistical analysis' },
];

let ideas: Idea[] = [
  { id: 'idea_1', projectId: 'proj_1', title: 'The Rise of Predictive Analytics in E-commerce', status: 'new' },
  { id: 'idea_2', projectId: 'proj_1', title: 'How to Build a Data-Driven Culture in Your Company', status: 'drafted' },
];

let blogs: Blog[] = [
  { id: 'blog_1', projectId: 'proj_1', title: 'How to Build a Data-Driven Culture in Your Company', funnel_stage: 'TOFU', content_md: '# How to Build a Data-Driven Culture\n\nThis is a sample blog post. Here is some more content to make it look real.\n\n## Section 1\n\nSome text here.\n\n## Section 2\n\nMore text here.', created_at: new Date('2023-10-26T10:00:00Z') },
  { id: 'blog_2', projectId: 'proj_1', title: 'Top 5 BI Tools for Small Businesses', funnel_stage: 'MOFU', content_md: '# Top 5 BI Tools\n\nContent for the MOFU blog post.', created_at: new Date('2023-10-28T14:30:00Z') },
];

let idCounter = 100; // Start from a higher number to avoid conflicts with initial data
const generateId = (prefix: string) => `${prefix}_${idCounter++}`;


const simulateDelay = () => new Promise(res => setTimeout(res, 50));

// Projects
export async function getProjects(): Promise<Project[]> {
  await simulateDelay();
  return [...projects];
}

export async function getProject(id: string): Promise<Project | undefined> {
  await simulateDelay();
  return projects.find(p => p.id === id);
}

export async function addProject(name: string): Promise<Project> {
  await simulateDelay();
  const newProject: Project = { id: generateId('proj'), name };
  projects.push(newProject);
  return newProject;
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
  await simulateDelay();
  const index = projects.findIndex(p => p.id === id);
  if (index !== -1) {
    projects[index] = { ...projects[index], ...updates };
    return projects[index];
  }
  return undefined;
}

export async function deleteProject(id: string): Promise<void> {
  await simulateDelay();
  projects = projects.filter(p => p.id !== id);
}

// Preferences
export async function getPreferences(projectId: string): Promise<Preference[]> {
  await simulateDelay();
  return preferences.filter(p => p.projectId === projectId);
}

export async function addPreference(projectId: string, type: string, value: string): Promise<Preference> {
  await simulateDelay();
  const newPreference: Preference = { id: generateId('pref'), projectId, type, value };
  preferences.push(newPreference);
  return newPreference;
}

export async function addManyPreferences(projectId: string, newPreferences: { type: string, value: string }[]): Promise<void> {
    await simulateDelay();
    const toAdd: Preference[] = newPreferences.map((p) => ({
        id: generateId('pref'),
        projectId,
        type: p.type,
        value: p.value,
    }));
    preferences.push(...toAdd);
}

export async function deletePreference(id: string): Promise<void> {
    await simulateDelay();
    preferences = preferences.filter(p => p.id !== id);
}


// Keywords
export async function getKeywords(projectId: string): Promise<Keyword[]> {
  await simulateDelay();
  return keywords.filter(k => k.projectId === projectId);
}

export async function addKeyword(projectId: string, word: string): Promise<Keyword> {
  await simulateDelay();
  const newKeyword: Keyword = { id: generateId('key'), projectId, word };
  keywords.push(newKeyword);
  return newKeyword;
}

export async function addManyKeywords(projectId: string, words: string[]): Promise<void> {
  await simulateDelay();
  const toAdd: Keyword[] = words.map((word) => ({
    id: generateId('key'),
    projectId,
    word: word.trim(),
  })).filter(k => k.word.length > 0);

  keywords.push(...toAdd);
}

export async function deleteKeyword(id: string): Promise<void> {
    await simulateDelay();
    keywords = keywords.filter(k => k.id !== id);
}

// Ideas
export async function getIdeas(projectId: string): Promise<Idea[]> {
  await simulateDelay();
  return ideas.filter(i => i.projectId === projectId);
}

export async function addIdea(projectId: string, title: string): Promise<Idea> {
  await simulateDelay();
  const newIdea: Idea = { id: generateId('idea'), projectId, title, status: 'new' };
  ideas.push(newIdea);
  return newIdea;
}

export async function updateIdea(id: string, updates: Partial<Omit<Idea, 'id' | 'projectId'>>): Promise<Idea | undefined> {
    await simulateDelay();
    const index = ideas.findIndex(i => i.id === id);
    if(index !== -1) {
        ideas[index] = { ...ideas[index], ...updates };
        return ideas[index];
    }
    return undefined;
}

export async function deleteIdea(id: string): Promise<void> {
    await simulateDelay();
    ideas = ideas.filter(i => i.id !== id);
}


// Blogs
export async function getBlogs(projectId: string): Promise<Blog[]> {
  await simulateDelay();
  return blogs.filter(b => b.projectId === projectId).sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
}

export async function addBlog(projectId: string, title: string, funnel_stage: 'TOFU' | 'MOFU' | 'BOFU', content_md: string, createdAt: Date): Promise<Blog> {
  await simulateDelay();
  const newBlog: Blog = { id: generateId('blog'), projectId, title, funnel_stage, content_md, created_at: createdAt };
  blogs.unshift(newBlog);
  return newBlog;
}
