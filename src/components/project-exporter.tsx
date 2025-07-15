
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

  const findPlaceholderPosition = (worksheet: ExcelJS.Worksheet, placeholder: string): { row: number, col: number } | null => {
      let position: { row: number, col: number } | null = null;
      worksheet.eachRow((row, rowNumber) => {
          row.eachCell((cell, colNumber) => {
              if (position) return;
              if (cell.value && cell.value.toString().includes(placeholder)) {
                position = { row: rowNumber, col: colNumber };
              }
          });
      });
      return position;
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

        const completionData = project.completionData;
        const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
        const daysOperated = completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A';
        const periodCovered = completionData
            ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
            : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;
        
        const finalHourmeterReading = Math.max(0, ...project.progressUpdates.map(u => u.hourMeterReading || 0));
        const totalHoursOperated = completionData?.totalHoursOperated ?? 'N/A';
        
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
        
        workbook.eachSheet(worksheet => {
            // Replace simple placeholders first
            worksheet.eachRow({ includeEmpty: true }, (row) => {
                row.eachCell({ includeEmpty: true }, (cell) => {
                    if (typeof cell.value === 'string' && placeholderData[cell.value]) {
                        const originalStyle = { ...cell.style };
                        const originalValue = cell.value;

                        // Create a new cell value object to preserve rich text properties if they exist
                        const newValue: Partial<ExcelJS.CellRichTextValue> = {
                            richText: [{
                                text: placeholderData[originalValue],
                                font: originalStyle.font || undefined
                            }]
                        };

                        cell.value = newValue;
                        cell.style = originalStyle;
                    } else if (typeof cell.value === 'string' && cell.value.includes('{{')) {
                         let cellText = cell.value;
                         const originalStyle = { ...cell.style };
                         Object.keys(placeholderData).forEach(key => {
                             const regex = new RegExp(key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
                             cellText = cellText.replace(regex, placeholderData[key]);
                         });
                         if(cellText !== cell.value) {
                             cell.value = cellText;
                             cell.style = originalStyle;
                         }
                    }
                });
            });
            
            const tables = [
                {
                    placeholder: '{{DailyUpdatesStart}}',
                    headerCount: 1, 
                    data: project.progressUpdates
                        .filter(update => update.remarkCategory === 'Operational' && !update.remarkSubCategory.includes('Completed'))
                        .map(update => ([
                          format(new Date(update.date), 'd'), update.dredgingHours, update.hourMeterReading,
                          update.cutDepth, update.cutAdvance, update.cutWidth, update.volumeDredged,
                          update.fuelConsumedDredge, update.fuelConsumedSupport, update.fuelIssuanceNo,
                          update.fuelIssuanceLitres, update.fuelBalanceInStock, update.fuelTotalStock,
                          update.fuelCost, update.activitiesPerformed
                    ])),
                },
                {
                    placeholder: '{{CrewListStart}}',
                    headerCount: 0,
                    data: (project.crew || []).map(member => [member.name, member.position]),
                },
                {
                    placeholder: '{{MaterialsListStart}}',
                    headerCount: 0,
                    data: project.progressUpdates.flatMap(u => u.materials || []).map(mat => [
                        mat.quantity, mat.unit, mat.description, mat.cost, format(new Date(mat.dateDelivered), 'MM/dd/yyyy')
                    ]),
                }
            ];

            tables.forEach(({ placeholder, data }) => {
                const startPos = findPlaceholderPosition(worksheet, placeholder);
                if (!startPos) return;

                const placeholderCell = worksheet.getCell(startPos.row, startPos.col);
                let text = placeholderCell.value?.toString() || '';
                text = text.replace(placeholder, '');
                placeholderCell.value = text.trim() === '' ? null : text;


                if (data.length > 0) {
                    const dataInsertRowIndex = startPos.row;
                    const styleTemplateRowIndex = startPos.row;
                    const styleTemplateRow = worksheet.getRow(styleTemplateRowIndex);

                    // Insert new rows and apply styles
                    worksheet.spliceRows(dataInsertRowIndex, 0, ...data);

                    for (let i = 0; i < data.length; i++) {
                        const newRow = worksheet.getRow(dataInsertRowIndex + i);
                        newRow.height = styleTemplateRow.height;
                        newRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                            const templateCell = styleTemplateRow.getCell(colNumber);
                            cell.style = { ...templateCell.style };
                        });
                    }
                    
                    // Remove original placeholder row which is now after the data
                    worksheet.spliceRows(dataInsertRowIndex + data.length, 1);
                }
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
