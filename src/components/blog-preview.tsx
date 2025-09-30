"use client";

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Blog } from "@/lib/types";
import { Copy, Check } from "lucide-react";

export function BlogPreview({ blog, children }: { blog: Blog, children: React.ReactNode }) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(blog.content_md);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl w-full h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline">{blog.title}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 -mx-6 px-6">
          <pre className="text-sm whitespace-pre-wrap font-body bg-secondary/50 p-4 rounded-md">
            {blog.content_md}
          </pre>
        </ScrollArea>
        <DialogFooter>
          <Button onClick={handleCopy} variant="outline">
            {isCopied ? <Check className="mr-2" /> : <Copy className="mr-2" />}
            {isCopied ? "Copied!" : "Copy Markdown"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
