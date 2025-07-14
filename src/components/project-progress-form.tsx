
"use client";

import { useState, useTransition } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Project, RemarkCategory, RemarkSubCategory } from "@/lib/types";
import { activityOptions } from "@/lib/types";
import { submitProgressUpdate } from "@/app/actions";
import { CalendarIcon, Loader2, PlusCircle, Save, Sparkles, Trash2 } from "lucide-react";
import { Separator } from "./ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "./ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { remarkCategoriesMap } from "@/lib/data";
import { suggestRemark } from "@/ai/flows/suggest-remark";

const materialSchema = z.object({
  id: z.string().optional(),
  quantity: z.coerce.number().min(0, "Quantity must be positive.").optional(),
  unit: z.string().optional(),
  description: z.string().min(1, "Description is required."),
  cost: z.coerce.number().min(0, "Cost must be positive.").optional(),
  dateDelivered: z.date({ required_error: "Date delivered is required." }),
});

const progressFormSchema = z.object({
  remarkCategory: z.enum(['Planning / Prep', 'Operational']),
  remarkSubCategory: z.string().min(1, "Sub-category is required."),
  attachment: z.custom<FileList>().optional(),
  notes: z.string().min(1, "Notes are required to log progress."),
  
  dredgingHours: z.string().regex(/^(?:[0-9]\d{0,2}):[0-5]\d$/, "Invalid time format (e.g., 4:30 or 12:00).").optional(),
  hourMeterReading: z.coerce.number().min(0, "Hour meter reading must be a positive number.").optional(),
  cutDepth: z.coerce.number().min(0, "Depth must be a positive number.").optional(),
  cutAdvance: z.coerce.number().min(0, "Advance must be a positive number.").optional(),
  cutWidth: z.coerce.number().min(0, "Width must be a positive number.").optional(),
  volumeDredged: z.coerce.number().min(0, "Volume must be a positive number.").optional(),
  fuelConsumedDredge: z.coerce.number().min(0, "Fuel consumed must be a positive number.").optional(),
  fuelConsumedSupport: z.coerce.number().min(0, "Fuel consumed must be a positive number.").optional(),
  fuelIssuanceNo: z.string().optional(),
  fuelIssuanceLitres: z.coerce.number().min(0, "Issuance must be a positive number.").optional(),
  fuelBalanceInStock: z.coerce.number().min(0, "Balance must be a positive number.").optional(),
  fuelTotalStock: z.coerce.number().min(0, "Total stock must be a positive number.").optional(),
  fuelCost: z.coerce.number().min(0, "Fuel cost must be a positive number.").optional(),
  activitiesPerformed: z.string().optional(),
  materials: z.array(materialSchema).optional(),
});

type ProgressFormValues = z.infer<typeof progressFormSchema>;

interface ProjectProgressFormProps {
  project: Project;
  authorId: string;
}

