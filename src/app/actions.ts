"use server";

import { revalidatePath } from "next/cache";
import { collection, getDocs, doc, writeBatch } from "firebase/firestore";
import { ref, uploadString, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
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
    typeof item.description === "string" &&
    (item.mediaType === undefined || item.mediaType === 'image' || item.mediaType === 'video')
  );
}

export async function getCarouselItems(): Promise<CarouselItem[]> {
  try {
    const snapshot = await getDocs(collection(db, CAROUSEL_COLLECTION));
    if (snapshot.empty) {
      console.log("No carousel items found, returning empty array.");
      return [];
    }
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.id.localeCompare(b.id));

    // Validate data structure
    const validItems = items.filter(isCarouselItem);
    return validItems;

  } catch (error) {
    console.error("Error fetching carousel items:", error);
    return []; // Return empty array on error
  }
}

async function uploadMedia(fileDataUrl: string, slideId: string): Promise<string> {
    const storageRef = ref(storage, `carousel/${slideId}`);
    const uploadResult = await uploadString(storageRef, fileDataUrl, 'data_url');
    const downloadURL = await getDownloadURL(uploadResult.ref);
    return downloadURL;
}

export async function updateCarouselItems(items: CarouselItem[]) {
  try {
    const batch = writeBatch(db);
    const collectionRef = collection(db, CAROUSEL_COLLECTION);
    
    // Get existing items to determine which ones to delete
    const existingDocsSnapshot = await getDocs(collectionRef);
    const existingIds = new Set(existingDocsSnapshot.docs.map(doc => doc.id));
    const newIds = new Set(items.map((item, index) => `slide-${index}`));

    // Process new/updated items
    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const docId = `slide-${i}`;
        const docRef = doc(db, CAROUSEL_COLLECTION, docId);
        
        // Create a copy of the item to avoid mutating the original
        const { id, ...itemData } = item; 

        // Check if src is a data URL (new upload)
        if (item.src.startsWith('data:')) {
            const newSrc = await uploadMedia(item.src, docId);
            itemData.src = newSrc; // Update src to the Firebase Storage URL
        }

        batch.set(docRef, itemData);
    }
    
    // Delete items that are no longer in the list
    for (const oldId of existingIds) {
        if (!newIds.has(oldId)) {
            batch.delete(doc(db, CAROUSEL_COLLECTION, oldId));
            // Also delete from storage
            const storageRef = ref(storage, `carousel/${oldId}`);
            try {
              await deleteObject(storageRef);
            } catch (error: any) {
              // It's okay if the file doesn't exist (e.g., error state or never uploaded)
              if (error.code !== 'storage/object-not-found') {
                console.error(`Failed to delete storage object for ${oldId}:`, error);
              }
            }
        }
    }


    await batch.commit();

    // Revalidate paths to show updated data
    revalidatePath("/");
    revalidatePath("/dashboard/settings");

    return { success: true, message: "Carousel updated successfully." };
  } catch (error) {
    console.error("Error updating carousel items:", error);
    if (error instanceof Error) {
        return { success: false, message: `Failed to update carousel: ${error.message}` };
    }
    return { success: false, message: "An unknown error occurred while updating carousel." };
  }
}
