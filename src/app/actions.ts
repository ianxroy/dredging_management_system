"use server";

import { revalidatePath } from "next/cache";
import { collection, getDocs, doc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { CarouselItem } from "@/lib/types";

const CAROUSEL_COLLECTION = "carousel-items";

// Type guard to check if an object is a CarouselItem
function isCarouselItem(item: any): item is CarouselItem {
  return (
    item &&
    typeof item.src === "string" &&
    typeof item.alt === "string" &&
    typeof item["data-ai-hint"] === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string"
  );
}

export async function getCarouselItems(): Promise<CarouselItem[]> {
  try {
    const snapshot = await getDocs(collection(db, CAROUSEL_COLLECTION));
    if (snapshot.empty) {
      console.log("No carousel items found, returning empty array.");
      return [];
    }
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Validate data structure
    const validItems = items.filter(isCarouselItem);
    return validItems;

  } catch (error) {
    console.error("Error fetching carousel items:", error);
    return []; // Return empty array on error
  }
}

export async function updateCarouselItems(items: CarouselItem[]) {
  try {
    const batch = writeBatch(db);
    const collectionRef = collection(db, CAROUSEL_COLLECTION);

    // First, delete all existing documents in the collection
    const existingDocsSnapshot = await getDocs(collectionRef);
    existingDocsSnapshot.forEach(doc => {
      batch.delete(doc.ref);
    });

    // Then, add the new items. We'll use their index as the document ID for simplicity and order.
    items.forEach((item, index) => {
      // Create a new object without the 'id' field if it exists
      const { id, ...itemData } = item;
      const docRef = doc(db, CAROUSEL_COLLECTION, `slide-${index}`);
      batch.set(docRef, itemData);
    });

    await batch.commit();

    // Revalidate paths to show updated data
    revalidatePath("/");
    revalidatePath("/dashboard/settings");

    return { success: true, message: "Carousel updated successfully." };
  } catch (error) {
    console.error("Error updating carousel items:", error);
    return { success: false, message: "Failed to update carousel." };
  }
}