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
  users?: User[];
  userRole?: UserRole;
}

const getStatusVariant = (status?: string): "destructive" | "secondary" | "default" | "outline" => {
  switch (status) {
    case 'Completed':
      return 'secondary';
    case 'Cancelled':
    case 'Rejected':
    case 'Not feasible':
      return 'destructive';
    case 'Ongoing Operation':
      return 'default';
    default:
      return 'outline';
  }
};


export function ProjectsTable({ projects, users, userRole = "Admin" }: ProjectsTableProps) {
  const userMap = users ? new Map(users.map(user => [user.id, user.name])) : new Map();

  const getActionButtons = (project: Project) => {
    const isFacilitator = userRole === 'Facilitator';
    const isAdmin = userRole === 'Admin';
    const isLgu = userRole === 'LGU';
    
    const needsUpdate = !project.dredgingProjectId;
    const projectLink = isFacilitator 
      ? `/facilitator-dashboard/projects/${project.id}` 
      : isAdmin 
      ? `/dashboard/projects/${project.id}`
      : `/lgu-dashboard/projects/${project.id}`;

    const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
    const isOngoing = latestUpdate?.remarkSubCategory === 'Ongoing Operation';
    const isCompleted = latestUpdate?.remarkSubCategory === 'Completed';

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
    
    if (isFacilitator && !isCompleted) {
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
    
    if (isCompleted && (isAdmin || isFacilitator || isLgu)) {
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
            {userRole !== 'Facilitator' && <TableHead>Facilitator</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Target Volume (m³)</TableHead>
            {userRole === 'Admin' && <TableHead className="text-center">Documents</TableHead>}
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length > 0 ? (
            projects.map((project) => {
              const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
              const docLink = userRole === 'Admin' ? `/dashboard/projects/${project.id}/documents` : '#';
              return (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.name}</TableCell>
                  <TableCell className="text-muted-foreground">{project.location}</TableCell>
                  {userRole !== 'Facilitator' && <TableCell>{userMap.get(project.facilitatorId) || 'Unassigned'}</TableCell>}
                  <TableCell>
                    <Badge variant={getStatusVariant(latestUpdate?.remarkSubCategory)}>
                      {latestUpdate?.remarkSubCategory || 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{project.targetVolume > 0 ? project.targetVolume.toLocaleString() : 'N/A'}</TableCell>
                   {userRole === 'Admin' && (
                     <TableCell className="text-center">
                        <Button variant="ghost" size="sm" asChild disabled={userRole !== 'Admin'}>
                          <Link href={docLink}>
                            <FileText className="mr-2 h-4 w-4" />
                            Documents
                          </Link>
                        </Button>
                      </TableCell>
                   )}
                  <TableCell className="text-center">
                     {getActionButtons(project)}
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={userRole === 'Facilitator' ? 6 : 7} className="h-24 text-center text-muted-foreground">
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
