'use client';

import React from 'react';
import * as XLSX from 'xlsx';
import { Button } from './ui/button';
import { Download } from 'lucide-react';
import type { Project } from '@/lib/types';
import { format } from 'date-fns';

interface ProjectExporterProps {
  project: Project;
}

export function ProjectExporter({ project }: ProjectExporterProps) {
  const handleExport = () => {
    // 1. Create a new workbook
    const wb = XLSX.utils.book_new();

    // 2. Project Details Sheet
    const projectDetailsData = [
      ['Project Name', project.name],
      ['Dredging Project ID', project.dredgingProjectId],
      ['Location', project.location],
      ['Coordinates', project.coordinates],
      ['Office', project.office],
      ['Dredge Master', project.dredgeMaster],
      ['Project Engineer', project.projectEngineer],
      ['Start Date', format(new Date(project.startDate), 'PPP')],
      ['Duration (days)', project.durationDays],
      ['Target Volume (m³)', project.targetVolume],
      ['Project Cost (PHP)', project.projectCost],
      ['Funding Source', project.fundingSource],
      ['ECC/CNC No.', project.eccCncNumber],
      ['Equipment', project.equipment.join(', ')],
    ];
    const ws_details = XLSX.utils.aoa_to_sheet(projectDetailsData);
    XLSX.utils.book_append_sheet(wb, ws_details, 'Project Details');

    // 3. Progress Updates Sheet
    const progressUpdatesData = project.progressUpdates.map(update => ({
      Date: format(new Date(update.date), 'yyyy-MM-dd'),
      'Activities Performed': update.activitiesPerformed,
      'Status': update.remarkSubCategory,
      'Dredging Hours': update.dredgingHours,
      'Hour Meter Reading': update.hourMeterReading,
      'Volume Dredged (m³)': update.volumeDredged,
      'Cut Depth (m)': update.cutDepth,
      'Cut Advance (m)': update.cutAdvance,
      'Cut Width (m)': update.cutWidth,
      'Fuel Consumed - Dredge (L)': update.fuelConsumedDredge,
      'Fuel Consumed - Support (L)': update.fuelConsumedSupport,
      'Fuel Cost (PHP)': update.fuelCost,
      'Fuel Issuance No.': update.fuelIssuanceNo,
      'Fuel Issued (L)': update.fuelIssuanceLitres,
      'Fuel Balance (L)': update.fuelBalanceInStock,
      'Fuel Total Stock (L)': update.fuelTotalStock,
    }));
    const ws_progress = XLSX.utils.json_to_sheet(progressUpdatesData);
    XLSX.utils.book_append_sheet(wb, ws_progress, 'Progress Updates');

    // 4. Materials Sheet
    const allMaterials = project.progressUpdates.flatMap(u => u.materials || []);
    const materialsData = allMaterials.map(mat => ({
        'Date Delivered': format(new Date(mat.dateDelivered), 'yyyy-MM-dd'),
        'Description': mat.description,
        'Quantity': mat.quantity,
        'Unit': mat.unit,
        'Cost (PHP)': mat.cost,
    }));
    if (materialsData.length > 0) {
        const ws_materials = XLSX.utils.json_to_sheet(materialsData);
        XLSX.utils.book_append_sheet(wb, ws_materials, 'Materials Supplied');
    }

    // 5. Crew Sheet
    if (project.crew.length > 0) {
        const crewData = project.crew.map(c => ({
            Name: c.name,
            Position: c.position,
            'Rate (PHP)': c.rate,
            'Days': c.days,
            'Cost (PHP)': c.cost,
        }));
        const ws_crew = XLSX.utils.json_to_sheet(crewData);
        XLSX.utils.book_append_sheet(wb, ws_crew, 'Crew Costs');
    }

    // 6. Completion Data Sheet
    if (project.completionData) {
        const completionDetailsData = [
            ['Completion Date', format(new Date(project.completionData.completionDate), 'PPP')],
            ['Final Hourmeter Reading', project.completionData.finalHourmeterReading],
            ['Total Hours Operated', project.completionData.totalHoursOperated],
        ];
        const ws_completion = XLSX.utils.aoa_to_sheet(completionDetailsData);
        XLSX.utils.book_append_sheet(wb, ws_completion, 'Completion Summary');
    }

    // 7. Write and Download
    const fileName = `${project.name.replace(/ /g, '_')}_Export.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="mr-2 h-4 w-4" />
      Export
    </Button>
  );
}