export function ProjectProgressForm({ project, authorId }: ProjectProgressFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
  
  const isCompleted = latestUpdate?.remarkSubCategory === 'Completed';

  const form = useForm<ProgressFormValues>({
    resolver: zodResolver(progressFormSchema),
    defaultValues: {
      remarkCategory: latestUpdate?.remarkCategory || 'Planning / Prep',
      remarkSubCategory: latestUpdate?.remarkSubCategory || '',
      activitiesPerformed: "",
      notes: "",
      materials: [],
      dredgingHours: "",
    },
  });
  
  const attachmentRef = form.register("attachment");

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "materials",
  });

  const selectedCategory = form.watch('remarkCategory');
  const subCategoryOptions = remarkCategoriesMap[selectedCategory] || [];
  
  const handleSuggestRemark = async () => {
    const notes = form.getValues('notes');
    if (!notes) {
      toast({
        title: "Notes Required",
        description: "Please enter some progress notes before using the AI suggestion tool.",
        variant: "destructive",
      });
      return;
    }
    setIsSuggesting(true);
    try {
      const result = await suggestRemark({ dailyProgressNotes: notes });
      form.setValue('remarkCategory', result.category, { shouldValidate: true });
      // A short delay to allow sub-category options to update
      setTimeout(() => {
        form.setValue('remarkSubCategory', result.subCategory, { shouldValidate: true });
      }, 100);

      toast({
        title: "AI Suggestion Applied!",
        description: `Category set to "${result.category}" and sub-category to "${result.subCategory}".`
      });
    } catch (error) {
      console.error("Error suggesting remark:", error);
      toast({
        title: "Suggestion Failed",
        description: "Could not get an AI suggestion at this time.",
        variant: "destructive",
      });
    } finally {
      setIsSuggesting(false);
    }
  };


  function onSubmit(data: ProgressFormValues) {
    if (data.remarkCategory === 'Planning / Prep' && (!data.attachment || data.attachment.length === 0)) {
        form.setError('attachment', { type: 'custom', message: 'An attachment is required for Planning / Prep updates.' });
        return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('projectId', project.id);
      formData.append('authorId', authorId);
      
      const dataToSubmit: Partial<ProgressFormValues> & { activitiesPerformed: string } = {
        ...data,
        activitiesPerformed: data.activitiesPerformed || data.notes || data.remarkSubCategory,
      };

      Object.entries(dataToSubmit).forEach(([key, value]) => {
        if (key === 'materials') {
            formData.append('materials', JSON.stringify(
                (value as any[])?.map(m => ({
                    ...m,
                    id: m.id,
                    dateDelivered: m.dateDelivered.toISOString(),
                })) || []
            ));
        } else if (key === 'attachment' && value instanceof FileList && value.length > 0) {
            formData.append('attachment', value[0]);
        } else if (value !== undefined && value !== null && value !== '') {
          formData.append(key, String(value));
        }
      });
      
      const result = await submitProgressUpdate(formData);

      if (result.success) {
        toast({
          title: "Progress Submitted",
          description: `Successfully logged progress for ${project.name}.`,
        });
        form.reset({
          remarkCategory: data.remarkCategory,
          remarkSubCategory: data.remarkSubCategory,
          notes: "",
          attachment: undefined,
          materials: [],
          dredgingHours: "",
          hourMeterReading: undefined,
          cutDepth: undefined,
          cutAdvance: undefined,
          cutWidth: undefined,
          volumeDredged: undefined,
          fuelConsumedDredge: undefined,
          fuelConsumedSupport: undefined,
          fuelIssuanceNo: "",
          fuelIssuanceLitres: undefined,
          fuelBalanceInStock: undefined,
          fuelTotalStock: undefined,
          fuelCost: undefined,
          activitiesPerformed: "",
        });
      } else {
        toast({
          title: "Submission Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    });
  }
  
  if (isCompleted) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Log Progress / Update Status</CardTitle>
        <CardDescription>
          Log daily activities for "{project.name}" or update its high-level status. The AI Suggestion tool can help you pick the right status based on your notes.
        </CardDescription>
      </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-6">
                 <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                        <div className="flex justify-between items-center">
                            <FormLabel>Daily Progress Notes</FormLabel>
                             <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleSuggestRemark}
                                disabled={isSuggesting}
                            >
                                {isSuggesting ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                <Sparkles className="mr-2 h-4 w-4" />
                                )}
                                Suggest Status
                            </Button>
                        </div>
                        <FormControl>
                          <Textarea placeholder="Describe today's progress, activities, or any issues encountered..." {...field} />
                        </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="remarkCategory"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Status Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select a category..." /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {Object.keys(remarkCategoriesMap).map((cat) => (
                                <SelectItem key={cat} value={cat as RemarkCategory}>{cat}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="remarkSubCategory"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Detailed Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select a detailed status..." /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {subCategoryOptions.map((subCat) => (
                                <SelectItem key={subCat} value={subCat}>{subCat}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>

                {selectedCategory === 'Planning / Prep' && (
                     <FormField
                        control={form.control}
                        name="attachment"
                        render={() => (
                        <FormItem>
                            <FormLabel>Required Attachment</FormLabel>
                            <FormControl>
                            <Input type="file" {...attachmentRef} />
                            </FormControl>
                             <FormDescription>
                              Every status update in the "Planning / Prep" phase requires a supporting document.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                )}
                
                {selectedCategory === 'Operational' && (
                    <div className="space-y-6">
                        <Separator />
                        <FormField
                        control={form.control}
                        name="activitiesPerformed"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Activities Performed</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an activity..." />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {activityOptions.map((activity) => (
                                    <SelectItem key={activity} value={activity}>
                                    {activity}
                                    </SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField
                            control={form.control}
                            name="dredgingHours"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Dredging Hours</FormLabel>
                                <FormControl>
                                <Input placeholder="HH:MM" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="hourMeterReading"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Hour Meter Reading</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 1522.20" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="volumeDredged"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Volume Dredged (m³)</FormLabel>
                                <FormControl>
                                <Input type="number" placeholder="e.g., 500" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="fuelCost"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fuel Cost</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 30000" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>

                        <Separator />
                        <h3 className="text-lg font-medium">Cut Dimensions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="cutDepth"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Depth</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 2.5" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cutAdvance"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Advance</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 10" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cutWidth"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Width</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 15" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>

                        <Separator />
                        <h3 className="text-lg font-medium">Fuel Consumption (L)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="fuelConsumedDredge"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Dredge</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 250" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="fuelConsumedSupport"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Support</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 50" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>
                        
                        <Separator />
                        <h3 className="text-lg font-medium">Fuel Delivery and Issuance Log</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField
                            control={form.control}
                            name="fuelIssuanceNo"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Issuance No.</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., SI-12345" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="fuelIssuanceLitres"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Issuance (L)</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 1000" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="fuelBalanceInStock"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Balance in Stock (L)</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 5000" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="fuelTotalStock"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Total Stock (L)</FormLabel>
                                <FormControl>
                                <Input type="number" step="0.01" placeholder="e.g., 6000" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>

                        <Separator />
                        
                        <div>
                        <h3 className="text-lg font-medium mb-4">Other Materials Supplied (Optional)</h3>
                        <div className="space-y-4">
                            {fields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-12 gap-2 p-3 border rounded-lg">
                                <FormField
                                control={form.control}
                                name={`materials.${index}.dateDelivered`}
                                render={({ field }) => (
                                    <FormItem className="col-span-12 sm:col-span-3">
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                                <FormField
                                control={form.control}
                                name={`materials.${index}.quantity`}
                                render={({ field }) => <FormItem className="col-span-3 sm:col-span-1"><FormControl><Input {...field} placeholder="Qty" type="number" step="0.01" /></FormControl><FormMessage /></FormItem>}
                                />
                                <FormField
                                control={form.control}
                                name={`materials.${index}.unit`}
                                render={({ field }) => <FormItem className="col-span-3 sm:col-span-2"><FormControl><Input {...field} placeholder="Unit" /></FormControl><FormMessage /></FormItem>}
                                />
                                <FormField
                                control={form.control}
                                name={`materials.${index}.description`}
                                render={({ field }) => <FormItem className="col-span-6 sm:col-span-3"><FormControl><Input {...field} placeholder="Item Description" /></FormControl><FormMessage /></FormItem>}
                                />
                                <FormField
                                control={form.control}
                                name={`materials.${index}.cost`}
                                render={({ field }) => <FormItem className="col-span-4 sm:col-span-2"><FormControl><Input {...field} placeholder="Cost" type="number" step="0.01" /></FormControl><FormMessage /></FormItem>}
                                />
                                <div className="col-span-2 sm:col-span-1 flex items-center">
                                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            ))}
                            <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => append({ description: '', dateDelivered: new Date(), quantity: undefined, unit: '', cost: undefined })}
                            >
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Material
                            </Button>
                        </div>
                        </div>
                    </div>
                )}
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isPending} className="ml-auto">
                  {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4"/>}
                  Submit Log
                </Button>
              </CardFooter>
          </form>
        </Form>
    </Card>
  );
}
