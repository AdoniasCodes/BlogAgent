"use client";

import { useFormStatus } from "react-dom";
import { useEffect, useRef, useState, useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Preference } from "@/lib/types";
import { createPreferencesAction, deletePreferenceAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Wand2, Trash2, Filter } from "lucide-react";
import { Label } from "../ui/label";
import React from 'react';

const initialState = { message: null, errors: {} };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      <Wand2 className="mr-2 h-4 w-4" /> Extract & Save
    </Button>
  );
}

export function PreferencesManager({ projectId, preferences }: { projectId: string; preferences: Preference[] }) {
  const [formState, formAction] = React.useActionState(createPreferencesAction.bind(null, projectId), initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    if (formState?.success) {
      toast({ title: "Success", description: formState.message });
      formRef.current?.reset();
    } else if (formState?.message) {
      toast({ variant: "destructive", title: "Error", description: formState.message });
    }
  }, [formState, toast]);

  const preferenceTypes = ["ALL", ...Array.from(new Set(preferences.map(p => p.type)))];
  const filteredPreferences = preferences.filter(p => filter === "ALL" || p.type === filter);

  return (
    <div className="space-y-4">
      <form action={formAction} ref={formRef} className="space-y-3">
        <div>
          <Label htmlFor="paragraph-input" className="mb-2 block">AI Preference Extraction</Label>
          <Textarea id="paragraph-input" name="paragraph" placeholder="Describe your brand voice, content style, structure, and tone in a paragraph. The AI will break it down into individual preferences." className="min-h-[120px]" />
          {formState?.errors?.paragraph && <p className="text-xs text-destructive mt-1">{formState.errors.paragraph[0]}</p>}
        </div>
        <SubmitButton />
      </form>
      
      <div className="space-y-2">
        <div className="flex items-center gap-2 pt-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filter by type:</span>
        </div>
        <div className="flex flex-wrap gap-2">
            {preferenceTypes.map(type => (
                <Button
                    key={type}
                    variant={filter === type ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilter(type)}
                    className="text-xs h-7"
                >
                    {type}
                </Button>
            ))}
        </div>
      </div>

      <div className="space-y-2">
        {filteredPreferences.length > 0 ? (
          filteredPreferences.map(pref => (
            <div key={pref.id} className="flex items-center justify-between p-2 rounded-lg bg-background hover:bg-secondary/50 transition-colors group">
              <div className="flex-1 overflow-hidden mr-2">
                <Badge variant="outline" className="mr-2 text-xs">{pref.type}</Badge>
                <span className="text-sm text-muted-foreground">{pref.value}</span>
              </div>
              <form action={() => deletePreferenceAction(pref.id, projectId)}>
                <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" type="submit">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </form>
            </div>
          ))
        ) : (
          <p className="text-xs text-center text-muted-foreground pt-4">No preferences found. Add some using the AI extractor above!</p>
        )}
      </div>
    </div>
  );
}
