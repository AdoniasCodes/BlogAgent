"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useActionState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Project } from "@/lib/types";
import { createProjectAction } from "@/lib/actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import React from 'react';

const initialState = {
  message: null,
  errors: {},
};

export function ProjectSelector({ projects, currentProjectId }: { projects: Project[]; currentProjectId?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [formState, formAction] = React.useActionState(createProjectAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const handleValueChange = (projectId: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('projectId', projectId);
    router.replace(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    if (formState.success === true) {
      toast({
        title: "Success!",
        description: formState.message,
      });
      setOpen(false);
      formRef.current?.reset();
      if (formState.projectId) {
        handleValueChange(formState.projectId);
      }
    } else if (formState.success === false && formState.message) {
      toast({
        variant: "destructive",
        title: "Error",
        description: formState.message,
      });
    }
  }, [formState]);

  return (
    <div className="flex items-center gap-2">
      <Select onValueChange={handleValueChange} value={currentProjectId}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Select a project" />
        </SelectTrigger>
        <SelectContent>
          {projects.map((project) => (
            <SelectItem key={project.id} value={project.id}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="icon" variant="outline"><Plus className="h-4 w-4" /></Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="font-headline">Create New Project</DialogTitle>
            <DialogDescription>
              Give your new content project a name.
            </DialogDescription>
          </DialogHeader>
          <form action={formAction} ref={formRef} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                name="name"
                className="col-span-3"
                aria-describedby="name-error"
              />
            </div>
            {formState?.errors?.name && (
                <p id="name-error" className="text-sm text-destructive col-start-2 col-span-3">
                    {formState.errors.name[0]}
                </p>
            )}
            <DialogFooter>
              <Button type="submit">Create Project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
