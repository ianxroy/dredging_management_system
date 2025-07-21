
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
import { MediaManagerForm } from "../../_components/media-manager-form";

export function FrontPageForm({ initialData }: { initialData: CarouselItem[] }) {
  
  return (
    <MediaManagerForm 
        initialData={initialData} 
        updateAction={updateCarouselItems}
        fetchAction={getCarouselItems}
    />
  );
}
