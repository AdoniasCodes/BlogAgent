import { MainHeader } from "@/components/main-header";
import { DataManagement } from "@/components/data-management";
import { ContentGenerator } from "@/components/content-generator";
import { IdeasManager } from "@/components/data-management/ideas-manager";
import { GeneratedBlogs } from "@/components/generated-blogs";
import { getProjects, getProject, getPreferences, getKeywords, getIdeas, getBlogs } from "@/lib/data";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default async function Home({ searchParams }: { searchParams: { projectId?: string; } }) {
  const projects = await getProjects();
  const currentProjectId = searchParams.projectId || projects[0]?.id;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <MainHeader projects={projects} currentProjectId={currentProjectId} />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <Suspense fallback={<DashboardSkeleton />} key={currentProjectId}>
          <DashboardContent projectId={currentProjectId} />
        </Suspense>
      </main>
    </div>
  );
}

async function DashboardContent({ projectId }: { projectId: string | undefined }) {
  if (!projectId) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-headline">Welcome to ContentFlow AI</h2>
          <p className="mt-2 text-muted-foreground">Create a project to get started.</p>
        </div>
      </div>
    );
  }

  const [project, preferences, keywords, ideas, blogs] = await Promise.all([
    getProject(projectId),
    getPreferences(projectId),
    getKeywords(projectId),
    getIdeas(projectId),
    getBlogs(projectId),
  ]);

  if (!project) {
    return (
       <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-headline text-destructive">Project not found</h2>
          <p className="mt-2 text-muted-foreground">Please select a valid project.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:gap-8 grid-cols-1 lg:grid-cols-3 xl:grid-cols-5">
      <div className="space-y-6 md:space-y-8 lg:col-span-2 xl:col-span-3">
        <DataManagement
          projectId={project.id}
          preferences={preferences}
          keywords={keywords}
        />
        <ContentGenerator projectId={project.id} ideas={ideas} />
      </div>
      <div className="space-y-6 md:space-y-8 lg:col-span-1 xl:col-span-2">
        <IdeasManager projectId={project.id} ideas={ideas} />
        <GeneratedBlogs blogs={blogs} />
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-6 md:gap-8 grid-cols-1 lg:grid-cols-3 xl:grid-cols-5">
      <div className="space-y-6 md:space-y-8 lg:col-span-2 xl:col-span-3">
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className="space-y-6 md:space-y-8 lg:col-span-1 xl:col-span-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  )
}

function CardSkeleton() {
  return (
    <div className="p-4 border rounded-lg shadow-sm bg-card">
      <Skeleton className="h-8 w-1/2 mb-4" />
      <Skeleton className="h-6 w-full mb-2" />
      <Skeleton className="h-6 w-3/4" />
    </div>
  )
}
