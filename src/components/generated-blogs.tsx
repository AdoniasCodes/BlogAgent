"use client";

import { useState } from 'react';
import type { Blog } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BlogPreview } from './blog-preview';
import { FileText, Filter } from 'lucide-react';

type FunnelStage = 'ALL' | 'TOFU' | 'MOFU' | 'BOFU';

const funnelStageColors: Record<string, string> = {
    TOFU: 'bg-green-500 hover:bg-green-600',
    MOFU: 'bg-yellow-500 hover:bg-yellow-600',
    BOFU: 'bg-red-500 hover:bg-red-600',
};

export function GeneratedBlogs({ blogs }: { blogs: Blog[] }) {
  const [filter, setFilter] = useState<FunnelStage>('ALL');

  const filteredBlogs = blogs.filter(blog => filter === 'ALL' || blog.funnel_stage === filter);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <FileText className="text-primary"/>
            Generated Blogs
        </CardTitle>
        <CardDescription>View, filter, and preview your generated content.</CardDescription>
        <div className="flex items-center gap-2 pt-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            {(['ALL', 'TOFU', 'MOFU', 'BOFU'] as FunnelStage[]).map(stage => (
                <Button
                    key={stage}
                    variant={filter === stage ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilter(stage)}
                    className="text-xs h-7"
                >
                    {stage}
                </Button>
            ))}
        </div>
      </CardHeader>
      <CardContent>
        {filteredBlogs.length > 0 ? (
          <ul className="space-y-3">
            {filteredBlogs.map(blog => (
              <li key={blog.id} className="flex items-center justify-between p-3 rounded-lg bg-background hover:bg-secondary/50 transition-colors">
                <div className="flex-1 overflow-hidden mr-4">
                  <p className="font-medium truncate">{blog.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {blog.created_at.toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge className={`text-white ${funnelStageColors[blog.funnel_stage]}`}>
                        {blog.funnel_stage}
                    </Badge>
                    <BlogPreview blog={blog}>
                        <Button variant="outline" size="sm">View</Button>
                    </BlogPreview>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>No blogs generated yet.</p>
            {filter !== 'ALL' && <p className="text-xs">Try a different filter.</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
