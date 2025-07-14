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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Project, RemarkCategory, Material } from "@/lib/types";
import { remarkCategoriesMap } from "@/lib/data";
import { suggestRemark } from "@/ai/flows/suggest-remark";
import { submitProgressUpdate } from "@/app/actions";
import { Sparkles, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { Separator } from "./ui/separator";

const materialSchema = z.object({
  quantity: z.coerce.number().min(0, "Quantity must be positive."),
  unit: z.string().min(1, "Unit is required."),
  description: z.string().min(1, "Description is required."),
  cost: z.coerce.number().min(0, "Cost must be positive."),
});

const progressFormSchema = z.object({
  volume: z.coerce.number().min(0, "Volume must be a positive number."),
  notes: z.string().min(10, "Please provide detailed progress notes."),
  coordinates: z.string().regex(/^[-+]?([1-8]?\d(\.\d+)?|90(\.0+)?),\s*[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/, "Invalid coordinates format (e.g., 13.6215, 123.1843)."),
  remarkCategory: z.enum(["Planning / Prep", "Operational"]),
  remarkSubCategory: z.string().min(1, "Please select a sub-category."),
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

  const form = useForm<ProgressFormValues>({
    resolver: zodResolver(progressFormSchema),
    defaultValues: {
      volume: 0,
      notes: "",
      coordinates: "",
      remarkCategory: "Operational",
      remarkSubCategory: "",
      materials: [],
    },
  });
  
  const selectedCategory = form.watch("remarkCategory");
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "materials",
  });

  const handleSuggestRemark = () => {
    const dailyProgressNotes = form.getValues("notes");
    if (!dailyProgressNotes || dailyProgressNotes.length < 10) {
      toast({
        title: "Cannot Suggest Remark",
        description: "Please enter more detailed progress notes (at least 10 characters).",
        variant: "destructive",
      });
      return;
    }

    setIsSuggesting(true);
    startTransition(async () => {
      try {
        const result = await suggestRemark({ dailyProgressNotes });
        form.setValue("remarkCategory", result.category, { shouldValidate: true });
        form.setValue("remarkSubCategory", result.subCategory, { shouldValidate: true });
        toast({
          title: "Suggestion Applied!",
          description: `Category set to "${result.category}" and sub-category to "${result.subCategory}".`,
        });
      } catch (error) {
        toast({
          title: "AI Suggestion Failed",
          description: "Could not get a suggestion. Please select manually.",
          variant: "destructive",
        });
      } finally {
        setIsSuggesting(false);
      }
    });
  };

  function onSubmit(data: ProgressFormValues) {
    startTransition(async () => {
      const result = await submitProgressUpdate({
        projectId: project.id,
        authorId,
        ...data,
        materials: data.materials || [],
      });

      if (result.success) {
        toast({
          title: "Progress Submitted",
          description: `Successfully logged daily progress for ${project.name}.`,
        });
        form.reset();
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
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="volume"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volume Dredged Today (m³)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 500" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="coordinates"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coordinates (Lat, Long)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 13.6215, 123.1843" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                      disabled={isSuggesting || isPending}
                    >
                      {isSuggesting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="mr-2 h-4 w-4" />
                      )}
                      AI Suggest Remark
                    </Button>
                  </div>
                  <FormControl>
                    <Textarea
                      placeholder="Describe today's activities, challenges, and observations..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="remarkCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remark Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.keys(remarkCategoriesMap).map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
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
                    <FormLabel>Remark Sub-category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a sub-category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {remarkCategoriesMap[selectedCategory as RemarkCategory]?.map((subCat) => (
                          <SelectItem key={subCat} value={subCat}>
                            {subCat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                      name={`materials.${index}.quantity`}
                      render={({ field }) => <Input {...field} placeholder="Qty" className="col-span-2" />}
                    />
                    <FormField
                      control={form.control}
                      name={`materials.${index}.unit`}
                      render={({ field }) => <Input {...field} placeholder="Unit" className="col-span-2" />}
                    />
                     <FormField
                      control={form.control}
                      name={`materials.${index}.description`}
                      render={({ field }) => <Input {...field} placeholder="Item Description" className="col-span-4" />}
                    />
                    <FormField
                      control={form.control}
                      name={`materials.${index}.cost`}
                      render={({ field }) => <Input {...field} placeholder="Cost" type="number" className="col-span-3" />}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="col-span-1">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ quantity: 0, unit: '', description: '', cost: 0 })}
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Material
                </Button>
              </div>
            </div>

          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isPending || isSuggesting} className="ml-auto">
              {(isPending || isSuggesting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Progress
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
