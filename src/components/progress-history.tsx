import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Project, User } from "@/lib/types";
import { Badge } from "./ui/badge";

interface ProgressHistoryProps {
  project: Project;
  userMap: Map<string, User>;
}

export function ProgressHistory({ project, userMap }: ProgressHistoryProps) {
  const sortedUpdates = [...project.progressUpdates].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Progress History</CardTitle>
        <CardDescription>
          Recent updates for {project.name}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {sortedUpdates.map((update) => {
            const author = userMap.get(update.authorId);
            const authorInitials = author?.name.split(' ').map(n => n[0]).join('') || 'U';

            return (
              <div key={update.id} className="flex gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={author?.avatar} />
                  <AvatarFallback>{authorInitials}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">
                      {author?.name || 'Unknown User'}
                    </p>
                    <time className="text-sm text-muted-foreground">
                      {new Date(update.date).toLocaleDateString()}
                    </time>
                  </div>
                  <div className="my-2">
                    <Badge variant="secondary">{update.remarkCategory}</Badge>
                    <span className="mx-1">&rarr;</span>
                    <Badge>{update.remarkSubCategory}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground p-3 bg-secondary/30 rounded-md border border-secondary">
                    {update.notes}
                  </p>
                  <div className="text-xs text-muted-foreground mt-2 grid grid-cols-2 gap-2">
                      <span><strong>Volume:</strong> {update.volume.toLocaleString()} m³</span>
                      <span><strong>Coords:</strong> {update.coordinates}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
