"use client";

import { useState, useTransition, useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { useToast } from "@/hooks/use-toast";
import { suggestTopicsAction, generateBlogAction } from "@/lib/actions";
import type { Idea } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wand2, BrainCircuit } from 'lucide-react';

export function ContentGenerator({ projectId, ideas }: { projectId: string; ideas: Idea[] }) {
  const [topic, setTopic] = useState("");
  const [ideaId, setIdeaId] = useState<string | undefined>(undefined);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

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

  const handleSuggest = () => {
    startTransition(async () => {
      const result = await suggestTopicsAction(projectId);
      if (result.success) {
        toast({ title: "Success", description: result.message });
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
        <CardDescription>Generate SEO-optimized blog content using AI.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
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
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row justify-between gap-2">
        <Button variant="outline" onClick={handleSuggest} disabled={isPending}>
          <BrainCircuit className="mr-2" />
          {isPending ? "Suggesting..." : "Suggest Topics with AI"}
        </Button>
        <Button onClick={handleGenerate} disabled={isPending || !topic}>
          <Wand2 className="mr-2" />
          {isPending ? "Generating..." : "Generate Blog Content"}
        </Button>
      </CardFooter>
    </Card>
  );
}
