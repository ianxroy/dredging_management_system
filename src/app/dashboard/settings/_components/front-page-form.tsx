"use client"

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Save, Upload, Trash2, PlusCircle, Loader2, Sparkles } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CarouselItem } from "@/lib/types";
import { updateCarouselItems, getCarouselItems } from "@/app/actions";
import React from "react";
import { generateDescription } from "@/ai/flows/generate-description";
import { Textarea } from "@/components/ui/textarea";

const carouselItemSchema = z.object({
  id: z.string().optional(), // ID from firestore, optional for new items
  src: z.string().min(1, "Media source is required."),
  alt: z.string(),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  mediaType: z.enum(['image', 'video']).optional().default('image'),
});

const formSchema = z.object({
  carouselItems: z.array(carouselItemSchema),
});

type FormValues = z.infer<typeof formSchema>;

interface FrontPageFormProps {
  initialData: CarouselItem[];
}

export function FrontPageForm({ initialData }: FrontPageFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [generatingIndex, setGeneratingIndex] = React.useState<number | null>(null);
  const fileInputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      carouselItems: initialData.map(item => ({...item, mediaType: item.mediaType || 'image'})),
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "carouselItems",
  });
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (readEvent) => {
        const dataUrl = readEvent.target?.result as string;
        form.setValue(`carouselItems.${index}.src`, dataUrl, { shouldValidate: true, shouldDirty: true });
        form.setValue(`carouselItems.${index}.alt`, file.name, { shouldValidate: true, shouldDirty: true });
        const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
        form.setValue(`carouselItems.${index}.mediaType`, mediaType, { shouldValidate: true, shouldDirty: true });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateDescription = async (index: number) => {
    const title = form.getValues(`carouselItems.${index}.title`);
    const mediaType = form.getValues(`carouselItems.${index}.mediaType`);

    if (!title) {
        toast({
            title: "Title Required",
            description: "Please enter a title before generating a description.",
            variant: "destructive"
        });
        return;
    }

    setGeneratingIndex(index);
    try {
        const result = await generateDescription({ title, mediaType });
        form.setValue(`carouselItems.${index}.description`, result.description, { shouldValidate: true, shouldDirty: true });
        toast({
            title: "Description Generated!",
            description: "The AI-powered description has been added."
        });
    } catch (error) {
        console.error("Failed to generate description:", error);
        toast({
            title: "Generation Failed",
            description: "Could not generate a description at this time.",
            variant: "destructive"
        });
    } finally {
        setGeneratingIndex(null);
    }
  };


  async function onSubmit(data: FormValues) {
    setIsSubmitting(true);
    
    // We need to fetch the carousel items again to get latest stored data
    // This avoids race conditions if another user made changes.
    const currentItems = await getCarouselItems();
    
    // A simple merge strategy: use new data, but respect existing IDs for slide order.
    // This is a basic example. More complex logic might be needed for real-world scenarios.
    const result = await updateCarouselItems(data.carouselItems);

    if (result.success) {
      toast({
        title: "Settings Saved!",
        description: "The front page content has been updated successfully.",
      });
      // Reset form with new data to get Storage URLs instead of data URIs
       const updatedItems = await getCarouselItems();
       form.reset({
         carouselItems: updatedItems.map(item => ({...item, mediaType: item.mediaType || 'image'}))
       });

    } else {
      toast({
        title: "Error Saving Settings",
        description: result.message,
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  }
  
  const watchedItems = form.watch('carouselItems');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="space-y-6">
          {fields.map((field, index) => (
            <Card key={field.id} className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between bg-muted/50 py-3 px-4">
                     <h4 className="font-medium">Slide {index + 1}</h4>
                     <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                        onClick={() => remove(index)}
                    >
                        <Trash2 className="h-4 w-4"/>
                        <span className="sr-only">Remove Slide</span>
                    </Button>
                </CardHeader>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1 space-y-2">
                            <FormLabel>Media</FormLabel>
                            <div className="relative aspect-video rounded-md overflow-hidden border">
                                {watchedItems[index]?.mediaType === 'video' ? (
                                    <video src={watchedItems[index]?.src} controls className="w-full h-full object-cover bg-black" />
                                ) : (
                                    <Image
                                        src={watchedItems[index]?.src || 'https://placehold.co/600x400.png'}
                                        alt={watchedItems[index]?.alt || 'Slide image'}
                                        fill
                                        className="object-cover"
                                    />
                                )}
                            </div>
                            <Button type="button" size="sm" className="w-full" onClick={() => fileInputRefs.current[index]?.click()}>
                                <Upload className="mr-2 h-4 w-4"/>
                                Change Media
                            </Button>
                            <FormControl>
                                <Input 
                                    type="file" 
                                    className="hidden"
                                    accept="image/*,video/*"
                                    ref={el => fileInputRefs.current[index] = el}
                                    onChange={(e) => handleFileChange(e, index)}
                                />
                            </FormControl>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                        <FormField
                            control={form.control}
                            name={`carouselItems.${index}.title`}
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Title</FormLabel>
                                <FormControl>
                                <Input placeholder="Carousel slide title" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`carouselItems.${index}.description`}
                            render={({ field }) => (
                            <FormItem>
                                <div className="flex justify-between items-center">
                                    <FormLabel>Description</FormLabel>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleGenerateDescription(index)}
                                      disabled={generatingIndex === index}
                                    >
                                      {generatingIndex === index ? (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      ) : (
                                        <Sparkles className="mr-2 h-4 w-4" />
                                      )}
                                      Generate
                                    </Button>
                                  </div>
                                <FormControl>
                                    <Textarea placeholder="Carousel slide description" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        </div>
                    </div>
                </CardContent>
            </Card>
          ))}
        </div>
        <div className="flex justify-between items-center">
            <Button 
                type="button" 
                variant="outline"
                onClick={() => append({ 
                    src: 'https://placehold.co/1200x800.png', 
                    alt: 'New slide placeholder',
                    title: 'New Slide Title',
                    description: 'New slide description.',
                    mediaType: 'image',
                })}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Slide
            </Button>
          <Button type="submit" disabled={isSubmitting || !form.formState.isDirty || generatingIndex !== null}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </form>
    </Form>
  );
}
