import { ProjectSelector } from "./project-selector";
import { ContentFlowLogo } from "./content-flow-logo";
import type { Project } from "@/lib/types";

export function MainHeader({ projects, currentProjectId }: { projects: Project[]; currentProjectId?: string }) {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 border-b md:px-8 bg-background/80 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <ContentFlowLogo className="h-5 w-auto text-primary" />
      </div>
      <div className="flex items-center gap-4">
        <ProjectSelector projects={projects} currentProjectId={currentProjectId} />
      </div>
    </header>
  );
}
