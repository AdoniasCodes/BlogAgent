import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-blog-topics.ts';
import '@/ai/flows/generate-blog-content.ts';
import '@/ai/flows/extract-preferences.ts';
