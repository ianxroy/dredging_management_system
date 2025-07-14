
'use client';

import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { Project, ExcelTemplate } from '@/lib/types';
import { format } from 'date-fns';
import { getExcelTemplate } from '@/app/actions';

interface ProjectExporterProps {
  project: Project;
}

export function ProjectExporter({ project }: ProjectExporterProps) {
  const [template, setTemplate] = useState<ExcelTemplate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      const fetchedTemplate = await getExcelTemplate();
      setTemplate(fetchedTemplate);
      setLoading(false);
    };
    fetchTemplate();
  }, []);

  const handleExport = () => {
    if (!template) {
        alert("Excel template configuration is not loaded yet.");
        return;
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([[]]);

    // --- Column Widths ---
    ws['!cols'] = [
        { wch: 12 }, // A - Date
        { wch: 15 }, // B - Dredging Hours
        { wch: 15 }, // C - Hourmeter Reading
        { wch: 10 }, // D - Cut Depth
        { wch: 10 }, // E - Cut Advance
        { wch: 10 }, // F - Cut Width
        { wch: 18 }, // G - Volume Dredged
        { wch: 18 }, // H - Fuel Consumed Dredge
        { wch: 18 }, // I - Fuel Consumed Support
        { wch: 15 }, // J - Issuance No.
        { wch: 15 }, // K - Issuance (L)
        { wch: 20 }, // L - Balance in Stock
        { wch: 15 }, // M - Total Stock
        { wch: 12 }, // N - Fuel Cost
        { wch: 30 }, // O - Activities Performed
    ];

    if (!ws['!merges']) ws['!merges'] = [];

    // --- Helper function to add data to a cell ---
    const addCell = (cell: string | undefined, value: any) => {
      if (cell && value !== undefined && value !== null) {
        XLSX.utils.sheet_add_aoa(ws, [[value]], { origin: cell });
      }
    };
    
    // --- Static Headers ---
    addCell('O1', 'BOE-15426-01-Rev001');
    addCell('A2', 'Republic of the Philippines');
    addCell('A3', 'DEPARTMENT OF PUBLIC WORKS AND HIGHWAYS');
    addCell(template.Office, project.office || '[OFFICE]');
    addCell('A5', 'REGION NO.');
    addCell('A7', 'DAILY DREDGING OPERATIONS LOG');

    // --- Dynamic Project Details ---
    const completionData = project.completionData;
    const periodCovered = completionData 
        ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
        : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;
    addCell('A8', `Period Covered: ${periodCovered}`);
    
    addCell(template.ProjectName, project.name);
    addCell(template.DredgeDpcn, project.equipment?.[0]);
    
    const equipmentType = 'N/A'; // This field is not in the project model
    addCell(template.EquipmentType, equipmentType);

    addCell(template.ProjectLocation, project.location);
    addCell(template.FinalHourmeterReading, completionData?.finalHourmeterReading);
    addCell(template.TotalHoursOperated, completionData?.totalHoursOperated);

    addCell(template.DredgingProjectId, project.dredgingProjectId);
    addCell(template.DurationDays, project.durationDays);
    const daysOperated = completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A';
    addCell(template.DaysOperated, daysOperated);
    addCell(template.EccCncNumber, project.eccCncNumber);

    const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
    addCell(template.TargetVolume, project.targetVolume);
    addCell(template.TotalVolumeDredged, totalVolumeDredged);
    addCell(template.StartDate, format(new Date(project.startDate), 'MM/dd/yyyy'));

    addCell(template.FundingSource, project.fundingSource);
    addCell(template.ProjectCost, project.projectCost);
    addCell(template.SupportEquipment, project.equipment.slice(1).join(', '));

    // --- Main Log Table ---
    const logStartRow = parseInt(template.ProgressUpdatesTableStartRow || '19', 10) - 1;
    const logHeader1 = ['Date', 'Dredging Hours (hh:mm)', 'Hourmeter Reading', 'Cut', null, null, 'Volume Dredged (cu.m.)', 'Fuel Consumed Dredge (L)', 'Fuel Consumed Support (L)', 'Fuel Delivery and Issuance Log', null, null, null, 'Fuel Cost', 'Activities Performed'];
    const logHeader2 = [null, null, null, 'Depth', 'Advance', 'Width', null, null, null, 'Issuance No.', 'Issuance (L)', 'Balance in Stock (L)', 'Total Stock (L)'];
    XLSX.utils.sheet_add_aoa(ws, [logHeader1], { origin: `A${logStartRow}`});
    XLSX.utils.sheet_add_aoa(ws, [logHeader2], { origin: `D${logStartRow + 1}`});
    ws['!merges'].push({ s: { r: logStartRow -1, c: 3 }, e: { r: logStartRow - 1, c: 5 } }); 
    ws['!merges'].push({ s: { r: logStartRow - 1, c: 9 }, e: { r: logStartRow - 1, c: 12 } }); 
    
    const progressUpdatesData = project.progressUpdates.map(update => [
        format(new Date(update.date), 'MM/dd/yyyy'),
        update.dredgingHours,
        update.hourMeterReading,
        update.cutDepth,
        update.cutAdvance,
        update.cutWidth,
        update.volumeDredged,
        update.fuelConsumedDredge,
        update.fuelConsumedSupport,
        update.fuelIssuanceNo,
        update.fuelIssuanceLitres,
        update.fuelBalanceInStock,
        update.fuelTotalStock,
        update.fuelCost,
        update.activitiesPerformed,
    ]);
    XLSX.utils.sheet_add_aoa(ws, progressUpdatesData, { origin: `A${logStartRow + 2}`});

    // --- Signatories ---
    const lastRow = (logStartRow + 2 + progressUpdatesData.length + 2);
    addCell(`A${lastRow}`, 'Prepared by:');
    addCell(`I${lastRow}`, 'Submitted by:');
    addCell(template.ProjectEngineer, project.projectEngineer);
    addCell(`A${lastRow + 4}`, 'Dredge Master II/Engineer II');
    addCell(template.DredgeMaster, project.dredgeMaster);
    addCell(`I${lastRow + 4}`, 'Dredge Master III');
    
    // For now, this exporter only handles the first page of the log.
    // A more complex implementation would be needed for multi-page exports.

    XLSX.utils.book_append_sheet(wb, ws, 'Daily Log');
    const fileName = `${project.dredgingProjectId || 'Project'}_Daily_Log.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  if (loading) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading...
      </Button>
    )
  }

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="mr-2 h-4 w-4" />
      Export
    </Button>
  );
}
