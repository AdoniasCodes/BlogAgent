"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Preference } from "@/lib/types";
import { createPreferenceAction, deletePreferenceAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";

const initialState = { message: null, errors: {} };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      <Plus className="mr-2 h-4 w-4" /> Add
    </Button>
  );
}

export function PreferencesManager({ projectId, preferences }: { projectId: string; preferences: Preference[] }) {
  const [formState, formAction] = useFormState(createPreferenceAction.bind(null, projectId), initialState);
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
      <form action={formAction} ref={formRef} className="grid grid-cols-1 sm:grid-cols-[1fr,1fr,auto] gap-2 items-start">
        <div>
            <Input name="setting" placeholder="Setting (e.g., Tone)" aria-describedby="setting-error" />
            {formState?.errors?.setting && <p id="setting-error" className="text-xs text-destructive mt-1">{formState.errors.setting[0]}</p>}
        </div>
        <div>
            <Input name="value" placeholder="Value (e.g., Professional)" aria-describedby="value-error" />
            {formState?.errors?.value && <p id="value-error" className="text-xs text-destructive mt-1">{formState.errors.value[0]}</p>}
        </div>
        <SubmitButton />
      </form>
      <div className="space-y-2">
        {preferences.length > 0 ? (
          preferences.map(pref => (
            <div key={pref.id} className="flex items-center justify-between p-2 rounded-lg bg-background hover:bg-secondary/50 transition-colors group">
              <div>
                <span className="font-semibold text-sm">{pref.setting}:</span>
                <span className="text-sm text-muted-foreground ml-2">{pref.value}</span>
              </div>
              <form action={() => deletePreferenceAction(pref.id, projectId)}>
                <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" type="submit">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </form>
            </div>
          ))
        ) : (
          <p className="text-xs text-center text-muted-foreground pt-4">No preferences added yet.</p>
        )}
      </div>
    </div>
  );
}
