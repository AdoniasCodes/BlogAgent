"use client";

import { useFormStatus } from "react-dom";
import { useEffect, useRef, useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Keyword } from "@/lib/types";
import { createKeywordsAction, deleteKeywordAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";
import React from 'react';

const initialState = { message: null, errors: {} };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      <Plus className="mr-2 h-4 w-4" /> Add
    </Button>
  );
}

export function KeywordsManager({ projectId, keywords }: { projectId: string; keywords: Keyword[] }) {
  const [formState, formAction] = React.useActionState(createKeywordsAction.bind(null, projectId), initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (formState?.success) {
      toast({ title: "Success", description: formState.message });
      formRef.current?.reset();
    }
  }, [formState, toast]);

  return (
    <div className="space-y-4">
      <form action={formAction} ref={formRef} className="flex gap-2">
        <Input name="words" placeholder="Add keywords, separated by commas..." />
        <SubmitButton />
      </form>
      <div className="flex flex-wrap gap-2">
        {keywords.length > 0 ? (
          keywords.map(keyword => (
            <Badge key={keyword.id} variant="secondary" className="group relative pr-7">
              {keyword.word}
              <form action={() => deleteKeywordAction(keyword.id, projectId)}>
                <button type="submit" className="absolute -right-1 -top-1 rounded-full bg-destructive text-destructive-foreground p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-3 w-3" />
                </button>
              </form>
            </Badge>
          ))
        ) : (
          <p className="text-xs text-muted-foreground">No keywords added yet.</p>
        )}
      </div>
    </div>
  );
}
