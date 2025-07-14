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
    // 1. Create a new workbook and a new worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([[]]); // Start with an empty sheet

    // --- Helper for merging cells ---
    if (!ws['!merges']) ws['!merges'] = [];

    // --- Static Headers ---
    XLSX.utils.sheet_add_aoa(ws, [['BOE-15426-01-Rev001']], { origin: 'N1'});
    XLSX.utils.sheet_add_aoa(ws, [['Republic of the Philippines']], { origin: 'A2' });
    XLSX.utils.sheet_add_aoa(ws, [['DEPARTMENT OF PUBLIC WORKS AND HIGHWAYS']], { origin: 'A3'});
    XLSX.utils.sheet_add_aoa(ws, [[project.office || '[OFFICE]']], { origin: 'A4' });
    XLSX.utils.sheet_add_aoa(ws, [['REGION NO.']], { origin: 'A5' });
    XLSX.utils.sheet_add_aoa(ws, [['DAILY DREDGING OPERATIONS LOG']], { origin: 'A7'});

    // --- Dynamic Project Details ---
    const completionData = project.completionData;
    const periodCovered = completionData 
        ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
        : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;

    XLSX.utils.sheet_add_aoa(ws, [[`Period Covered: ${periodCovered}`]], { origin: 'A8'});
    
    const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
    
    // Row 10
    XLSX.utils.sheet_add_aoa(ws, [['Project Name:', null, project.name]], {origin: 'A10'});
    XLSX.utils.sheet_add_aoa(ws, [['Dredge DPCN:', null, project.equipment?.[0]]], {origin: 'J10'});
    XLSX.utils.sheet_add_aoa(ws, [['Equipment Type:', null, 'N/A']], {origin: 'N10'}); // equipment type not in model

    // Row 11
    XLSX.utils.sheet_add_aoa(ws, [['Project Location:', null, project.location]], {origin: 'A11'});
    XLSX.utils.sheet_add_aoa(ws, [['Hourmeter Reading:', null, completionData?.finalHourmeterReading]], {origin: 'J11'});
    XLSX.utils.sheet_add_aoa(ws, [['No. of Hours Operated:', null, completionData?.totalHoursOperated]], {origin: 'N11'});

    // Row 12
    XLSX.utils.sheet_add_aoa(ws, [['Dredging Project ID:', null, project.dredgingProjectId]], {origin: 'A12'});
    XLSX.utils.sheet_add_aoa(ws, [['Project Duration days:', null, project.durationDays]], {origin: 'E12'});
    XLSX.utils.sheet_add_aoa(ws, [['No. of Days Operated:', null, completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A' ]], {origin: 'G12'});
    XLSX.utils.sheet_add_aoa(ws, [['ECC/CNC No.:', null, project.eccCncNumber]], {origin: 'K12'});

    // Row 13
    const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
    XLSX.utils.sheet_add_aoa(ws, [['Target Volume (cu.m):', null, project.targetVolume]], {origin: 'A13'});
    XLSX.utils.sheet_add_aoa(ws, [['Total Volume Dredged:', null, totalVolumeDredged]], {origin: 'E13'});
    XLSX.utils.sheet_add_aoa(ws, [['Date Started:', null, format(new Date(project.startDate), 'MM/dd/yyyy')]], {origin: 'J13'});

    // Row 14
    XLSX.utils.sheet_add_aoa(ws, [['Funding Source:', null, project.fundingSource]], {origin: 'A14'});
    XLSX.utils.sheet_add_aoa(ws, [['Project Cost:', null, project.projectCost]], {origin: 'E14'});
    XLSX.utils.sheet_add_aoa(ws, [['Support Equipment (DPCN) Used:', null, project.equipment.slice(1).join(', ')]], {origin: 'I14'});

    // --- Main Log Table Headers (Page 1) ---
    const logHeader1 = ['Date', 'Dredging Hours (hh:mm)', 'Hourmeter Reading', 'Cut', null, null, 'Volume Dredged (cu.m.)', 'Fuel Consumed Dredge (L)', 'Fuel Consumed Support (L)', 'Fuel Delivery and Issuance Log', null, null, null, 'Fuel Cost', 'Activities Performed'];
    const logHeader2 = [null, null, null, 'Depth', 'Advance', 'Width', null, null, null, 'Issuance No.', 'Issuance (L)', 'Balance in Stock (L)', 'Total Stock (L)'];
    XLSX.utils.sheet_add_aoa(ws, [logHeader1], { origin: 'A17'});
    XLSX.utils.sheet_add_aoa(ws, [logHeader2], { origin: 'A18'});
    ws['!merges'].push({ s: { r: 16, c: 3 }, e: { r: 16, c: 5 } }); // Merge "Cut"
    ws['!merges'].push({ s: { r: 16, c: 9 }, e: { r: 16, c: 12 } }); // Merge "Fuel Delivery..."
    
    // --- Main Log Table Data ---
    const progressUpdatesData = project.progressUpdates.slice(0, 16).map(update => [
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
    XLSX.utils.sheet_add_aoa(ws, progressUpdatesData, { origin: 'A19'});

    // --- Signatories Page 1 ---
    XLSX.utils.sheet_add_aoa(ws, [['Prepared by:']], { origin: 'A36'});
    XLSX.utils.sheet_add_aoa(ws, [['Submitted by:']], { origin: 'I36'});
    XLSX.utils.sheet_add_aoa(ws, [[project.projectEngineer]], { origin: 'A39'});
    XLSX.utils.sheet_add_aoa(ws, [['Dredge Master II/Engineer II']], { origin: 'A40'});
    XLSX.utils.sheet_add_aoa(ws, [[project.dredgeMaster]], { origin: 'I39'});
    XLSX.utils.sheet_add_aoa(ws, [['Dredge Master III']], { origin: 'I40'});
    
    
    // --- PAGE 2 ---
    let currentPage2Row = 41;

    // --- Page 2 Headers ---
    XLSX.utils.sheet_add_aoa(ws, [['BOE-15426-01-Rev001']], { origin: `N${currentPage2Row++}`});
    XLSX.utils.sheet_add_aoa(ws, [['Republic of the Philippines']], { origin: `A${currentPage2Row++}` });
    XLSX.utils.sheet_add_aoa(ws, [['DEPARTMENT OF PUBLIC WORKS AND HIGHWAYS']], { origin: `A${currentPage2Row++}`});
    XLSX.utils.sheet_add_aoa(ws, [[project.office || '[OFFICE]']], { origin: `A${currentPage2Row++}` });
    XLSX.utils.sheet_add_aoa(ws, [['REGION NO.']], { origin: `A${currentPage2Row++}` });
    currentPage2Row++; // Skip row
    XLSX.utils.sheet_add_aoa(ws, [['DAILY DREDGING OPERATIONS LOG']], { origin: `A${currentPage2Row++}`});
    XLSX.utils.sheet_add_aoa(ws, [[`Period Covered: ${periodCovered}`]], { origin: `A${currentPage2Row++}`});
    currentPage2Row += 2; // Skip rows

    // --- Page 2 Log Table Headers ---
    XLSX.utils.sheet_add_aoa(ws, [logHeader1], { origin: `A${currentPage2Row++}`});
    XLSX.utils.sheet_add_aoa(ws, [logHeader2], { origin: `A${currentPage2Row++}`});
    ws['!merges'].push({ s: { r: 51, c: 3 }, e: { r: 51, c: 5 } }); 
    ws['!merges'].push({ s: { r: 51, c: 9 }, e: { r: 51, c: 12 } });

    // --- Page 2 Log Table Data ---
     const progressUpdatesDataP2 = project.progressUpdates.slice(16).map(update => [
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
     XLSX.utils.sheet_add_aoa(ws, progressUpdatesDataP2, { origin: `A${currentPage2Row++}`});
    
     currentPage2Row += (10 - progressUpdatesDataP2.length); // Move to end of table section

    // --- Crew and Materials ---
    currentPage2Row += 2;
    XLSX.utils.sheet_add_aoa(ws, [['Crew Members:', null, null, null, null, null, null, 'Other Materials Supplied:']], { origin: `A${currentPage2Row}`});
    currentPage2Row++;
    XLSX.utils.sheet_add_aoa(ws, [['Name', null, 'Position', null, 'Rate', 'Days', 'Cost', null, 'Qty', 'Unit', 'Item Description', null, 'Cost', 'Date Delivered']], { origin: `A${currentPage2Row}`});
    
    // Data
    const crewData = project.crew.map(c => [c.name, null, c.position, null, c.rate, c.days, c.cost]);
    const allMaterials = project.progressUpdates.flatMap(u => u.materials || []);
    const materialsData = allMaterials.map(mat => [mat.quantity, mat.unit, mat.description, null, mat.cost, format(new Date(mat.dateDelivered), 'MM/dd/yyyy')]);

    const maxRows = Math.max(crewData.length, materialsData.length, 5);
    for(let i = 0; i < maxRows; i++) {
        currentPage2Row++;
        if (crewData[i]) XLSX.utils.sheet_add_aoa(ws, [crewData[i]], { origin: `A${currentPage2Row}`});
        if (materialsData[i]) XLSX.utils.sheet_add_aoa(ws, [materialsData[i]], { origin: `I${currentPage2Row}`});
    }
    
    // Totals
    const totalCrewCost = project.crew.reduce((acc, c) => acc + (c.cost || 0), 0);
    const totalMaterialCost = allMaterials.reduce((acc, m) => acc + (m.cost || 0), 0);
    currentPage2Row++;
    XLSX.utils.sheet_add_aoa(ws, [['*** Charged to EAO **', null, null, null, null, 'Total:', totalCrewCost]], { origin: `A${currentPage2Row}`});
    XLSX.utils.sheet_add_aoa(ws, [['*** Charged to PO ***', null, 'Total:', totalMaterialCost]], { origin: `I${currentPage2Row}`});

    // --- Final Signatories ---
    currentPage2Row += 5;
    XLSX.utils.sheet_add_aoa(ws, [['Prepared by:']], { origin: `A${currentPage2Row}`});
    XLSX.utils.sheet_add_aoa(ws, [['Submitted by:']], { origin: `I${currentPage2Row}`});
    currentPage2Row += 3;
    XLSX.utils.sheet_add_aoa(ws, [[project.projectEngineer]], { origin: `A${currentPage2Row}`});
    XLSX.utils.sheet_add_aoa(ws, [[project.dredgeMaster]], { origin: `I${currentPage2Row}`});
    currentPage2Row++;
    XLSX.utils.sheet_add_aoa(ws, [['Dredge Master II/Engineer II']], { origin: `A${currentPage2Row}`});
    XLSX.utils.sheet_add_aoa(ws, [['Dredge Master III']], { origin: `I${currentPage2Row}`});


    // --- Finalize and Download ---
    XLSX.utils.book_append_sheet(wb, ws, 'Daily Log');
    const fileName = `${project.dredgingProjectId || 'Project'}_Daily_Log.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="mr-2 h-4 w-4" />
      Export
    </Button>
  );
}
