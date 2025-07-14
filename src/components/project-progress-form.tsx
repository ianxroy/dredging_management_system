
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Project } from "@/lib/types";
import { activityOptions } from "@/lib/types";
import { submitProgressUpdate } from "@/app/actions";
import { CalendarIcon, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { Separator } from "./ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "./ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { remarkCategoriesMap } from "@/lib/data";


const materialSchema = z.object({
  quantity: z.coerce.number().min(0, "Quantity must be positive."),
  unit: z.string().min(1, "Unit is required."),
  description: z.string().min(1, "Description is required."),
  cost: z.coerce.number().min(0, "Cost must be positive."),
  dateDelivered: z.date({ required_error: "Date delivered is required." }),
});

const progressFormSchema = z.object({
  remarkCategory: z.enum(['Planning / Prep', 'Operational']),
  remarkSubCategory: z.string().min(1, "Status is required."),
  dredgingHours: z.string().regex(/^(?:[0-9]\d{0,2}):[0-5]\d$/, "Invalid time format (H:MM or HH:MM or HHH:MM).").optional(),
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
  isOperational: boolean;
}

export function ProjectProgressForm({ project, authorId, isOperational }: ProjectProgressFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
  
  const form = useForm<ProgressFormValues>({
    resolver: zodResolver(progressFormSchema),
    defaultValues: {
      remarkCategory: latestUpdate?.remarkCategory || 'Operational',
      remarkSubCategory: latestUpdate?.remarkSubCategory || 'Ongoing Operation',
      dredgingHours: "00:00",
      hourMeterReading: 0,
      cutDepth: 0,
      cutAdvance: 0,
      cutWidth: 0,
      volumeDredged: 0,
      fuelConsumedDredge: 0,
      fuelConsumedSupport: 0,
      fuelIssuanceNo: "",
      fuelIssuanceLitres: 0,
      fuelBalanceInStock: 0,
      fuelTotalStock: 0,
      fuelCost: 0,
      activitiesPerformed: "",
      materials: [],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "materials",
  });

  const selectedCategory = form.watch('remarkCategory');
  const subCategoryOptions = remarkCategoriesMap[selectedCategory] || [];

  function onSubmit(data: any) {
    startTransition(async () => {
      const result = await submitProgressUpdate({
        projectId: project.id,
        authorId,
        ...data,
        materials: data.materials?.map((m: any) => ({
          ...m,
          dateDelivered: m.dateDelivered.toISOString(),
        })),
      });

      if (result.success) {
        toast({
          title: "Progress Submitted",
          description: `Successfully logged progress for ${project.name}.`,
        });
        form.reset({
           ...form.getValues(),
           activitiesPerformed: '',
           dredgingHours: "00:00",
           hourMeterReading: 0,
           cutDepth: 0,
           cutAdvance: 0,
           cutWidth: 0,
           volumeDredged: 0,
           fuelConsumedDredge: 0,
           fuelConsumedSupport: 0,
           fuelIssuanceNo: "",
           fuelIssuanceLitres: 0,
           fuelBalanceInStock: 0,
           fuelTotalStock: 0,
           fuelCost: 0,
           materials: [],
           remarkCategory: data.remarkCategory,
           remarkSubCategory: data.remarkSubCategory,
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Daily Progress Update</CardTitle>
        <CardDescription>
          Log the latest progress for "{project.name}".
        </CardDescription>
      </CardHeader>
      <fieldset disabled={!isOperational || isPending} className="group">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6 group-disabled:opacity-50">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="remarkCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.keys(remarkCategoriesMap).map((cat) => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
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
                          <SelectTrigger><SelectValue /></SelectTrigger>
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

              {selectedCategory === 'Operational' && (
                <>
                  <FormField
                    control={form.control}
                    name="activitiesPerformed"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Activities Performed</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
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

                  <Separator />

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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                            <Input type="number" step="0.01" {...field} />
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
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`materials.${index}.quantity`}
                            render={({ field }) => <FormItem className="col-span-3 sm:col-span-1"><Input {...field} placeholder="Qty" type="number" step="0.01" /></FormItem>}
                          />
                          <FormField
                            control={form.control}
                            name={`materials.${index}.unit`}
                            render={({ field }) => <FormItem className="col-span-3 sm:col-span-2"><Input {...field} placeholder="Unit" /></FormItem>}
                          />
                          <FormField
                            control={form.control}
                            name={`materials.${index}.description`}
                            render={({ field }) => <FormItem className="col-span-6 sm:col-span-3"><Input {...field} placeholder="Item Description" /></FormItem>}
                          />
                          <FormField
                            control={form.control}
                            name={`materials.${index}.cost`}
                            render={({ field }) => <FormItem className="col-span-4 sm:col-span-2"><Input {...field} placeholder="Cost" type="number" step="0.01" /></FormItem>}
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
                        onClick={() => append({ quantity: 0, unit: '', description: '', cost: 0, dateDelivered: new Date() })}
                      >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Material
                      </Button>
                    </div>
                  </div>
                </>
              )}


            </CardContent>
            <CardFooter className="flex flex-col items-stretch gap-4">
                {!isOperational && (
                    <div className="text-center p-4 bg-yellow-100 dark:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700 rounded-md text-sm text-yellow-800 dark:text-yellow-200">
                        Daily progress can only be updated when the project status is "Ongoing Operation".
                    </div>
                 )}
              <Button type="submit" disabled={!isOperational || isPending} className="ml-auto">
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Progress
              </Button>
            </CardFooter>
          </form>
        </Form>
      </fieldset>
    </Card>
  );
}

