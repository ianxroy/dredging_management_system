"use server";

import { revalidatePath } from "next/cache";
import { collection, getDocs, doc, writeBatch, addDoc, serverTimestamp, query, where, updateDoc, getDoc, setDoc, documentId } from "firebase/firestore";
import { ref, uploadString, getDownloadURL, deleteObject, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import type { CarouselItem, Project, ProjectRequest, User, Notification } from "@/lib/types";
import { z } from "zod";

const CAROUSEL_COLLECTION = "carousel-items";
const PROJECTS_COLLECTION = "projects";
const REQUESTS_COLLECTION = "project-requests";
const USERS_COLLECTION = "users";
const NOTIFICATIONS_COLLECTION = "notifications";

// Type guard to check if an object is a CarouselItem
function isCarouselItem(item: any): item is CarouselItem {
  return (
    item &&
    typeof item.src === "string" &&
    typeof item.alt === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string" &&
    (item.mediaType === undefined || item.mediaType === 'image' || item.mediaType === 'video')
  );
}

export async function getCarouselItems(): Promise<CarouselItem[]> {
  try {
    const snapshot = await getDocs(collection(db, CAROUSEL_COLLECTION));
    if (snapshot.empty) {
      return [];
    }
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a,b) => a.id.localeCompare(b.id));
    const validItems = items.filter(isCarouselItem);
    return validItems;
  } catch (error) {
    console.error("Error fetching carousel items:", error);
    return [];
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
    
    const existingDocsSnapshot = await getDocs(collectionRef);
    const existingIds = new Set(existingDocsSnapshot.docs.map(doc => doc.id));
    const newIds = new Set(items.map((item, index) => `slide-${index}`));

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const docId = `slide-${i}`;
        const docRef = doc(db, CAROUSEL_COLLECTION, docId);
        
        const { id, ...itemData } = item; 

        if (item.src.startsWith('data:')) {
            const newSrc = await uploadMedia(item.src, docId);
            itemData.src = newSrc;
        }
        batch.set(docRef, itemData);
    }
    
    for (const oldId of existingIds) {
        if (!newIds.has(oldId)) {
            batch.delete(doc(db, CAROUSEL_COLLECTION, oldId));
            const storageRef = ref(storage, `carousel/${oldId}`);
            try {
              await deleteObject(storageRef);
            } catch (error: any) {
              if (error.code !== 'storage/object-not-found') {
                console.error(`Failed to delete storage object for ${oldId}:`, error);
              }
            }
        }
    }

    await batch.commit();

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


// --- Project Request Actions (LGU -> Admin) ---

const requestFormSchema = z.object({
  riverName: z.string().min(1, 'River name is required.'),
  location: z.string().min(1, 'Location is required.'),
  requesterId: z.string().min(1, 'Requester ID is required.'),
  letterRequest: z
    .instanceof(File)
    .refine((file) => file.size > 0, 'Letter of request is required.')
    .refine((file) => file.size <= 5_000_000, `Max file size is 5MB.`),
  pictures: z
    .array(z.instanceof(File))
    .min(1, 'At least one picture is required.')
    .max(5, 'You can upload a maximum of 5 pictures.'),
});


export async function submitProjectRequest(formData: FormData) {
  try {
    const parsed = requestFormSchema.safeParse({
        riverName: formData.get('riverName'),
        location: formData.get('location'),
        requesterId: formData.get('requesterId'),
        letterRequest: formData.get('letterRequest'),
        pictures: formData.getAll('pictures'),
    });

    if (!parsed.success) {
      throw new Error(parsed.error.errors.map(e => e.message).join(', '));
    }
    const { riverName, location, requesterId, letterRequest, pictures } = parsed.data;

    const requestDocRef = doc(collection(db, REQUESTS_COLLECTION));
    const requestId = requestDocRef.id;

    // Upload letter
    const letterRef = ref(storage, `project-requests/${requestId}/letter-${letterRequest.name}`);
    await uploadBytes(letterRef, letterRequest);
    const letterUrl = await getDownloadURL(letterRef);

    // Upload pictures
    const pictureUrls = await Promise.all(
      pictures.map(async (picture, index) => {
        const pictureRef = ref(storage, `project-requests/${requestId}/picture_${index}-${picture.name}`);
        await uploadBytes(pictureRef, picture);
        return getDownloadURL(pictureRef);
      })
    );

    // Save to Firestore
    await setDoc(requestDocRef, {
      riverName,
      location,
      requesterId,
      letterUrl,
      pictureUrls,
      requestDate: serverTimestamp(),
      status: 'Pending',
    });

    revalidatePath('/dashboard/requests');
    return { success: true, message: "Project request submitted successfully." };

  } catch (error) {
    console.error("Error submitting project request:", error);
    return { success: false, message: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}

export async function getProjectRequests(): Promise<ProjectRequest[]> {
    try {
        const q = query(collection(db, REQUESTS_COLLECTION), where("status", "==", "Pending"));
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return [];
        }
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                requestDate: data.requestDate.toDate().toISOString(),
            } as ProjectRequest;
        });
    } catch (error) {
        console.error("Error fetching project requests:", error);
        return [];
    }
}


// --- Project Management Actions (Admin) ---

