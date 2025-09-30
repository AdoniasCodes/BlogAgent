import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PreferencesManager } from "./preferences-manager";
import { KeywordsManager } from "./keywords-manager";
import type { Preference, Keyword } from "@/lib/types";
import { Settings, KeyRound, LayoutGrid } from "lucide-react";

export function DataManagement({
  projectId,
  preferences,
  keywords,
}: {
  projectId: string;
  preferences: Preference[];
  keywords: Keyword[];
}) {
  return (
    <Card>
       <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <LayoutGrid className="text-primary"/>
            Project Configuration
        </CardTitle>
        <CardDescription>Manage your project's content preferences and SEO keywords.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="preferences">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="preferences"><Settings className="mr-2"/>Preferences</TabsTrigger>
            <TabsTrigger value="keywords"><KeyRound className="mr-2"/>Keywords</TabsTrigger>
          </TabsList>
          <TabsContent value="preferences" className="mt-4">
            <PreferencesManager projectId={projectId} preferences={preferences} />
          </TabsContent>
          <TabsContent value="keywords" className="mt-4">
            <KeywordsManager projectId={projectId} keywords={keywords} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
