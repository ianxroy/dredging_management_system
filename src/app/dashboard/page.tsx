import { StatCard } from '@/components/stat-card';
import { projects, users } from '@/lib/data';
import type { Project } from '@/lib/types';
import { Activity, CheckCircle, Package, Users } from 'lucide-react';

export default function DashboardPage() {
  const totalProjects = projects.length;
  const ongoingProjects = projects.filter(p => p.progressUpdates[p.progressUpdates.length-1]?.remarkSubCategory === 'Ongoing Operation').length;
  const completedProjects = projects.filter(p => p.progressUpdates[p.progressUpdates.length-1]?.remarkSubCategory === 'Completed').length;
  const totalFacilitators = users.filter(u => u.role === 'Facilitator').length;
  
  // Mock logged-in user (Admin)
  const user = users[0];

  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight font-headline">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard 
          title="Total Projects"
          value={totalProjects.toString()}
          description="All projects in the system"
          Icon={Package}
        />
        <StatCard 
          title="Ongoing Projects"
          value={ongoingProjects.toString()}
          description="Projects with active operations"
          Icon={Activity}
        />
        <StatCard 
          title="Completed Projects"
          value={completedProjects.toString()}
          description="Successfully finished projects"
          Icon={CheckCircle}
        />
        <StatCard 
          title="Facilitators"
          value={totalFacilitators.toString()}
          description="Active facilitators managing projects"
          Icon={Users}
        />
      </div>
    </>
  );
}