export async function createProjectFromRequest(data: {
    requestId: string;
    requesterId: string;
    projectName: string;
    projectLocation: string;
    dredgeDpcn: string;
    equipmentType: string;
    facilitatorId: string;
}) {
    const { requestId, requesterId, ...projectData } = data;
    const projectRef = doc(collection(db, PROJECTS_COLLECTION));
    const requestRef = doc(db, REQUESTS_COLLECTION, requestId);
    const notificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));

    const batch = writeBatch(db);

    const newProject: Omit<Project, 'id'> = {
        name: projectData.projectName,
        location: projectData.projectLocation,
        equipment: [projectData.dredgeDpcn], // Start with the main dredge
        facilitatorId: projectData.facilitatorId,
        startDate: new Date().toISOString(),
        durationDays: 0, // Admin can set this later
        targetVolume: 0, // Admin can set this later
        adminNotes: [],
        progressUpdates: [],
    };
    
    batch.set(projectRef, newProject);
    batch.update(requestRef, { status: 'Accepted' });

    // Create notification for LGU user
    const notification = {
        userId: requesterId,
        message: `Your project request "${projectData.projectName}" has been approved.`,
        link: `/lgu-dashboard/projects/${projectRef.id}`,
        read: false,
        timestamp: serverTimestamp(),
    };
    batch.set(notificationRef, notification);

    try {
        await batch.commit();
        revalidatePath('/dashboard/requests');
        revalidatePath('/dashboard/projects');
        revalidatePath('/dashboard');
        revalidatePath(`/lgu-dashboard`); // Revalidate LGU dashboard for new notifications
        return { success: true, message: 'Project created successfully!' };
    } catch (error) {
        console.error("Error creating project:", error);
        return { success: false, message: 'Failed to create project.' };
    }
}

export async function getProjects(): Promise<Project[]> {
    try {
        const snapshot = await getDocs(collection(db, PROJECTS_COLLECTION));
        if(snapshot.empty) return [];
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as Project));
    } catch (error) {
        console.error("Error fetching projects:", error);
        return [];
    }
}

export async function getUsers(role?: User['role']): Promise<User[]> {
     try {
        // This is a placeholder. In a real app, you would fetch from a 'users' collection.
        // For now, we'll manually create some users to make the app work.
        const allUsers: User[] = [
            {
                id: 'user-admin-01',
                name: 'Admin User',
                email: 'admin@dpwh.gov.ph',
                role: 'Admin',
                avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=3399CC&color=fff'
            },
            {
                id: 'user-facilitator-01',
                name: 'Juan Dela Cruz',
                email: 'juan.delacruz@dpwh.gov.ph',
                role: 'Facilitator',
                avatar: 'https://ui-avatars.com/api/?name=Juan+Dela+Cruz&background=3399CC&color=fff'
            },
            {
                id: 'user-facilitator-02',
                name: 'Maria Clara',
                email: 'maria.clara@dpwh.gov.ph',
                role: 'Facilitator',
                avatar: 'https://ui-avatars.com/api/?name=Maria+Clara&background=3399CC&color=fff'
            },
            {
                id: 'user-lgu-01',
                name: 'LGU Representative',
                email: 'lgu.rep@gov.ph',
                role: 'LGU',
                avatar: 'https://ui-avatars.com/api/?name=LGU+Rep&background=33CC99&color=fff'
            }
        ];
        
        // This simulates adding these users to Firestore if they don't exist.
        // In a real app, you'd have a user management system.
        const usersRef = collection(db, USERS_COLLECTION);
        const snapshot = await getDocs(usersRef);
        if (snapshot.docs.length < allUsers.length) {
            const batch = writeBatch(db);
            allUsers.forEach(user => {
                const docRef = doc(db, USERS_COLLECTION, user.id);
                batch.set(docRef, user);
            });
            await batch.commit();
        }


        if (role) {
            const q = query(collection(db, USERS_COLLECTION), where("role", "==", role));
            const roleSnapshot = await getDocs(q);
            if (roleSnapshot.empty) return [];
            return roleSnapshot.docs.map(d => d.data() as User);
        }

        const allUsersSnapshot = await getDocs(collection(db, USERS_COLLECTION));
        if (allUsersSnapshot.empty) return [];
        return allUsersSnapshot.docs.map(d => d.data() as User);

    } catch (error) {
        console.error("Error fetching users:", error);
        return [];
    }
}

// --- Notification Actions ---

export async function getNotifications(userId: string): Promise<Notification[]> {
    try {
        const q = query(
            collection(db, NOTIFICATIONS_COLLECTION), 
            where("userId", "==", userId)
        );
        const snapshot = await getDocs(q);
        if (snapshot.empty) return [];
        
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                timestamp: data.timestamp?.toDate().toISOString() || new Date().toISOString(),
            } as Notification;
        }).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    } catch (error) {
        console.error(`Error fetching notifications for user ${userId}:`, error);
        return [];
    }
}

export async function markNotificationsAsRead(userId: string, notificationIds: string[]) {
    try {
        const batch = writeBatch(db);
        notificationIds.forEach(id => {
            const notifRef = doc(db, NOTIFICATIONS_COLLECTION, id);
            batch.update(notifRef, { read: true });
        });
        await batch.commit();

        revalidatePath('/dashboard');
        revalidatePath('/facilitator-dashboard');
        revalidatePath('/lgu-dashboard');
        return { success: true };
    } catch (error) {
        console.error("Error marking notifications as read:", error);
        return { success: false, message: "Failed to update notifications." };
    }
}
