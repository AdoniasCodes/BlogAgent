"use client";

import { useActionState, useFormStatus } from "react-dom";
import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Idea } from "@/lib/types";
import { createIdeaAction, deleteIdeaAction, updateIdeaStatusAction } from "@/lib/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Lightbulb, CheckCircle2, Circle } from "lucide-react";
import React from "react";

const initialState = { message: null, errors: {} };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      <Plus className="h-4 w-4" />
    </Button>
  );
}

export function IdeasManager({ projectId, ideas }: { projectId: string; ideas: Idea[] }) {
  const [formState, formAction] = React.useActionState(createIdeaAction.bind(null, projectId), initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (formState?.success) {
      toast({ title: "Success", description: formState.message });
      formRef.current?.reset();
    } else if (formState?.errors) {
      // Error handling for fields if needed
    }
  }, [formState, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Lightbulb className="text-primary" />
          Blog Ideas
        </CardTitle>
        <CardDescription>Capture and manage your content ideas. New ideas can be used for generation.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} ref={formRef} className="flex gap-2 mb-4">
          <Input name="title" placeholder="Add a new idea..." />
          <SubmitButton />
        </form>
        {ideas.length > 0 ? (
          <ul className="space-y-2">
            {ideas.map(idea => (
              <li key={idea.id} className="flex items-center justify-between p-2 rounded-lg bg-background hover:bg-secondary/50 transition-colors group">
                <div className="flex items-center gap-2 flex-1 overflow-hidden mr-2">
                   <form action={() => updateIdeaStatusAction(idea)}>
                    <Button variant="ghost" size="icon" className="h-7 w-7" type="submit">
                        {idea.status === 'drafted' ? <CheckCircle2 className="h-4 w-4 text-green-500"/> : <Circle className="h-4 w-4 text-muted-foreground"/>}
                    </Button>
                  </form>
                  <span className="truncate">{idea.title}</span>
                </div>
                <div className="flex items-center gap-1">
                    <Badge variant={idea.status === 'new' ? 'outline' : 'secondary'} className="text-xs">{idea.status}</Badge>
                    <form action={() => deleteIdeaAction(idea.id, projectId)}>
                      <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" type="submit">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </form>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-center text-muted-foreground py-4">No ideas yet. Add one!</p>
        )}
      </CardContent>
    </Card>
  );
}
