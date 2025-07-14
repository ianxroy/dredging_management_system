'use client';

import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx-js-style';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { Project, ExcelTemplate } from '@/lib/types';
import { format } from 'date-fns';
import { getExcelTemplate } from '@/app/actions';

interface ProjectExporterProps {
  project: Project;
  children: React.ReactNode;
}

export function ProjectExporter({ project, children }: ProjectExporterProps) {
  const [template, setTemplate] = useState<ExcelTemplate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const fetchedTemplate = await getExcelTemplate();
        setTemplate(fetchedTemplate);
      } catch (error) {
        console.error("Failed to fetch template", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplate();
  }, []);

  const replacePlaceholdersInSheet = (ws: XLSX.WorkSheet, projectData: Record<string, any>) => {
      const range = XLSX.utils.decode_range(ws['!ref'] as string);
      for (let R = range.s.r; R <= range.e.r; ++R) {
          for (let C = range.s.c; C <= range.e.c; ++C) {
              const cellAddress = XLSX.utils.encode_cell({c: C, r: R});
              const cell = ws[cellAddress];
              if (cell && cell.v && typeof cell.v === 'string') {
                  const originalValue = cell.v;
                  const newValue = originalValue.replace(/\{\{([\w\s.-]+)\}\}/g, (match, key) => {
                      const trimmedKey = key.trim();
                      return projectData.hasOwnProperty(trimmedKey) ? projectData[trimmedKey] : match;
                  });
                   if (originalValue !== newValue) {
                     cell.v = newValue;
                   }
              }
          }
      }
  };

  const findPlaceholderPosition = (ws: XLSX.WorkSheet, placeholder: string): { r: number, c: number } | null => {
      const range = XLSX.utils.decode_range(ws['!ref'] as string);
      for (let R = range.s.r; R <= range.e.r; ++R) {
          for (let C = range.s.c; C <= range.e.c; ++C) {
              const cellAddress = XLSX.utils.encode_cell({r: R, c: C});
              const cell = ws[cellAddress];
              if (cell && cell.v && typeof cell.v === 'string' && cell.v.trim() === placeholder) {
                  return {r: R, c: C};
              }
          }
      }
      return null;
  };
  
  const insertRowsAndData = (ws: XLSX.WorkSheet, startPos: {r: number, c: number}, data: any[][]) => {
    if (data.length === 0) {
        // If no data, just clear the placeholder cell
        const placeholderAddr = XLSX.utils.encode_cell(startPos);
        if (ws[placeholderAddr]) ws[placeholderAddr].v = '';
        return;
    }

    const startRow = startPos.r;
    const numRowsToInsert = data.length;
    const range = XLSX.utils.decode_range(ws['!ref'] as string);
    const endRow = range.e.r;

    // Shift existing rows down
    for (let R = endRow; R >= startRow; --R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const fromAddr = XLSX.utils.encode_cell({r: R, c: C});
            const toAddr = XLSX.utils.encode_cell({r: R + numRowsToInsert - 1, c: C});
            if (ws[fromAddr]) {
                ws[toAddr] = ws[fromAddr];
                delete ws[fromAddr];
            }
        }
    }

    // Update sheet range
    ws['!ref'] = XLSX.utils.encode_range({
        s: range.s,
        e: { r: endRow + numRowsToInsert - 1, c: range.e.c }
    });

    // Get the style from the original placeholder row to replicate for new rows
    const templateRowStyles: (XLSX.CellStyle | undefined)[] = [];
    for(let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddr = XLSX.utils.encode_cell({ r: startRow + numRowsToInsert - 1, c: C});
        templateRowStyles.push(ws[cellAddr]?.s);
    }
    
    // Clear the placeholder cell from its new position
    const placeholderNewAddr = XLSX.utils.encode_cell({r: startRow + numRowsToInsert - 1, c: startPos.c});
    if(ws[placeholderNewAddr]) ws[placeholderNewAddr].v = '';

    // Insert data into new rows
    data.forEach((rowData, rowIndex) => {
        const currentRow = startRow + rowIndex;
        rowData.forEach((cellValue, colIndex) => {
            const cellAddr = XLSX.utils.encode_cell({ r: currentRow, c: startPos.c + colIndex });
            ws[cellAddr] = {
                v: cellValue,
                t: typeof cellValue === 'number' ? 'n' : 's',
                s: templateRowStyles[startPos.c + colIndex]
            };
        });
    });
  };

  const handleExport = () => {
    if (loading) return;
    if (!template || !template.data) {
      alert("Excel template has not been uploaded. Please go to the 'Reports & Templates' page in the admin dashboard to upload a template.");
      return;
    }

    try {
        const workbook = XLSX.read(template.data, { type: 'base64', cellStyles: true });

        const completionData = project.completionData;
        const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
        const daysOperated = completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A';
        const periodCovered = completionData
            ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
            : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;
        
        const finalHourmeterReading = Math.max(0, ...project.progressUpdates.map(u => u.hourMeterReading || 0));
        const totalHoursOperated = completionData?.totalHoursOperated ?? 'N/A';

        const projectData: Record<string, any> = {
            'ProjectName': project.name,
            'ProjectLocation': project.location,
            'DredgingProjectId': project.dredgingProjectId,
            'Office': project.office,
            'Region': 'V',
            'PeriodCovered': periodCovered,
            'DredgeDpcn': project.equipment?.[0] || 'N/A',
            'EquipmentType': 'N/A', 
            'FinalHourmeterReading': completionData?.finalHourmeterReading?.toLocaleString() ?? finalHourmeterReading.toLocaleString(),
            'TotalHoursOperated': totalHoursOperated,
            'ProjectDurationDays': project.durationDays,
            'NumberOfDaysOperated': daysOperated,
            'EccCncNumber': project.eccCncNumber,
            'TargetVolume': project.targetVolume.toLocaleString(),
            'TotalVolumeDredged': totalVolumeDredged.toLocaleString(),
            'DateStarted': format(new Date(project.startDate), 'MM/dd/yyyy'),
            'FundingSource': project.fundingSource,
            'ProjectCost': project.projectCost > 0 ? `₱${project.projectCost.toLocaleString()}` : 'N/A',
            'SupportEquipment': project.equipment.slice(1).join(', ') || 'N/A',
            'ProjectEngineer': project.projectEngineer,
            'DredgeMaster': project.dredgeMaster,
        };
        
        workbook.SheetNames.forEach(sheetName => {
            const ws = workbook.Sheets[sheetName];
            
            replacePlaceholdersInSheet(ws, projectData);
            
            const dailyLogStartPos = findPlaceholderPosition(ws, '{{DailyUpdatesStart}}');
            if (dailyLogStartPos) {
                const dailyLogData = project.progressUpdates.map(update => ([
                    format(new Date(update.date), 'd'),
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
                ]));
                insertRowsAndData(ws, dailyLogStartPos, dailyLogData);
            }

            const crewStartPos = findPlaceholderPosition(ws, '{{CrewListStart}}');
            if (crewStartPos) {
                const crewData = (project.crew || []).map(member => [
                    member.name,
                    member.position,
                ]);
                insertRowsAndData(ws, crewStartPos, crewData);
            }
            
            const materialsStartPos = findPlaceholderPosition(ws, '{{MaterialsListStart}}');
            if (materialsStartPos) {
                 const allMaterials = project.progressUpdates.flatMap(u => u.materials || []);
                 const materialData = allMaterials.map(mat => [
                    mat.quantity,
                    mat.unit,
                    mat.description,
                    mat.cost,
                    format(new Date(mat.dateDelivered), 'MM/dd/yyyy'),
                 ]);
                 insertRowsAndData(ws, materialsStartPos, materialData);
            }
        });

        const fileName = `${project.dredgingProjectId || 'Project'}_Report.xlsx`;
        XLSX.writeFile(workbook, fileName, { cellStyles: true });

    } catch(error) {
        console.error("Error generating excel file:", error);
        alert("Failed to generate Excel file. The template might be corrupted or invalid.");
    }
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
    <Button variant="outline" size="sm" onClick={handleExport} className="flex-shrink-0">
      {children}
    </Button>
  );
}

    