import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, FolderSearch, FileText } from "lucide-react"
import type { Project, User } from "@/lib/types"
import Link from "next/link"

interface ProjectsTableProps {
  projects: Project[];
  users: User[];
}

const getStatusVariant = (status?: string) => {
  switch (status) {
    case "Ongoing Operation":
      return "default";
    case "Completed":
      return "secondary";
    case "Pending Mobilization":
    case "Pending Operation":
    case "For Funding":
      return "outline";
    case "Cancelled":
    case "Rejected":
      return "destructive";
    default:
      return "outline";
  }
}

export function ProjectsTable({ projects, users }: ProjectsTableProps) {
  const userMap = new Map(users.map(user => [user.id, user.name]));

  return (
    <div className="rounded-lg border shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Facilitator</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Target Volume (m³)</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length > 0 ? (
            projects.map((project) => {
              const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
              return (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell className="text-muted-foreground">{project.location}</TableCell>
                  <TableCell>{userMap.get(project.facilitatorId) || 'Unassigned'}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(latestUpdate?.remarkSubCategory)}>
                      {latestUpdate?.remarkSubCategory || 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{project.targetVolume.toLocaleString()}</TableCell>
                  <TableCell className="text-center">
                     <div className="flex items-center justify-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                           <Link href={`/dashboard/projects/${project.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                           </Link>
                        </Button>
                        <Button variant="ghost" size="sm">
                            <FileText className="mr-2 h-4 w-4" />
                            Documents
                        </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                <div className="flex justify-center items-center gap-2">
                  <FolderSearch className="h-5 w-5" />
                  No projects found.
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

    