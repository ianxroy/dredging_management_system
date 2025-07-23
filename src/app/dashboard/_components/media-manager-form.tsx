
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
import { Save, Upload, Trash2, PlusCircle, Loader2, Sparkles, CheckCircle, AlertCircle } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CarouselItem } from "@/lib/types";
import { generateDescription } from "@/ai/flows/generate-description";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { updateMediaItem, deleteMediaItem } from "@/app/actions";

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
  collectionName: 'carousel' | 'accomplishments';
  onItemsChange: () => void;
}

type UploadState = {
    progress: number;
    status: 'uploading' | 'saving' | 'success' | 'error' | 'idle';
    error?: string;
}

export function MediaManagerForm({ initialData, collectionName, onItemsChange }: MediaManagerFormProps) {
  const { toast } = useToast();
  const [generatingIndex, setGeneratingIndex] = React.useState<number | null>(null);
  const [uploadStates, setUploadStates] = React.useState<Map<number, UploadState>>(new Map());
  const fileInputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mediaItems: initialData.map(item => ({...item, id: item.id || '', mediaType: item.mediaType || 'image'})),
    },
    mode: "onChange",
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "mediaItems",
  });
  
  useEffect(() => {
    form.reset({
      mediaItems: initialData.map(item => ({...item, id: item.id || '', mediaType: item.mediaType || 'image'})),
    });
  }, [initialData, form]);

  const setUploadState = (index: number, state: Partial<UploadState>) => {
      setUploadStates(prev => new Map(prev).set(index, { ...prev.get(index)!, ...state }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        toast({ title: "File too large", description: "Please select a file smaller than 50MB.", variant: "destructive" });
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      update(index, { ...form.getValues().mediaItems[index], src: objectUrl });
      
      const mediaType = file.type.startsWith('video/') ? 'video' : 'image';
      form.setValue(`mediaItems.${index}.mediaType`, mediaType);

      handleUpload(file, index);
    }
  };

  const handleUpload = (file: File, index: number) => {
    const currentItem = form.getValues().mediaItems[index];
    const docId = currentItem.id || `item-${Date.now()}`;
    const storageRef = ref(storage, `${collectionName}/${docId}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setUploadState(index, { progress: 0, status: 'uploading' });

    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadState(index, { progress });
      },
      (error) => {
        console.error("Upload failed:", error);
        setUploadState(index, { status: 'error', error: "Upload failed. Please try again." });
      },
      async () => {
        setUploadState(index, { status: 'saving' });
        try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            
            const updatedItem = {
              ...form.getValues().mediaItems[index],
              id: docId,
              src: downloadURL,
              alt: file.name
            };

            await updateMediaItem({
                collectionName,
                item: updatedItem,
            });

            update(index, updatedItem);
            setUploadState(index, { status: 'success' });
            onItemsChange(); // Notify parent to re-fetch data
        } catch (error) {
            console.error("Failed to save metadata:", error);
            setUploadState(index, { status: 'error', error: "Failed to save data after upload." });
        }
      }
    );
  };

  const handleUpdateMetadata = async (index: number) => {
      const item = form.getValues().mediaItems[index];
      setUploadState(index, { status: 'saving' });
      try {
          await updateMediaItem({ collectionName, item });
          toast({ title: "Saved!", description: "Item details have been updated." });
          setUploadState(index, { status: 'success' });
          onItemsChange();
      } catch (error) {
          toast({ title: "Error", description: "Failed to save details.", variant: "destructive" });
          setUploadState(index, { status: 'error', error: 'Save failed.' });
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
    }, { shouldFocus: true });
  }

  const handleRemoveItem = async (index: number) => {
      const item = fields[index];
      if (!item.id?.startsWith('new-')) { // Only delete if it exists in DB
         await deleteMediaItem({ collectionName, itemId: item.id! });
      }
      remove(index);
      onItemsChange();
      toast({ title: "Item Removed", description: "The media item has been deleted." });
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

  const watchedItems = form.watch('mediaItems');
  
  return (
    <Form {...form}>
      <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
        <div className="space-y-6">
          {fields.map((field, index) => {
            const uploadStatus = uploadStates.get(index);
            const isDirty = form.formState.dirtyFields.mediaItems?.[index];

            return (
              <Card 
                  key={field.id} 
                  className={cn(
                      "overflow-hidden transition-all duration-300",
                      isDirty && "border-primary shadow-lg shadow-primary/10"
                  )}
              >
                  <CardHeader className="flex flex-row items-center justify-between bg-muted/50 py-3 px-4">
                       <h4 className="font-medium">Item {index + 1}</h4>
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
                              {uploadStatus && uploadStatus.status !== 'idle' && (
                                <div className="space-y-1 pt-2">
                                    {uploadStatus.status === 'uploading' && <Progress value={uploadStatus.progress} />}
                                    <div className="flex items-center text-xs text-muted-foreground gap-1.5">
                                        {uploadStatus.status === 'uploading' && <><Loader2 className="h-3 w-3 animate-spin"/>Uploading: {Math.round(uploadStatus.progress)}%</>}
                                        {uploadStatus.status === 'saving' && <><Loader2 className="h-3 w-3 animate-spin"/>Saving...</>}
                                        {uploadStatus.status === 'success' && <><CheckCircle className="h-3 w-3 text-green-500"/>Upload complete</>}
                                        {uploadStatus.status === 'error' && <><AlertCircle className="h-3 w-3 text-destructive"/>{uploadStatus.error}</>}
                                    </div>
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
                            disabled={uploadStatus?.status === 'uploading' || uploadStatus?.status === 'saving'}
                            onClick={() => handleUpdateMetadata(index)}
                          >
                            <Save className="mr-2 h-4 w-4" /> Save Text Changes
                          </Button>
                          </div>
                      </div>
                  </CardContent>
              </Card>
            )
          })}
        </div>
        
        <div className="flex justify-start">
            <Button 
                type="button" 
                variant="outline"
                onClick={handleAddItem}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Item
            </Button>
        </div>
      </form>
    </Form>
  );
}
