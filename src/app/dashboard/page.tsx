import { StatCard } from '@/components/stat-card';
import { projects, users as mockUsers } from '@/lib/data';
import { Activity, CheckCircle, Package, Users, FileText, Wrench, PlusCircle } from 'lucide-react';
import { ProjectsTable } from '@/components/projects-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const totalProjects = projects.length;
  const ongoingProjects = projects.filter(p => p.progressUpdates[p.progressUpdates.length-1]?.remarkSubCategory === 'Ongoing Operation').length;
  const totalUsers = mockUsers.length;
  const totalEquipment = projects.reduce((acc, p) => acc + p.equipment.length, 0);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard 
          title="Active Projects"
          value={totalProjects.toString()}
          Icon={Package}
        />
        <StatCard 
          title="Registered Users"
          value={totalUsers.toString()}
          Icon={Users}
        />
        <StatCard 
          title="Equipment Units"
          value={totalEquipment.toString()}
          Icon={Wrench}
        />
        <StatCard 
          title="Documents"
          value={"0"}
          Icon={FileText}
        />
      </div>

      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">Project Overview</h2>
              <p className="text-muted-foreground">An overview of all dredging projects.</p>
            </div>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Project
            </Button>
          </div>
        
        <Card>
          <CardContent className="p-0">
             <ProjectsTable projects={projects} users={mockUsers} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
