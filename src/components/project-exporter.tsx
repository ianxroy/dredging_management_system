
'use client';

import React, { useEffect, useState } from 'react';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { Button } from './ui/button';
import type { Project, ExcelTemplate } from '@/lib/types';
import { format } from 'date-fns';
import { getExcelTemplate } from '@/app/actions';
import { Loader2 } from 'lucide-react';
import { dpcnToTypeMap } from '@/lib/equipment';

interface ProjectExporterProps {
  project: Project;
  children: React.ReactNode;
}

const base64ToArrayBuffer = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
};

// Helper function to sum hh:mm time strings
function consolidateDredgingHours(updates: Project['progressUpdates']): string {
    const totalMinutes = updates.reduce((acc, update) => {
        if (!update.dredgingHours || !/^\d+:\d+$/.test(update.dredgingHours)) {
            return acc;
        }
        const parts = update.dredgingHours.split(':');
        const hours = parseInt(parts[0], 10) || 0;
        const minutes = parseInt(parts[1], 10) || 0;
        return acc + (hours * 60) + minutes;
    }, 0);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}


export function ProjectExporter({ project, children }: ProjectExporterProps) {
  const [template, setTemplate] = useState<ExcelTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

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

  const findAllPlaceholderPositions = (worksheet: ExcelJS.Worksheet, placeholder: string): { row: number, col: number }[] => {
      const positions: { row: number, col: number }[] = [];
      worksheet.eachRow((row, rowNumber) => {
          row.eachCell((cell, colNumber) => {
              if (typeof cell.value === 'string' && cell.value.includes(placeholder)) {
                positions.push({ row: rowNumber, col: colNumber });
              }
          });
      });
      return positions;
  };
  
  const replacePlaceholders = (worksheet: ExcelJS.Worksheet, placeholderData: Record<string, any>) => {
    worksheet.eachRow({ includeEmpty: true }, (row) => {
        row.eachCell({ includeEmpty: true }, (cell) => {
            if (!cell.value || typeof cell.value !== 'string') return;
            
            let isMerged = false;
            let masterCell: ExcelJS.Cell | undefined;
            
            if (cell.master) {
              isMerged = true;
              masterCell = cell.master;
            }

            const targetCell = masterCell || cell;

            if (typeof targetCell.value === 'string' && targetCell.value.includes('{{')) {
                Object.entries(placeholderData).forEach(([key, value]) => {
                    if(targetCell.value === key) { 
                        targetCell.value = value;
                    }
                });
            }
        });
    });
  };

  const handleExport = async () => {
    if (loading || exporting) return;
    if (!template || !template.data) {
      alert("Excel template has not been uploaded. Please go to the 'Reports & Templates' page in the admin dashboard to upload a template.");
      return;
    }

    setExporting(true);
    try {
        const arrayBuffer = base64ToArrayBuffer(template.data);
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(arrayBuffer);
        const worksheet = workbook.worksheets[0];

        const completionData = project.completionData;
        const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
        const daysOperated = completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A';
        const periodCovered = completionData
            ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
            : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;
        
        const finalHourmeterReading = Math.max(0, ...project.progressUpdates.map(u => u.hourMeterReading || 0));
        
        const totalHoursOperated = consolidateDredgingHours(project.progressUpdates);
        
        const totalCrewCost = completionData?.crew.reduce((acc, member) => acc + (member.cost || 0), 0) || 0;
        const totalMaterialsCost = project.progressUpdates.flatMap(u => u.materials || []).reduce((acc, mat) => acc + (mat.cost || 0), 0);

        const placeholderData: Record<string, any> = {
            '{{ProjectName}}': project.name,
            '{{ProjectLocation}}': project.location,
            '{{DredgingProjectId}}': project.dredgingProjectId,
            '{{Office}}': project.office,
            '{{Region}}': 'V',
            '{{PeriodCovered}}': periodCovered,
            '{{DredgeDpcn}}': project.equipment?.[0] || 'N/A',
            '{{EquipmentType}}': project.equipment?.[0] ? dpcnToTypeMap[project.equipment[0]] || 'N/A' : 'N/A',
            '{{FinalHourmeterReading}}': completionData?.finalHourmeterReading?.toLocaleString() ?? finalHourmeterReading.toLocaleString(),
            '{{TotalHoursOperated}}': totalHoursOperated,
            '{{ProjectDurationDays}}': project.durationDays,
            '{{NumberOfDaysOperated}}': daysOperated,
            '{{EccCncNumber}}': project.eccCncNumber,
            '{{TargetVolume}}': project.targetVolume.toLocaleString(),
            '{{TotalVolumeDredged}}': totalVolumeDredged.toLocaleString(),
            '{{DateStarted}}': format(new Date(project.startDate), 'MM/dd/yyyy'),
            '{{FundingSource}}': project.fundingSource,
            '{{ProjectCost}}': project.projectCost > 0 ? project.projectCost.toLocaleString(undefined, {style: 'currency', currency: 'PHP'}) : 'N/A',
            '{{SupportEquipment}}': project.equipment.slice(1).join(', ') || 'N/A',
            '{{ProjectEngineer}}': project.projectEngineer,
            '{{DredgeMaster}}': project.dredgeMaster,
            '{{TotalCrewCost}}': totalCrewCost > 0 ? totalCrewCost.toLocaleString(undefined, {style: 'currency', currency: 'PHP'}) : 'N/A',
            '{{TotalMaterialsCost}}': totalMaterialsCost > 0 ? totalMaterialsCost.toLocaleString(undefined, {style: 'currency', currency: 'PHP'}) : 'N/A',
        };
        
        // 1. Handle all simple placeholders first
        replacePlaceholders(worksheet, placeholderData);
            
        // 2. Handle dynamic tables last, in the specified order
        const tables = [
            {
                placeholder: '{{CrewListStart}}',
                data: (project.crew || []).map(member => [member.name, member.position]),
                styleFromRowOffset: 1, 
            },
            {
                placeholder: '{{MaterialsListStart}}',
                data: project.progressUpdates.flatMap(u => u.materials || []).map(mat => [
                    mat.quantity, mat.unit, mat.description, mat.cost, format(new Date(mat.dateDelivered), 'MM/dd/yyyy')
                ]),
                styleFromRowOffset: 1,
            },
            {
                placeholder: '{{DailyUpdatesStart}}',
                data: project.progressUpdates
                    .filter(update => update.remarkCategory === 'Operational' && !update.remarkSubCategory.includes('Completed'))
                    .map(update => ([
                        format(new Date(update.date), 'd'), update.dredgingHours, update.hourMeterReading,
                        update.cutDepth, update.cutAdvance, update.cutWidth, update.volumeDredged,
                        update.fuelConsumedDredge, update.fuelConsumedSupport, update.fuelIssuanceNo,
                        update.fuelIssuanceLitres, update.fuelBalanceInStock, update.fuelTotalStock,
                        update.fuelCost, update.activitiesPerformed,
                ])),
                styleFromRowOffset: 1,
            },
        ];

        tables.forEach(({ placeholder, data }) => {
            const startPositions = findAllPlaceholderPositions(worksheet, placeholder);
            if (!startPositions.length) return;

            startPositions.forEach(startPos => {
                const placeholderCell = worksheet.getCell(startPos.row, startPos.col);
                placeholderCell.value = null; 
                
                if (!data || data.length === 0) return;

                const styleTemplateRow = worksheet.getRow(startPos.row + 1); 
                const templateStyles: Partial<ExcelJS.Style>[] = [];
                const rowHeight = styleTemplateRow.height;
                styleTemplateRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                    templateStyles[colNumber] = { ...cell.style };
                });

                data.forEach((rowData, rowIndex) => {
                    const currentRowNum = startPos.row + rowIndex;
                    let row: ExcelJS.Row;

                    if (worksheet.rowCount < currentRowNum) {
                        // This case should ideally not be hit if template has enough empty rows
                        // but as a fallback, we duplicate the last row.
                        worksheet.duplicateRow(worksheet.rowCount, 1, true);
                    }
                    row = worksheet.getRow(currentRowNum);
                    
                    row.values = rowData;
                    row.height = rowHeight;
                    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                        if (templateStyles[colNumber]) {
                            cell.style = templateStyles[colNumber];
                        }
                    });
                    row.commit();
                });
                 
                // After writing data, clear the template row that was used for styling
                const templateRowToDelete = worksheet.getRow(startPos.row + data.length);
                templateRowToDelete.values = []; // Clear values
                templateRowToDelete.commit();
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `${project.dredgingProjectId || 'Project'}_Report.xlsx`);

    } catch (error) {
        console.error("Error generating excel file:", error);
        alert("Failed to generate Excel file. The template might be corrupted or invalid.");
    } finally {
        setExporting(false);
    }
  };


  return (
    <Button variant="outline" size="sm" onClick={handleExport} disabled={loading || exporting || !template} className="flex-shrink-0">
      {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : children}
    </Button>
  );
}

    