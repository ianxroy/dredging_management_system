
"use client"

import React, { useState, useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Save, Upload, Trash2, PlusCircle, Loader2, Sparkles, AlertCircle, ArrowUp, ArrowDown } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CarouselItem } from "@/lib/types";
import { generateDescription } from "@/ai/flows/generate-description";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { updateMediaItem, deleteMediaItem, updateMediaOrder } from "@/app/actions";

const mediaItemSchema = z.object({
  id: z.string().optional(),
  src: z.string().min(1, "Media source is required."),
  alt: z.string(),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  mediaBy: z.string().optional(),
  mediaType: z.enum(['image', 'video']).optional().default('image'),
  order: z.number().optional(),
});

const formSchema = z.object({
  mediaItems: z.array(mediaItemSchema),
});

type FormValues = z.infer<typeof formSchema>;

interface MediaManagerFormProps {
  initialData: CarouselItem[];
  collectionName: "carousel-items" | "accomplishments";
}

export function MediaManagerForm({ initialData, collectionName }: MediaManagerFormProps) {
  const { toast } = useToast();
  const [generatingIndex, setGeneratingIndex] = useState<number | null>(null);
  const [savingIndex, setSavingIndex] = useState<number | null>(null);
  const [previews, setPreviews] = useState<Record<number, string | null>>({});
  const fileInputRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const [isOrderSaving, setIsOrderSaving] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mediaItems: [],
    },
    mode: "onChange",
  });
  
  useEffect(() => {
    form.reset({
      mediaItems: initialData.map((item, index) => ({
        ...item, 
        id: item.id || '', 
        mediaType: item.mediaType || 'image',
        order: item.order ?? index
      })),
    });
  }, [initialData, form]);


  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "mediaItems",
  });
  
  const isOrderDirty = fields.some((field, index) => field.order !== index);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) { // 100MB limit
        toast({ title: "File too large", description: "Please select a file smaller than 100MB.", variant: "destructive" });
        return;
      }

      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
      form.setValue(`mediaItems.${index}.mediaType`, mediaType, { shouldDirty: true });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [index]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveItem = async (index: number) => {
    const itemData = form.getValues().mediaItems[index];
    
    // Manually trigger validation for the single item being saved.
    const validationResult = mediaItemSchema.safeParse(itemData);
    if (!validationResult.success) {
      toast({
        title: "Validation Error",
        description: validationResult.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
        variant: 'destructive',
      });
      return;
    }

    setSavingIndex(index);
    try {
      const { src, ...itemToSave } = itemData;

      const result = await updateMediaItem({
        collectionName,
        item: {
          ...itemToSave,
          id: itemToSave.id || `item-${Date.now()}`
        },
        mediaDataUrl: previews[index] || undefined,
        originalSrc: src
      });

      if (result.success && result.updatedItem) {
        form.setValue(`mediaItems.${index}`, result.updatedItem, {
            shouldValidate: true,
            shouldDirty: false,
        });
        toast({ title: "Saved!", description: `Item "${itemData.title}" has been saved.` });
        setPreviews(prev => ({ ...prev, [index]: null })); // Clear preview after successful save
      } else {
        throw new Error(result.message || "Failed to save item.");
      }
    } catch (error) {
      console.error("Save failed:", error);
      toast({
        title: "Error Saving",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
        variant: "destructive",
      });
    } finally {
      setSavingIndex(null);
    }
  };
  
  const handleAddItem = () => {
      append({ 
        id: `new-${Date.now()}`,
        src: 'https://placehold.co/1200x800.png', 
        alt: 'New item placeholder',
        title: 'New Item Title',
        description: 'New item description.',
        mediaBy: '',
        mediaType: 'image',
        order: fields.length
    }, { shouldFocus: true });
  }

  const handleRemoveItem = async (index: number) => {
    const item = fields[index];
    if (item.id?.startsWith('new-')) {
      remove(index);
      return;
    }

    const result = await deleteMediaItem({ collectionName, itemId: item.id! });
    if (result.success) {
      remove(index);
      toast({ title: "Item Removed", description: "The media item has been deleted." });
    } else {
      toast({
        title: "Deletion Failed",
        description: result.message || "Could not delete the item from the server.",
        variant: "destructive",
      });
    }
  };

  const handleSaveOrder = async () => {
    setIsOrderSaving(true);
    const orderedIds = form.getValues().mediaItems.map(item => item.id!);
    const result = await updateMediaOrder({ collectionName, orderedIds });

    if (result.success) {
      // Update the "order" property in the form state to clear dirty state
      const updatedItems = form.getValues().mediaItems.map((item, index) => ({
        ...item,
        order: index
      }));
      form.reset({ mediaItems: updatedItems });
      toast({ title: "Order Saved", description: "The new sequence has been saved." });
    } else {
      toast({
        title: "Failed to Save Order",
        description: result.message,
        variant: "destructive",
      });
    }
    setIsOrderSaving(false);
  };


  const handleGenerateDescription = async (index: number) => {
    const title = form.getValues(`mediaItems.${index}.title`);
    const mediaType = form.getValues(`mediaItems.${index}.mediaType`);

    if (!title) {
        toast({ title: "Title Required", description: "Please enter a title before generating a description.", variant: "destructive" });
        return;
    }

    setGeneratingIndex(index);
    try {
        const result = await generateDescription({ title, mediaType });
        form.setValue(`mediaItems.${index}.description`, result.description, { shouldValidate: true, shouldDirty: true });
        toast({ title: "Description Generated!", description: "The AI-powered description has been added." });
    } catch (error) {
        console.error("Failed to generate description:", error);
        toast({ title: "Generation Failed", description: "Could not generate a description at this time.", variant: "destructive" });
    } finally {
        setGeneratingIndex(null);
    }
  };
  
  return (
    <Form {...form}>
      <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-6">
          {fields.map((field, index) => {
             const watchedItem = form.watch(`mediaItems.${index}`);
             const displaySrc = previews[index] || watchedItem.src;
             const isNewUnsaved = field.id.startsWith('new-');
             const isSavingThis = savingIndex === index;

            return (
              <Card 
                  key={field.id} 
                  className={cn(
                      "overflow-hidden transition-all duration-300",
                      form.formState.dirtyFields.mediaItems?.[index] && "border-primary shadow-lg shadow-primary/10"
                  )}
              >
                  <CardHeader className="flex flex-row items-center justify-between bg-muted/50 py-2 px-4">
                       <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => move(index, index - 1)}
                            disabled={index === 0}
                          >
                            <ArrowUp className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => move(index, index + 1)}
                            disabled={index === fields.length - 1}
                          >
                            <ArrowDown className="h-4 w-4" />
                          </Button>
                         <h4 className="font-medium">Item {index + 1}</h4>
                       </div>
                       <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                          onClick={() => handleRemoveItem(index)}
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
                                  {watchedItem?.mediaType === 'video' ? (
                                      <video src={displaySrc} controls className="w-full h-full object-contain bg-black" />
                                  ) : (
                                      <Image
                                          src={displaySrc || 'https://placehold.co/600x400.png'}
                                          alt={watchedItem?.alt || 'Media item'}
                                          fill
                                          className="object-contain"
                                      />
                                  )}
                              </div>
                               <FormControl>
                                  <Input 
                                      type="file" 
                                      className="hidden"
                                      accept="image/*,video/*"
                                      ref={el => fileInputRefs.current[index] = el}
                                      onChange={(e) => handleFileChange(e, index)}
                                  />
                              </FormControl>
                              <Button type="button" size="sm" variant="outline" className="w-full" onClick={() => fileInputRefs.current[index]?.click()}>
                                  <Upload className="mr-2 h-4 w-4"/>
                                  {isNewUnsaved ? 'Upload Media' : 'Change Media'}
                              </Button>
                               {previews[index] && (
                                <div className="flex items-center text-xs text-amber-600 gap-1.5 p-2 bg-amber-50 border border-amber-200 rounded-md">
                                    <AlertCircle className="h-4 w-4"/>
                                    <span>Unsaved changes. Click "Save Item" to apply.</span>
                                </div>
                              )}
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
                          <Button 
                            type="button" 
                            size="sm"
                            disabled={isSavingThis}
                            onClick={() => handleSaveItem(index)}
                          >
                             {isSavingThis ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                             ) : (
                                <Save className="mr-2 h-4 w-4" />
                             )}
                             Save Item
                          </Button>
                          </div>
                      </div>
                  </CardContent>
              </Card>
            )
          })}
        </div>
        
        <div className="flex justify-between items-center">
            <Button 
                type="button" 
                variant="outline"
                onClick={handleAddItem}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Item
            </Button>

            {isOrderDirty && (
              <Button
                type="button"
                onClick={handleSaveOrder}
                disabled={isOrderSaving}
              >
                {isOrderSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Order
              </Button>
            )}
        </div>
      </form>
    </Form>
  );
}
