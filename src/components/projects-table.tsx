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
import { Eye, FolderSearch, FileText, Edit, CheckCircle } from "lucide-react"
import type { Project, User, UserRole } from "@/lib/types"
import Link from "next/link"
import { UpdateProjectDialog } from "./update-project-dialog"
import { CompleteProjectDialog } from "./complete-project-dialog"

interface ProjectsTableProps {
  projects: Project[];
  users: User[];
  userRole?: UserRole;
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

export function ProjectsTable({ projects, users, userRole = "Admin" }: ProjectsTableProps) {
  const userMap = new Map(users.map(user => [user.id, user.name]));

  const getActionButtons = (project: Project) => {
    const isFacilitator = userRole === 'Facilitator';
    const needsUpdate = !project.dredgingProjectId;
    const projectLink = isFacilitator ? `/facilitator-dashboard/projects/${project.id}` : `/dashboard/projects/${project.id}`;
    const isOngoing = project.progressUpdates?.[project.progressUpdates.length - 1]?.remarkSubCategory === 'Ongoing Operation';
    const isCompleted = project.progressUpdates?.[project.progressUpdates.length - 1]?.remarkSubCategory === 'Completed';

    if (isFacilitator && needsUpdate) {
        return (
            <UpdateProjectDialog project={project}>
                <Edit className="mr-2 h-4 w-4" />
                Update
            </UpdateProjectDialog>
        );
    }
    
    if (isFacilitator && isOngoing) {
      return (
        <div className="flex gap-2 justify-center">
           <Button variant="outline" size="sm" asChild>
              <Link href={projectLink}>
                  <Eye className="mr-2 h-4 w-4" />
                  View
              </Link>
          </Button>
          <CompleteProjectDialog project={project}>
            <CheckCircle className="mr-2 h-4 w-4" />
            Complete
          </CompleteProjectDialog>
        </div>
      );
    }
    
    if (isCompleted) {
        return (
             <Button variant="outline" size="sm" asChild>
                <Link href={projectLink}>
                    <Eye className="mr-2 h-4 w-4" />
                    View
                </Link>
            </Button>
        )
    }

    return (
      <Button variant="outline" size="sm" asChild>
          <Link href={projectLink}>
              <Eye className="mr-2 h-4 w-4" />
              View
          </Link>
      </Button>
    );
  }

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
            <TableHead className="text-center">Documents</TableHead>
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
                  <TableCell className="text-right">{project.targetVolume > 0 ? project.targetVolume.toLocaleString() : 'N/A'}</TableCell>
                   <TableCell className="text-center">
                    <Button variant="ghost" size="sm">
                      <FileText className="mr-2 h-4 w-4" />
                      Documents
                    </Button>
                  </TableCell>
                  <TableCell className="text-center">
                     {getActionButtons(project)}
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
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
