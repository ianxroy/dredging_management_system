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
import { Separator } from "@/components/ui/separator";
import { Save, Upload, Trash2, PlusCircle, Loader2 } from "lucide-react";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { CarouselItem } from "@/lib/types";
import { updateCarouselItems } from "@/app/actions";
import React from "react";

const carouselItemSchema = z.object({
  id: z.string().optional(), // ID from firestore, optional for new items
  src: z.string().url(),
  alt: z.string(),
  "data-ai-hint": z.string(),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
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
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      carouselItems: initialData,
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "carouselItems",
  });

  async function onSubmit(data: FormValues) {
    setIsSubmitting(true);
    
    const result = await updateCarouselItems(data.carouselItems);

    if (result.success) {
      toast({
        title: "Settings Saved!",
        description: "The front page content has been updated successfully.",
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
                           
                            <div className="relative aspect-video rounded-md overflow-hidden border">
                                <Image
                                    src={form.watch(`carouselItems.${index}.src`)}
                                    alt={form.watch(`carouselItems.${index}.alt`)}
                                    fill
                                    className="object-cover"
                                />
                                <Button type="button" size="sm" className="absolute top-2 right-2">
                                    <Upload className="mr-2 h-4 w-4"/>
                                    Change
                                </Button>
                            </div>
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
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                <Input placeholder="Carousel slide description" {...field} />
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
                    'data-ai-hint': 'placeholder image',
                    title: 'New Slide Title',
                    description: 'New slide description.'
                })}
            >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Slide
            </Button>
          <Button type="submit" disabled={isSubmitting}>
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
