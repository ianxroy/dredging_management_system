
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
import React from "react";
import { generateDescription } from "@/ai/flows/generate-description";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

const mediaItemSchema = z.object({
  id: z.string().optional(),
  src: z.string().min(1, "Media source is required."),
  alt: z.string(),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  mediaBy: z.string().optional(),
  mediaType: z.enum(['image', 'video']).optional().default('image'),
});

const formSchema = z.object({
  mediaItems: z.array(mediaItemSchema),
});

type FormValues = z.infer<typeof formSchema>;

interface MediaManagerFormProps {
  initialData: CarouselItem[];
  updateAction: (formData: FormData) => Promise<{success: boolean; message: string;}>;
  fetchAction: () => Promise<CarouselItem[]>;
}

export function MediaManagerForm({ initialData, updateAction, fetchAction }: MediaManagerFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [generatingIndex, setGeneratingIndex] = React.useState<number | null>(null);
  const [newFiles, setNewFiles] = React.useState<Map<number, File>>(new Map());
  const fileInputRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const [objectUrls, setObjectUrls] = React.useState<Map<number, string>>(new Map());

  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mediaItems: initialData.map(item => ({...item, mediaType: item.mediaType || 'image'})),
    },
    mode: "onChange",
  });

  React.useEffect(() => {
    // Cleanup object URLs on unmount
    return () => {
      objectUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [objectUrls]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "mediaItems",
  });
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      // Revoke previous object URL for this index if it exists
      if (objectUrls.has(index)) {
        URL.revokeObjectURL(objectUrls.get(index)!);
      }

      const objectUrl = URL.createObjectURL(file);
      
      setObjectUrls(prev => new Map(prev).set(index, objectUrl));

      form.setValue(`mediaItems.${index}.src`, objectUrl, { shouldValidate: true, shouldDirty: true });
      form.setValue(`mediaItems.${index}.alt`, file.name, { shouldValidate: true, shouldDirty: true });
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
      form.setValue(`mediaItems.${index}.mediaType`, mediaType, { shouldValidate: true, shouldDirty: true });
      
      setNewFiles(prev => new Map(prev).set(index, file));
    }
  };

  const handleGenerateDescription = async (index: number) => {
    const title = form.getValues(`mediaItems.${index}.title`);
    const mediaType = form.getValues(`mediaItems.${index}.mediaType`);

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
        form.setValue(`mediaItems.${index}.description`, result.description, { shouldValidate: true, shouldDirty: true });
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
    
    // Create a version of mediaItems that reverts object URLs to their original storage URLs
    // for items that haven't been changed.
    const itemsForPayload = data.mediaItems.map((item, index) => {
        if (newFiles.has(index)) {
            // This 'src' will be replaced by the server, so its value doesn't matter much.
            // We use the file name as a placeholder.
            return { ...item, src: newFiles.get(index)!.name };
        }
        return initialData.find(initialItem => initialItem.id === item.id) || item;
    });


    const formData = new FormData();
    formData.append('items', JSON.stringify(itemsForPayload));

    newFiles.forEach((file, index) => {
        formData.append(`file-${index}`, file);
    });

    const result = await updateAction(formData);

    if (result.success) {
      toast({
        title: "Content Saved!",
        description: "The page content has been updated successfully.",
      });
      // Reset form with new data to get Storage URLs instead of data URIs
       const updatedItems = await fetchAction();
       form.reset({
         mediaItems: updatedItems.map(item => ({...item, mediaType: item.mediaType || 'image'}))
       });
       
       // Clean up all temporary URLs and reset state
       objectUrls.forEach(url => URL.revokeObjectURL(url));
       setObjectUrls(new Map());
       setNewFiles(new Map());

    } else {
      toast({
        title: "Error Saving",
        description: result.message,
        variant: "destructive",
      });
    }
    setIsSubmitting(false);
  }
  
  const watchedItems = form.watch('mediaItems');
  const { dirtyFields } = form.formState;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="space-y-6">
          {fields.map((field, index) => (
            <Card 
                key={field.id} 
                className={cn(
                    "overflow-hidden transition-all duration-300",
                    dirtyFields.mediaItems?.[index] && "border-orange-400 shadow-lg shadow-orange-500/10"
                )}
            >
                <CardHeader className="flex flex-row items-center justify-between bg-muted/50 py-3 px-4">
                     <h4 className="font-medium">Item {index + 1}</h4>
                     <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                        onClick={() => remove(index)}
                    >
                        <Trash2 className="h-4 w-4"/>
                        <span className="sr-only">Remove Item</span>
                    </Button>
                </CardHeader>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1 space-y-2">
                            <FormLabel>Media</FormLabel>
                            <div className="relative aspect-video rounded-md overflow-hidden border">
                                {watchedItems[index]?.mediaType === 'video' ? (
                                    <video src={watchedItems[index]?.src} controls className="w-full h-full object-contain bg-black" />
                                ) : (
                                    <Image
                                        src={watchedItems[index]?.src || 'https://placehold.co/600x400.png'}
                                        alt={watchedItems[index]?.alt || 'Media item'}
                                        fill
                                        className="object-contain"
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
                            name={`mediaItems.${index}.title`}
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Title</FormLabel>
                                <FormControl>
                                <Input placeholder="Item title" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name={`mediaItems.${index}.mediaBy`}
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Media By (Optional)</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., John Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`mediaItems.${index}.description`}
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
                                    <Textarea placeholder="Item description" {...field} />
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
        
        {isSubmitting && (
            <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Uploading files, please wait...</p>
                <Progress value={isSubmitting ? undefined : 100} className="w-full" />
            </div>
        )}

        <div className="flex justify-between items-center">
            <Button 
                type="button" 
                variant="outline"
                onClick={() => append({ 
                    src: 'https://placehold.co/1200x800.png', 
                    alt: 'New item placeholder',
                    title: 'New Item Title',
                    description: 'New item description.',
                    mediaBy: '',
                    mediaType: 'image',
                })}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Item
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
