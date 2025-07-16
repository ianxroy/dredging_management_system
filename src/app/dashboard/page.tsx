import { StatCard } from '@/components/stat-card';
import { Activity, CheckCircle, Package, Users, FileText, Wrench, PlusCircle, UserCheck, Mail } from 'lucide-react';
import { ProjectsTable } from '@/components/projects-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getProjects, getUsers, getEquipment, getRegistrationRequests, getProjectRequests } from '../actions';

export default async function DashboardPage() {
  const projects = await getProjects();
  const allUsers = await getUsers();
  const allEquipment = await getEquipment();
  const registrationRequests = await getRegistrationRequests();
  const projectRequests = await getProjectRequests();

  const activeProjects = projects.filter(p => p.progressUpdates.some(pu => pu.remarkSubCategory === 'Ongoing Operation') && !p.completionData).length;
  const completedProjects = projects.filter(p => p.completionData).length;
  const pendingRegistrations = registrationRequests.length;
  const pendingProjectRequests = projectRequests.length;
  
  const totalDocuments = projects.reduce((acc, p) => {
    const initialDocs = p.initialDocuments?.length || 0;
    const updateDocs = p.progressUpdates?.filter(u => u.attachmentUrl).length || 0;
    return acc + initialDocs + updateDocs;
  }, 0);


  return (
    <div className='space-y-8'>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Active Projects"
          value={activeProjects.toString()}
          Icon={Activity}
          href="/dashboard/projects"
        />
        <StatCard 
          title="Completed Projects"
          value={completedProjects.toString()}
          Icon={CheckCircle}
          href="/dashboard/projects"
        />
        <StatCard 
          title="Pending Requests"
          value={pendingProjectRequests.toString()}
          Icon={Mail}
          href="/dashboard/requests"
        />
         <StatCard 
          title="Pending Registrations"
          value={pendingRegistrations.toString()}
          Icon={UserCheck}
          href="/dashboard/user-requests"
        />
      </div>

      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">Project Overview</h2>
              <p className="text-muted-foreground">An overview of all dredging projects.</p>
            </div>
          </div>
        
        <Card>
          <CardContent className="p-0">
             <ProjectsTable projects={projects} users={allUsers} userRole="Admin" />
          </CardContent>
        </Card>
      </div>

       <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">System Information</CardTitle>
              <CardDescription>At-a-glance metrics about the system.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <StatCard 
                  title="Registered Users"
                  value={allUsers.length.toString()}
                  Icon={Users}
                  href="/dashboard/users"
                />
                <StatCard 
                  title="Equipment Units"
                  value={allEquipment.length.toString()}
                  Icon={Wrench}
                  href="/dashboard/equipment"
                />
                <StatCard 
                  title="Total Documents"
                  value={totalDocuments.toString()}
                  Icon={FileText}
                  href="/dashboard/projects"
                />
              </div>
            </CardContent>
          </Card>
      </div>
    </div>
  );
}
