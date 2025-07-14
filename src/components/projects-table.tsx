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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, FileText, Eye, FolderSearch } from "lucide-react"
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
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length > 0 ? (
            projects.map((project) => {
              const latestUpdate = project.progressUpdates[project.progressUpdates.length - 1];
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
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/projects/${project.id}`}><Eye className="mr-2 h-4 w-4" />View/Update</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />View Documents</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
