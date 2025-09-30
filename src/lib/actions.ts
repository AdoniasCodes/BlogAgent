// @ts-nocheck
'use server';

import { revalidatePath } from 'next/cache';
import {
  addProject,
  updateProject,
  deleteProject,
  addPreference,
  addManyPreferences,
  updatePreference,
  deletePreference,
  addKeyword,
  addManyKeywords,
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
import { extractPreferences } from '@/ai/flows/extract-preferences';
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
  paragraph: z.string().min(10, { message: 'Please provide more details for the AI to extract preferences.' }),
});

export async function createPreferencesAction(projectId: string, prevState: any, formData: FormData) {
  const validatedFields = preferenceSchema.safeParse({
    paragraph: formData.get('paragraph'),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }
  
  try {
    const { preferences } = await extractPreferences(validatedFields.data.paragraph);
    if(preferences && preferences.length > 0) {
      await addManyPreferences(projectId, preferences);
      revalidatePath(`/?projectId=${projectId}`);
      return { success: true, message: `${preferences.length} preferences extracted and saved.` };
    }
    return { success: false, message: 'AI could not extract any preferences. Try being more specific.' };
  } catch(e) {
    return { success: false, message: 'An error occurred while processing your request.' };
  }
}

export async function deletePreferenceAction(id: string, projectId: string) {
  await deletePreference(id);
  revalidatePath(`/?projectId=${projectId}`);
}

const keywordSchema = z.object({
  words: z.string().min(1, { message: 'Keywords are required.' }),
});

export async function createKeywordsAction(projectId: string, prevState: any, formData: FormData) {
  const validatedFields = keywordSchema.safeParse({
    words: formData.get('words'),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const words = validatedFields.data.words.split(',').map(k => k.trim()).filter(Boolean);
  await addManyKeywords(projectId, words);
  revalidatePath(`/?projectId=${projectId}`);
  return { success: true, message: 'Keywords added.' };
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

export async function suggestTopicsAction(projectId: string, formData: FormData) {
  try {
    const [project, keywords] = await Promise.all([
      getProject(projectId),
      getKeywords(projectId),
    ]);
    
    if (!project) throw new Error('Project not found');

    const customInstructions = formData.get('customInstructions') as string;
    const exampleTopics = formData.get('exampleTopics') as string;

    const result = await suggestBlogTopics({
      projectName: project.name,
      keywords: keywords.map(k => k.word).join(', '),
      customInstructions,
      exampleTopics,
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

        const preferencesString = preferences.map((p: Preference) => `- ${p.type}: ${p.value}`).join('\n');
        const keywordsString = keywords.map((k: Keyword) => k.word).join(', ');

        const result = await generateBlogContent({
            topic: topic,
            preferences: preferencesString,
            keywords: keywordsString,
        });

        if (result.content_md) {
            await addBlog(projectId, topic, result.funnel_stage, result.content_md, new Date());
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
