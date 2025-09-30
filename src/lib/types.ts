export type Project = {
  id: string;
  name: string;
};

export type Preference = {
  id: string;
  projectId: string;
  setting: string;
  value: string;
};

export type Keyword = {
  id: string;
  projectId: string;
  word: string;
};

export type Idea = {
  id: string;
  projectId: string;
  title: string;
  status: 'new' | 'drafted';
};

export type Blog = {
  id:string;
  projectId: string;
  title: string;
  funnel_stage: 'TOFU' | 'MOFU' | 'BOFU';
  content_md: string;
  created_at: Date;
};
