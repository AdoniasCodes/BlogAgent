// @ts-nocheck
'use server';

import { revalidatePath } from 'next/cache';
import {
  addProject,
  updateProject,
  deleteProject,
  addPreference,
  updatePreference,
  deletePreference,
  addKeyword,
  updateKeyword,
  deleteKeyword,
  addIdea,
  updateIdea,
  deleteIdea,
  addBlog,
  getProject,
  getKeywords,
  getPreferences,
} from '@/lib/data';
import { suggestBlogTopics } from '@/ai/flows/suggest-blog-topics';
import { generateBlogContent } from '@/ai/flows/generate-blog-content';
import { z } from 'zod';
import type { Idea, Preference, Keyword } from './types';

const projectSchema = z.object({
  name: z.string().min(3, { message: 'Project name must be at least 3 characters.' }),
});

export async function createProjectAction(prevState: any, formData: FormData) {
  const validatedFields = projectSchema.safeParse({
    name: formData.get('name'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const newProject = await addProject(validatedFields.data.name);
    revalidatePath('/');
    return { success: true, message: 'Project created.', projectId: newProject.id };
  } catch (error) {
    return { success: false, message: 'Failed to create project.' };
  }
}

const preferenceSchema = z.object({
  setting: z.string().min(1, { message: 'Setting is required.' }),
  value: z.string().min(1, { message: 'Value is required.' }),
});

export async function createPreferenceAction(projectId: string, prevState: any, formData: FormData) {
  const validatedFields = preferenceSchema.safeParse({
    setting: formData.get('setting'),
    value: formData.get('value'),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  await addPreference(projectId, validatedFields.data.setting, validatedFields.data.value);
  revalidatePath(`/?projectId=${projectId}`);
  return { success: true, message: 'Preference added.' };
}

export async function deletePreferenceAction(id: string, projectId: string) {
  await deletePreference(id);
  revalidatePath(`/?projectId=${projectId}`);
}

const keywordSchema = z.object({
  word: z.string().min(1, { message: 'Keyword is required.' }),
});

export async function createKeywordAction(projectId: string, prevState: any, formData: FormData) {
  const validatedFields = keywordSchema.safeParse({
    word: formData.get('word'),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  await addKeyword(projectId, validatedFields.data.word);
  revalidatePath(`/?projectId=${projectId}`);
  return { success: true, message: 'Keyword added.' };
}

export async function deleteKeywordAction(id: string, projectId: string) {
  await deleteKeyword(id);
  revalidatePath(`/?projectId=${projectId}`);
}


const ideaSchema = z.object({
  title: z.string().min(1, { message: 'Idea title is required.' }),
});

export async function createIdeaAction(projectId: string, prevState: any, formData: FormData) {
    const validatedFields = ideaSchema.safeParse({
    title: formData.get('title'),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }
  await addIdea(projectId, validatedFields.data.title);
  revalidatePath(`/?projectId=${projectId}`);
  return { success: true, message: 'Idea added.' };
}

export async function updateIdeaStatusAction(idea: Idea) {
    const newStatus = idea.status === 'new' ? 'drafted' : 'new';
    await updateIdea(idea.id, { status: newStatus });
    revalidatePath(`/?projectId=${idea.projectId}`);
}

export async function deleteIdeaAction(id: string, projectId: string) {
  await deleteIdea(id);
  revalidatePath(`/?projectId=${projectId}`);
}

export async function suggestTopicsAction(projectId: string) {
  try {
    const [project, keywords] = await Promise.all([
      getProject(projectId),
      getKeywords(projectId),
    ]);
    
    if (!project) throw new Error('Project not found');

    const result = await suggestBlogTopics({
      projectName: project.name,
      keywords: keywords.map(k => k.word).join(', '),
    });

    if (result.topics && result.topics.length > 0) {
      await Promise.all(result.topics.map(topic => addIdea(projectId, topic)));
    }
    
    revalidatePath(`/?projectId=${projectId}`);
    return { success: true, message: `${result.topics.length} new ideas suggested!` };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Failed to suggest topics.' };
  }
}

export async function generateBlogAction(projectId: string, topic: string, ideaId?: string) {
    try {
        const [project, preferences, keywords] = await Promise.all([
            getProject(projectId),
            getPreferences(projectId),
            getKeywords(projectId),
        ]);

        if (!project) throw new Error("Project not found");

        const preferencesString = preferences.map((p: Preference) => `- ${p.setting}: ${p.value}`).join('\n');
        const keywordsString = keywords.map((k: Keyword) => k.word).join(', ');

        const result = await generateBlogContent({
            topic: topic,
            preferences: preferencesString,
            keywords: keywordsString,
        });

        if (result.content_md) {
            await addBlog(projectId, topic, result.funnel_stage, result.content_md);
            if(ideaId) {
                await updateIdea(ideaId, { status: 'drafted' });
            }
            revalidatePath(`/?projectId=${projectId}`);
            return { success: true, message: `Blog post "${topic}" generated!` };
        } else {
            throw new Error("AI failed to generate content.");
        }
    } catch (error) {
        console.error(error);
        return { success: false, message: 'Failed to generate blog content.' };
    }
}
