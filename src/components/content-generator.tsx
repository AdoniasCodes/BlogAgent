"use client";

import { useState, useTransition, useRef } from 'react';
import { useToast } from "@/hooks/use-toast";
import { suggestTopicsAction, generateBlogAction } from "@/lib/actions";
import type { Idea } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wand2, BrainCircuit } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { ChevronDown } from 'lucide-react';

export function ContentGenerator({ projectId, ideas }: { projectId: string; ideas: Idea[] }) {
  const [topic, setTopic] = useState("");
  const [ideaId, setIdeaId] = useState<string | undefined>(undefined);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const suggestionFormRef = useRef<HTMLFormElement>(null);

  const handleSelectChange = (value: string) => {
    if (value === 'custom') {
      setTopic('');
      setIdeaId(undefined);
    } else {
      const selectedIdea = ideas.find(idea => idea.id === value);
      if (selectedIdea) {
        setTopic(selectedIdea.title);
        setIdeaId(selectedIdea.id);
      }
    }
  };

  const handleGenerate = () => {
    if (!topic) {
        toast({
            variant: "destructive",
            title: "Topic is required",
            description: "Please enter or select a topic to generate content.",
        });
        return;
    }
    startTransition(async () => {
      const result = await generateBlogAction(projectId, topic, ideaId);
      if (result.success) {
        toast({ title: "Success", description: result.message });
        setTopic('');
        setIdeaId(undefined);
        if (formRef.current) {
          formRef.current.reset();
        }
      } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
      }
    });
  };
  
  const handleSuggest = (formData: FormData) => {
    startTransition(async () => {
      const result = await suggestTopicsAction(projectId, formData);
      if (result.success) {
        toast({ title: "Success", description: result.message });
        suggestionFormRef.current?.reset();
      } else {
        toast({ variant: "destructive", title: "Error", description: result.message });
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Wand2 className="text-primary" />
          Content Generation
        </CardTitle>
        <CardDescription>Generate SEO-optimized blog content or get topic ideas from the AI.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form ref={formRef} className="space-y-4">
            <div className="space-y-2">
            <Label htmlFor="idea-select">Start with an Idea</Label>
            <Select onValueChange={handleSelectChange} value={ideaId || 'custom'}>
                <SelectTrigger id="idea-select">
                <SelectValue placeholder="Select a topic or write your own" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="custom">-- Write a new topic --</SelectItem>
                {ideas.filter(i => i.status === 'new').map((idea) => (
                    <SelectItem key={idea.id} value={idea.id}>{idea.title}</SelectItem>
                ))}
                </SelectContent>
            </Select>
            </div>
            <div className="space-y-2">
            <Label htmlFor="topic-input">Blog Topic</Label>
            <Input
                id="topic-input"
                placeholder="e.g., The Future of Data Analytics"
                value={topic}
                onChange={(e) => {
                setTopic(e.target.value);
                setIdeaId(undefined);
                }}
                disabled={ideaId !== undefined}
            />
            </div>
             <Button onClick={handleGenerate} disabled={isPending || !topic} className="w-full sm:w-auto">
                <Wand2 className="mr-2" />
                {isPending ? "Generating..." : "Generate Blog Content"}
            </Button>
        </form>

        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full flex items-center justify-between">
                <span>
                    <BrainCircuit className="mr-2 inline"/>
                    Suggest Topics with AI
                </span>
                <ChevronDown className="h-4 w-4 transition-transform data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4">
            <form action={handleSuggest} ref={suggestionFormRef} className="space-y-4 p-4 border rounded-lg">
                <div className="space-y-2">
                    <Label htmlFor="custom-instructions">Custom Instructions</Label>
                    <Textarea id="custom-instructions" name="customInstructions" placeholder="e.g., 'Focus on topics for beginners', 'Suggest controversial opinions'..." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="example-topics">Example Topics (optional)</Label>
                    <Textarea id="example-topics" name="exampleTopics" placeholder="Paste a list of your existing blog titles, one per line. The AI will learn from them." className="min-h-[100px]"/>
                </div>
                <Button type="submit" disabled={isPending} className="w-full">
                    <BrainCircuit className="mr-2" />
                    {isPending ? "Suggesting..." : "Get Suggestions"}
                </Button>
            </form>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
