

"use server";

import { revalidatePath } from "next/cache";
import { collection, getDocs, doc, writeBatch, addDoc, serverTimestamp, query, where, updateDoc, getDoc, setDoc, documentId, Timestamp, deleteDoc, orderBy, limit, arrayUnion } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import type { CarouselItem, Project, ProjectRequest, User, Notification, ProgressUpdate, CompletionData, ExcelTemplate, RemarkCategory, RemarkSubCategory, Equipment, RegistrationRequest, UserStatus, UserRole, Region } from "@/lib/types";
import { z } from "zod";
import { equipmentData } from "@/lib/equipment";
// import { getAuth } from "@/lib/firebase-admin";

const CAROUSEL_COLLECTION = "carousel-items";
const ACCOMPLISHMENTS_COLLECTION = "accomplishments";
const PROJECTS_COLLECTION = "projects";
const REQUESTS_COLLECTION = "project-requests";
const USERS_COLLECTION = "users";
const NOTIFICATIONS_COLLECTION = "notifications";
const CONFIG_COLLECTION = "configuration";
const INQUIRIES_COLLECTION = "inquiries";
const EQUIPMENT_COLLECTION = "equipment";
const REGISTRATION_REQUESTS_COLLECTION = "registration-requests";
const CONVERSATIONS_COLLECTION = "conversations";


// --- Auth and User Actions ---

export async function getUserById(userId: string): Promise<User | null> {
    try {
        const userRef = doc(db, USERS_COLLECTION, userId);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) return null;
        
        const data = userDoc.data();
        
        const user: User = {
            ...data,
            id: userDoc.id,
            lastSeen: data.lastSeen instanceof Timestamp ? data.lastSeen.toDate().toISOString() : undefined,
        } as User;
        
        return user;

    } catch (error) {
        console.error("Error fetching user by ID:", error);
        return null;
    }
}

export async function updateUserPresence(userId: string, isOnline: boolean) {
    if (!userId) return;
    try {
        const userRef = doc(db, USERS_COLLECTION, userId);
        await updateDoc(userRef, {
            isOnline,
            lastSeen: serverTimestamp()
        });
    } catch (error) {
        console.error("Error updating user presence:", error);
    }
}


export async function updateUserProfilePicture(userId: string, dataUrl: string) {
    try {
        const avatarRef = ref(storage, `avatars/${userId}/profile.png`);
        
        // Convert data URL to blob for upload
        const response = await fetch(dataUrl);
        const blob = await response.blob();

        await uploadBytes(avatarRef, blob);
        const downloadURL = await getDownloadURL(avatarRef);

        const userRef = doc(db, USERS_COLLECTION, userId);
        await updateDoc(userRef, { avatar: downloadURL });

        revalidatePath('/', 'layout');
        return { success: true, message: "Profile picture updated successfully.", newAvatarUrl: downloadURL };
    } catch (error) {
        console.error("Error updating profile picture:", error);
        return { success: false, message: "Failed to update profile picture." };
    }
}


export async function getRegistrationRequests(region?: Region): Promise<RegistrationRequest[]> {
    try {
        const constraints = [where("status", "==", "pending")];
        if (region && region !== 'National') {
            constraints.push(where("region", "==", region));
        }
        const q = query(collection(db, REGISTRATION_REQUESTS_COLLECTION), ...constraints);
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return [];
        }
        
        const allRequests = snapshot.docs.map(doc => ({
            ...doc.data(),
            id: doc.id,
            timestamp: doc.data().timestamp.toDate().toISOString(),
        } as RegistrationRequest));

        return allRequests;

    } catch (error) {
        console.error("Error fetching registration requests:", error);
        return [];
    }
}

export async function approveRegistrationRequest(requestId: string, userId: string) {
    try {
        const requestRef = doc(db, REGISTRATION_REQUESTS_COLLECTION, requestId);
        const userRef = doc(db, USERS_COLLECTION, userId);

        const batch = writeBatch(db);
        batch.update(requestRef, { status: 'approved' });
        batch.update(userRef, { status: 'approved' });
        
        // Notify user of approval
        const notificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
        const notification: Omit<Notification, 'id' | 'timestamp'> = {
            userId: userId,
            message: `Congratulations! Your registration has been approved. You can now log in.`,
            link: `/login`,
            read: false,
        };
        batch.set(notificationRef, { ...notification, timestamp: serverTimestamp() });
        
        await batch.commit();

        revalidatePath('/dashboard/user-requests');
        return { success: true, message: "User approved successfully." };
    } catch (error) {
        console.error("Error approving registration:", error);
        return { success: false, message: "Failed to approve registration." };
    }
}

export async function rejectRegistrationRequest(requestId: string, userId: string, reason: string) {
     try {
        const requestRef = doc(db, REGISTRATION_REQUESTS_COLLECTION, requestId);
        const userRef = doc(db, USERS_COLLECTION, userId);

        const batch = writeBatch(db);
        // Delete the user document and the registration request
        batch.delete(userRef);
        batch.delete(requestRef);
        
        // Notify user of rejection - we are not creating a persistent notification
        // as the user will be deleted. This would need an external service like email.
        // For now, we'll skip sending a notification upon rejection/deletion.

        // Delete user from Firebase Auth
        // await getAuth().deleteUser(userId); // Temporarily disabled to resolve SDK conflict
        
        await batch.commit();

        revalidatePath('/dashboard/user-requests');
        return { success: true, message: "User rejected and deleted successfully." };
    } catch (error) {
        console.error("Error rejecting registration:", error);
        return { success: false, message: "Failed to reject and delete registration." };
    }
}

export async function updateUser(userData: { userId: string } & Partial<User>) {
    try {
        const { userId, ...updateData } = userData;
        const userRef = doc(db, USERS_COLLECTION, userId);
        
        await updateDoc(userRef, updateData);

        const updatedUserDoc = await getDoc(userRef);
        const updatedUser = { id: updatedUserDoc.id, ...updatedUserDoc.data() } as User;
        
        revalidatePath('/dashboard/users');
        return { success: true, message: "User updated successfully.", user: updatedUser };
    } catch (error) {
        console.error("Error updating user:", error);
        return { success: false, message: "Failed to update user details." };
    }
}

export async function updateUserRole(data: { userId: string; role: UserRole, region?: Region }) {
    try {
        const { userId, role, region } = data;
        const userRef = doc(db, USERS_COLLECTION, userId);
        const updateData: {role: UserRole, region?: Region} = { role };
        if(region) {
          updateData.region = region;
        }
        await updateDoc(userRef, updateData);

        revalidatePath('/dashboard/users');
        return { success: true, message: "User role and region updated successfully." };
    } catch (error) {
        console.error("Error updating user role:", error);
        return { success: false, message: "Failed to update user role." };
    }
}


export async function updateUserStatus(data: { userId: string; status: UserStatus }) {
    try {
        const { userId, status } = data;
        const userRef = doc(db, USERS_COLLECTION, userId);
        await updateDoc(userRef, { status });

        revalidatePath('/dashboard/users');
        return { success: true, message: "User status updated." };
    } catch (error) {
        console.error("Error updating user status:", error);
        return { success: false, message: "Failed to update user status." };
    }
}

export async function deleteUser(userId: string) {
    try {
        const userRef = doc(db, USERS_COLLECTION, userId);
        await deleteDoc(userRef);

        // Also delete the user from Firebase Auth
        // await getAuth().deleteUser(userId); // Temporarily disabled to resolve SDK conflict

        revalidatePath('/dashboard/users');
        return { success: true, message: "User deleted successfully." };
    } catch (error) {
        console.error("Error deleting user:", error);
        return { success: false, message: "Failed to delete user." };
    }
}



// Type guard to check if an object is a CarouselItem
function isCarouselItem(item: any): item is CarouselItem {
  return (
    item &&
    typeof item.src === "string" &&
    typeof item.alt === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string" &&
    (item.order === undefined || typeof item.order === 'number') &&
    (item.mediaBy === undefined || typeof item.mediaBy === "string") &&
    (item.mediaType === undefined || item.mediaType === 'image' || item.mediaType === 'video')
  );
}

// --- Content Management Actions (Admin) ---

export async function updateMediaOrder(data: { collectionName: string; orderedIds: string[] }) {
    try {
        const { collectionName, orderedIds } = data;
        const batch = writeBatch(db);
        
        orderedIds.forEach((id, index) => {
            const docRef = doc(db, collectionName, id);
            batch.update(docRef, { order: index });
        });
        
        await batch.commit();

        revalidatePath("/");
        revalidatePath("/accomplishment");
        
        return { success: true, message: "Item order updated successfully." };

    } catch (error) {
        console.error(`Error updating item order in ${collectionName}:`, error);
        return { success: false, message: "Failed to update item order." };
    }
}

export async function updateMediaItem(data: {
  collectionName: string;
  item: Omit<CarouselItem, 'src'> & { id: string };
  mediaDataUrl?: string;
  originalSrc?: string;
}) {
  try {
    const { collectionName, item, mediaDataUrl, originalSrc } = data;
    const { id, ...itemToSave } = item;
    
    const docRef = doc(db, collectionName, id);

    if (mediaDataUrl) {
      const storageRef = ref(storage, `${collectionName}/${id}-${Date.now()}`);
      const response = await fetch(mediaDataUrl);
      const blob = await response.blob();
      await uploadBytes(storageRef, blob);
      (itemToSave as CarouselItem).src = await getDownloadURL(storageRef);
    } else {
        (itemToSave as CarouselItem).src = originalSrc || '';
    }

    await setDoc(docRef, itemToSave, { merge: true });

    revalidatePath("/");
    revalidatePath("/accomplishment");
    revalidatePath("/dashboard/customize-page");
    revalidatePath("/dashboard/accomplishments");

    return { success: true, message: "Item updated successfully.", updatedItem: {id, ...itemToSave} as CarouselItem };
  } catch (error) {
    console.error(`Error updating item in ${collectionName}:`, error);
    return { success: false, message: "Failed to update item." };
  }
}


export async function deleteMediaItem(data: {collectionName: string, itemId: string}) {
    try {
        const { collectionName, itemId } = data;
        
        const docRef = doc(db, collectionName, itemId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const item = docSnap.data() as CarouselItem;
            // Delete from Storage if it's a firebase storage URL
            if (item.src.includes('firebasestorage.googleapis.com')) {
                try {
                    const storageRef = ref(storage, item.src);
                    await deleteObject(storageRef);
                } catch (storageError: any) {
                    if (storageError.code !== 'storage/object-not-found') {
                        throw storageError; // Re-throw other storage errors
                    }
                    console.warn(`Storage object not found for ${item.src}, proceeding to delete Firestore doc.`);
                }
            }
        }
        
        // Delete from Firestore
        await deleteDoc(docRef);
        
        revalidatePath("/");
        revalidatePath("/accomplishment");
        revalidatePath("/dashboard/customize-page");
        revalidatePath("/dashboard/accomplishments");
        
        return { success: true, message: "Item deleted successfully." };
    } catch (error) {
        console.error(`Error deleting item from ${data.collectionName}:`, error);
        return { success: false, message: "Failed to delete item." };
    }
}



export async function getCarouselItems(region?: Region): Promise<CarouselItem[]> {
  try {
    const constraints: any[] = [orderBy("order", "asc")];
    if (region && region !== 'National') {
        constraints.push(where("region", "==", region));
    }
    
    const q = query(collection(db, CAROUSEL_COLLECTION), ...constraints);
    const snapshot = await getDocs(q);
    if (snapshot.empty) return [];
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return items.filter(isCarouselItem);
  } catch (error) {
    console.error("Error fetching carousel items:", error);
    return [];
  }
}

export async function getAccomplishmentItems(region?: Region): Promise<CarouselItem[]> {
  try {
    const constraints: any[] = [orderBy("order", "asc")];
    if (region && region !== 'National') {
        constraints.push(where("region", "==", region));
    }

    const q = query(collection(db, ACCOMPLISHMENTS_COLLECTION), ...constraints);
    const snapshot = await getDocs(q);
    if (snapshot.empty) return [];
    const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return items.filter(isCarouselItem);
  } catch (error) {
    console.error("Error fetching accomplishment items:", error);
    return [];
  }
}




// --- Project Request Actions (LGU -> Admin) ---

const requestFormSchema = z.object({
  riverName: z.string().min(1, 'River name is required.'),
  location: z.string().min(1, 'Location is required.'),
  requesterId: z.string().min(1, 'Requester ID is required.'),
  region: z.string().min(1, 'Region is required.'),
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
        region: formData.get('region'),
        letterRequest: formData.get('letterRequest'),
        pictures: formData.getAll('pictures'),
    });

    if (!parsed.success) {
      throw new Error(parsed.error.errors.map(e => e.message).join(', '));
    }
    const { riverName, location, requesterId, region, letterRequest, pictures } = parsed.data;

    // Check request limit by fetching all requests for the LGU and filtering in code
    const currentYear = new Date().getFullYear();
    const q = query(
      collection(db, REQUESTS_COLLECTION),
      where("requesterId", "==", requesterId)
    );
    const snapshot = await getDocs(q);
    const requestsThisYear = snapshot.docs.filter(doc => {
        const requestDate = (doc.data().requestDate as Timestamp).toDate();
        return requestDate.getFullYear() === currentYear;
    });

    if (requestsThisYear.length >= 3) {
        return { success: false, message: `You have reached the maximum of 3 project requests for ${currentYear}.` };
    }

    const batch = writeBatch(db);
    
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
    batch.set(requestDocRef, {
      riverName,
      location,
      requesterId,
      region,
      letterUrl,
      pictureUrls,
      requestDate: serverTimestamp(),
      status: 'Pending',
    });

    // Create notification for Admin
    const adminNotificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
    const adminNotification: Omit<Notification, 'id' | 'timestamp'> = {
        userId: 'user-admin-01', // Hardcoded admin user ID
        message: `New project request submitted for "${riverName}".`,
        link: `/dashboard/requests`,
        read: false,
    };
    batch.set(adminNotificationRef, { ...adminNotification, timestamp: serverTimestamp() });

    // Create notification for LGU user
    const lguNotificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
    const lguNotification: Omit<Notification, 'id' | 'timestamp'> = {
        userId: requesterId,
        message: `Your project request for "${riverName}" has been submitted.`,
        link: `/lgu-dashboard/requests`,
        read: false,
    };
    batch.set(lguNotificationRef, { ...lguNotification, timestamp: serverTimestamp() });


    await batch.commit();

    revalidatePath('/dashboard/requests');
    revalidatePath('/lgu-dashboard/requests');
    return { success: true, message: "Project request submitted successfully." };

  } catch (error) {
    console.error("Error submitting project request:", error);
    if (error instanceof Error && error.message.includes('firestore/indexes')) {
       return { success: false, message: "Database is being configured. Please try again in a few minutes." };
    }
    return { success: false, message: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}

export async function getProjectRequests(region?: Region, lguId?: string): Promise<ProjectRequest[]> {
    try {
        const constraints = [];
        if (lguId) {
            constraints.push(where("requesterId", "==", lguId));
        } else if (region && region !== 'National') {
            constraints.push(where("region", "==", region));
        }
        
        const q = query(collection(db, REQUESTS_COLLECTION), ...constraints);
        
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return [];
        }
        const allRequests = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                requestDate: data.requestDate.toDate().toISOString(),
            } as ProjectRequest;
        });
        
        if(!lguId) { // This is for admin view, only show pending
            return allRequests.filter(req => req.status === 'Pending')
                .sort((a,b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
        }

        // This is for LGU view, show all statuses
        return allRequests.sort((a,b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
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
    office: string;
    dredgeMaster: string;
    projectEngineer: string;
    region: Region;
}) {
    const { requestId, requesterId, ...projectData } = data;
    const projectRef = doc(collection(db, PROJECTS_COLLECTION));
    const requestRef = doc(db, REQUESTS_COLLECTION, requestId);
    
    const requestDoc = await getDoc(requestRef);
    if (!requestDoc.exists()) {
        throw new Error("Request not found");
    }
    const request = requestDoc.data() as ProjectRequest;
    
    const batch = writeBatch(db);

    const newProject: Omit<Project, 'id'> = {
        name: projectData.projectName,
        location: projectData.projectLocation,
        region: request.region, // Inherit region from the request
        equipment: [projectData.dredgeDpcn],
        facilitatorId: projectData.facilitatorId,
        startDate: new Date().toISOString(),
        durationDays: 0, 
        targetVolume: 0,
        adminNotes: [],
        progressUpdates: [],
        dredgingProjectId: '', // To be set by facilitator
        fundingSource: '',
        projectCost: 0,
        eccCncNumber: '',
        crew: [],
        office: projectData.office,
        dredgeMaster: projectData.dredgeMaster,
        projectEngineer: projectData.projectEngineer,
        coordinates: '',
        initialDocuments: [
            { url: request.letterUrl, type: 'Letter of Request', context: 'Initial Request' },
            ...request.pictureUrls.map((url: string, i: number) => ({ url, type: `Site Picture ${i+1}`, context: 'Initial Request' }))
        ]
    };
    
    batch.set(projectRef, newProject);
    batch.update(requestRef, { status: 'Accepted' });

    // Create notification for LGU user
    const lguNotificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
    const lguNotification: Omit<Notification, 'id' | 'timestamp'> = {
        userId: requesterId,
        message: `Your project request "${projectData.projectName}" has been approved.`,
        link: `/lgu-dashboard/projects/${projectRef.id}`,
        read: false,
    };
    batch.set(lguNotificationRef, { ...lguNotification, timestamp: serverTimestamp() });

    // Create notification for Facilitator
    const facilitatorNotificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
    const facilitatorNotification: Omit<Notification, 'id' | 'timestamp'> = {
        userId: projectData.facilitatorId,
        message: `You have been assigned to a new project: "${projectData.projectName}".`,
        link: `/facilitator-dashboard/projects/${projectRef.id}`,
        read: false,
    };
    batch.set(facilitatorNotificationRef, { ...facilitatorNotification, timestamp: serverTimestamp() });


    try {
        await batch.commit();
        revalidatePath('/dashboard/requests');
        revalidatePath('/dashboard/projects');
        revalidatePath('/dashboard');
        revalidatePath(`/lgu-dashboard`);
        revalidatePath(`/facilitator-dashboard`);
        return { success: true, message: 'Project created successfully!' };
    } catch (error) {
        console.error("Error creating project:", error);
        return { success: false, message: 'Failed to create project.' };
    }
}

const updateProjectSchema = z.object({
  id: z.string(),
  dredgingProjectId: z.string().min(1, "Dredging Project ID is required."),
  targetVolume: z.coerce.number().min(0, "Target volume must be a positive number."),
  fundingSource: z.string().min(1, "Funding source is required."),
  durationDays: z.coerce.number().int().min(0, "Duration must be a positive number of days."),
  projectCost: z.coerce.number().min(0, "Project cost must be a positive number."),
  startDate: z.string().min(1, "Start date is required."),
  equipment: z.array(z.string()).min(1, "At least one piece of equipment is required."),
  eccCncNumber: z.string().optional(),
  crew: z.array(z.object({
    name: z.string().min(1, "Crew member name is required."),
    position: z.string().min(1, "Crew member position is required."),
  })).optional(),
  coordinates: z.string().optional(),
});

export async function updateProjectDetails(formData: FormData) {
  try {
    const rawData = {
      id: formData.get('id'),
      dredgingProjectId: formData.get('dredgingProjectId'),
      targetVolume: formData.get('targetVolume'),
      fundingSource: formData.get('fundingSource'),
      durationDays: formData.get('durationDays'),
      projectCost: formData.get('projectCost'),
      startDate: formData.get('startDate'),
      equipment: formData.getAll('equipment'),
      eccCncNumber: formData.get('eccCncNumber'),
      crew: JSON.parse(formData.get('crew') as string || '[]'),
      coordinates: formData.get('coordinates'),
    };
    
    const parsed = updateProjectSchema.safeParse(rawData);

    if (!parsed.success) {
      throw new Error(parsed.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '));
    }
    
    const { id, ...projectData } = parsed.data;

    const projectRef = doc(db, PROJECTS_COLLECTION, id);
    await updateDoc(projectRef, {
      ...projectData,
    });
    
    revalidatePath(`/dashboard/projects/${id}`);
    revalidatePath(`/facilitator-dashboard/projects/${id}`);
    revalidatePath('/dashboard/projects');
    revalidatePath('/facilitator-dashboard');


    return { success: true, message: 'Project details updated successfully.' };
  } catch (error) {
     console.error("Error updating project details:", error);
    return { success: false, message: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}


export async function getProjects(region?: Region): Promise<Project[]> {
    try {
        const constraints = [];
        if (region && region !== 'National') {
            constraints.push(where("region", "==", region));
        }
        const q = query(collection(db, PROJECTS_COLLECTION), ...constraints);
        const snapshot = await getDocs(q);

        if(snapshot.empty) return [];
        return snapshot.docs.map(doc => {
            const data = doc.data();
            const project = {
                id: doc.id,
                ...data,
                // Ensure defaults for new fields if they don't exist in Firestore
                dredgingProjectId: data.dredgingProjectId || '',
                fundingSource: data.fundingSource || '',
                projectCost: data.projectCost || 0,
                eccCncNumber: data.eccCncNumber || '',
                crew: data.crew || [],
                completionData: data.completionData || undefined,
                office: data.office || 'N/A',
                dredgeMaster: data.dredgeMaster || 'N/A',
                projectEngineer: data.projectEngineer || 'N/A',
                coordinates: data.coordinates || '',
                initialDocuments: data.initialDocuments || [],
                region: data.region || 'Region V', // Default for legacy data
            } as Project;

            // Convert Firestore Timestamps to ISO strings if they exist
            if (data.startDate instanceof Timestamp) {
              project.startDate = data.startDate.toDate().toISOString();
            }
             if (Array.isArray(data.progressUpdates)) {
                project.progressUpdates = data.progressUpdates.map((update: any) => {
                    if (update.date instanceof Timestamp) {
                        return { ...update, date: update.date.toDate().toISOString() };
                    }
                    if (update.materials) {
                        update.materials = update.materials.map((material: any) => {
                             if (material.dateDelivered instanceof Timestamp) {
                                return { ...material, dateDelivered: material.dateDelivered.toDate().toISOString() };
                            }
                            return material;
                        });
                    }
                    return update;
                });
            }
            if(data.completionData && data.completionData.completionDate instanceof Timestamp){
                project.completionData!.completionDate = data.completionData.completionDate.toDate().toISOString();
            }

            return project;
        });
    } catch (error) {
        console.error("Error fetching projects:", error);
        return [];
    }
}


export async function getUsers(region?: Region, role?: User['role']): Promise<User[]> {
     try {
        const constraints = [];
        if (region && region !== 'National') {
            constraints.push(where("region", "==", region));
        }
        if (role) {
            constraints.push(where("role", "==", role));
        }

        const q = query(collection(db, USERS_COLLECTION), ...constraints);
        const snapshot = await getDocs(q);
        if (snapshot.empty) return [];
        return snapshot.docs.map(d => {
            const data = d.data();
            return {
                id: d.id, 
                ...data,
                lastSeen: data.lastSeen instanceof Timestamp ? data.lastSeen.toDate().toISOString() : undefined
            }
        }) as User[];

    } catch (error) {
        console.error("Error fetching users:", error);
        return [];
    }
}

// --- Notification Actions ---

export async function getNotifications(userId: string): Promise<Notification[]> {
    if (!userId) {
        return [];
    }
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

export async function markNotificationsAsRead(userId: string) {
    if (!userId) return { success: false, message: "User ID is required." };
    
    try {
        const q = query(
            collection(db, NOTIFICATIONS_COLLECTION),
            where("userId", "==", userId),
            where("read", "==", false)
        );
        const snapshot = await getDocs(q);
        if (snapshot.empty) {
            return { success: true }; // No unread notifications
        }

        const batch = writeBatch(db);
        snapshot.docs.forEach(doc => {
            batch.update(doc.ref, { read: true });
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

// --- Progress Update Actions (Facilitator) ---

export async function submitProgressUpdate(formData: FormData) {
  try {
    const projectId = formData.get('projectId') as string;
    const authorId = formData.get('authorId') as string;
    const attachmentFile = formData.get('attachment') as File | null;
    let attachmentUrl = '';

    const projectRef = doc(db, PROJECTS_COLLECTION, projectId);
    const projectDoc = await getDoc(projectRef);
    if (!projectDoc.exists()) {
      throw new Error("Project not found.");
    }
    const project = projectDoc.data() as Project;
    const progressUpdates = project.progressUpdates || [];

    const newUpdateId = doc(collection(db, 'dummy')).id;

    if (attachmentFile && attachmentFile.size > 0) {
        const attachmentRef = ref(storage, `projects/${projectId}/attachments/${newUpdateId}-${attachmentFile.name}`);
        await uploadBytes(attachmentRef, attachmentFile);
        attachmentUrl = await getDownloadURL(attachmentRef);
    }
    
    const materials = JSON.parse(formData.get('materials') as string || '[]')
        .map((m: any) => ({
            ...m,
            id: doc(collection(db, 'dummy')).id,
        }));
    
    const updateData: Partial<ProgressUpdate> = {
        id: newUpdateId,
        authorId,
        date: new Date().toISOString(),
        remarkCategory: formData.get('remarkCategory') as RemarkCategory,
        remarkSubCategory: formData.get('remarkSubCategory') as RemarkSubCategory,
        notes: formData.get('notes') as string || '',
        coordinates: project.coordinates || 'N/A',
    };

    if (updateData.remarkCategory === 'Operational') {
        Object.assign(updateData, {
            dredgingHours: formData.get('dredgingHours') as string || '00:00',
            hourMeterReading: Number(formData.get('hourMeterReading')) || 0,
            cutDepth: Number(formData.get('cutDepth')) || 0,
            cutAdvance: Number(formData.get('cutAdvance')) || 0,
            cutWidth: Number(formData.get('cutWidth')) || 0,
            volumeDredged: Number(formData.get('volumeDredged')) || 0,
            fuelConsumedDredge: Number(formData.get('fuelConsumedDredge')) || 0,
            fuelConsumedSupport: Number(formData.get('fuelConsumedSupport')) || 0,
            fuelIssuanceNo: formData.get('fuelIssuanceNo') as string || '',
            fuelIssuanceLitres: Number(formData.get('fuelIssuanceLitres')) || 0,
            fuelBalanceInStock: Number(formData.get('fuelBalanceInStock')) || 0,
            fuelTotalStock: Number(formData.get('fuelTotalStock')) || 0,
            fuelCost: Number(formData.get('fuelCost')) || 0,
            activitiesPerformed: formData.get('activitiesPerformed') as any,
            materials,
        });
    }

    if (updateData.remarkCategory === 'Planning / Prep') {
        Object.assign(updateData, { attachmentUrl });
    }

    await updateDoc(projectRef, {
      progressUpdates: [...progressUpdates, updateData],
    });

    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath(`/facilitator-dashboard/projects/${projectId}`);

    return { success: true, message: "Progress update submitted successfully." };
  } catch (error) {
    console.error("Error submitting progress update:", error);
    return { success: false, message: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}

// --- Project Completion ---
export async function completeProject(data: { projectId: string } & Omit<CompletionData, 'completionDate'>) {
    try {
        const { projectId, ...completionData } = data;
        const projectRef = doc(db, PROJECTS_COLLECTION, projectId);

        const projectDoc = await getDoc(projectRef);
        if (!projectDoc.exists()) {
          throw new Error("Project not found.");
        }
        
        const project = projectDoc.data() as Project;
        const progressUpdates = project.progressUpdates || [];
        
        const completionUpdate: Omit<ProgressUpdate, 'id'> = {
          date: new Date().toISOString(),
          remarkCategory: 'Operational',
          remarkSubCategory: 'Completed',
          notes: 'Project has been marked as completed by the facilitator.',
          authorId: project.facilitatorId,
          // Add new fields with default/zero values for the completion entry
          dredgingHours: '00:00',
          hourMeterReading: completionData.finalHourmeterReading,
          cutDepth: 0,
          cutAdvance: 0,
          cutWidth: 0,
          volumeDredged: 0,
          fuelConsumedDredge: 0,
          fuelConsumedSupport: 0,
          fuelIssuanceNo: '',
          fuelIssuanceLitres: 0,
          fuelBalanceInStock: 0,
          fuelTotalStock: 0,
          fuelCost: 0,
          activitiesPerformed: 'Demobilization',
        };

        await updateDoc(projectRef, {
            completionData: {
                ...completionData,
                completionDate: new Date().toISOString()
            },
            progressUpdates: [...progressUpdates, { ...completionUpdate, id: doc(collection(db, 'dummy')).id }]
        });

        revalidatePath(`/dashboard/projects/${projectId}`);
        revalidatePath(`/facilitator-dashboard/projects/${projectId}`);
        revalidatePath('/facilitator-dashboard');

        return { success: true, message: "Project marked as complete!" };

    } catch (error) {
        console.error("Error completing project:", error);
        return { success: false, message: error instanceof Error ? error.message : "An unknown error occurred." };
    }
}


// --- Excel Template Actions ---

export async function saveExcelTemplate(templateData: { name: string; data: string }) {
  try {
    const templateRef = doc(db, CONFIG_COLLECTION, "excel-template");
    await setDoc(templateRef, templateData);
    revalidatePath('/dashboard/templates');
    return { success: true, message: "Excel template saved successfully." };
  } catch (error) {
    console.error("Error saving Excel template:", error);
    return { success: false, message: "Failed to save the template." };
  }
}

export async function getExcelTemplate(): Promise<ExcelTemplate | null> {
  try {
    const templateRef = doc(db, CONFIG_COLLECTION, "excel-template");
    const docSnap = await getDoc(templateRef);
    if (docSnap.exists()) {
      return docSnap.data() as ExcelTemplate;
    }
    return null; 
  } catch (error) {
    console.error("Error fetching Excel template:", error);
    return null;
  }
}

export async function deleteExcelTemplate() {
    try {
      const templateRef = doc(db, CONFIG_COLLECTION, "excel-template");
      await deleteDoc(templateRef);
      revalidatePath('/dashboard/templates');
      return { success: true, message: "Excel template deleted successfully." };
    } catch (error) {
      console.error("Error deleting Excel template:", error);
      return { success: false, message: "Failed to delete the template." };
    }
  }


// --- LGU Inquiry Actions ---
export async function submitInquiry(data: { projectId: string; projectName: string; lguId: string; message: string }) {
    try {
        const { projectId, projectName, lguId, message } = data;

        if (!message) {
            return { success: false, message: "Inquiry message cannot be empty." };
        }

        const batch = writeBatch(db);

        // Save inquiry to its own collection
        const inquiryRef = doc(collection(db, INQUIRIES_COLLECTION));
        batch.set(inquiryRef, {
            projectId,
            lguId,
            message,
            timestamp: serverTimestamp(),
            status: 'New'
        });

        // Create notification for Admin
        const adminNotificationRef = doc(collection(db, NOTIFICATIONS_COLLECTION));
        const adminNotification: Omit<Notification, 'id' | 'timestamp'> = {
            userId: 'user-admin-01', // Hardcoded admin user ID
            message: `New inquiry from LGU regarding project: "${projectName}".`,
            link: `/dashboard/inquiries`, // A new page to view inquiries
            read: false,
        };
        batch.set(adminNotificationRef, { ...adminNotification, timestamp: serverTimestamp() });

        await batch.commit();

        revalidatePath(`/dashboard/inquiries`);

        return { success: true, message: "Your inquiry has been sent." };
    } catch (error) {
        console.error("Error submitting inquiry:", error);
        return { success: false, message: error instanceof Error ? error.message : "An unknown error occurred." };
    }
}

export async function updateProjectStatus(formData: FormData) {
  const projectId = formData.get('projectId') as string;
  const authorId = formData.get('authorId') as string;
  const remarkCategory = formData.get('remarkCategory') as RemarkCategory;
  const remarkSubCategory = formData.get('remarkSubCategory') as RemarkSubCategory;
  const notes = formData.get('notes') as string | null;
  const attachmentFile = formData.get('attachment') as File | null;
  let attachmentUrl = '';
  
  const projectRef = doc(db, PROJECTS_COLLECTION, projectId);

  try {
    const projectDoc = await getDoc(projectRef);
    if (!projectDoc.exists()) {
      throw new Error("Project not found.");
    }
    
    if (attachmentFile && attachmentFile.size > 0) {
        const attachmentRef = ref(storage, `projects/${projectId}/attachments/${doc(collection(db, 'dummy')).id}-${attachmentFile.name}`);
        await uploadBytes(attachmentRef, attachmentFile);
        attachmentUrl = await getDownloadURL(attachmentRef);
    }

    const project = projectDoc.data() as Project;
    const progressUpdates = project.progressUpdates || [];

    const newUpdate: Partial<ProgressUpdate> = {
      id: doc(collection(db, 'dummy')).id,
      authorId: authorId,
      date: new Date().toISOString(),
      remarkCategory: remarkCategory,
      remarkSubCategory: remarkSubCategory,
      notes: notes || remarkSubCategory,
      coordinates: project.coordinates || 'N/A',
      attachmentUrl: attachmentUrl || '',
    };
    
    await updateDoc(projectRef, {
      progressUpdates: [...progressUpdates, newUpdate]
    });

    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath(`/facilitator-dashboard/projects/${projectId}`);

    return { success: true, message: 'Project status updated successfully.' };
  } catch (error) {
    console.error("Error updating project status:", error);
    return { success: false, message: error instanceof Error ? error.message : 'An unknown error occurred.' };
  }
}

// --- Equipment Actions ---

export async function getEquipment(region?: Region): Promise<Equipment[]> {
    try {
        const constraints = [];
        if (region && region !== 'National') {
            constraints.push(where("region", "==", region));
        }

        const q = query(collection(db, EQUIPMENT_COLLECTION), ...constraints);
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) return [];

        const equipmentList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Equipment));
        
        const projects = await getProjects(region);
        const equipmentMap = new Map(equipmentList.map(e => [e.dpcn, e]));

        // Reset all assignments first
        for (const equip of equipmentList) {
            equip.currentProjectId = null;
            equip.location = 'Equipment Depot'; // Reset to default
            equip.coordinates = undefined; // Reset coordinates
        }
        
        // Assign project if equipment is in use
        for (const project of projects) {
            const latestUpdate = project.progressUpdates[project.progressUpdates.length - 1];
            if (latestUpdate?.remarkSubCategory !== 'Completed' && latestUpdate?.remarkSubCategory !== 'Cancelled') {
                for (const dpcn of project.equipment) {
                    if (equipmentMap.has(dpcn)) {
                        const equip = equipmentMap.get(dpcn)!;
                        equip.currentProjectId = project.id;
                        equip.location = project.location; // Set location from project
                        equip.coordinates = project.coordinates; // Set coordinates from project
                    }
                }
            }
        }
        
        return Array.from(equipmentMap.values());
    } catch (error) {
        console.error("Error fetching equipment:", error);
        return [];
    }
}


export async function addEquipment(formData: FormData) {
    try {
        const imageFile = formData.get('image') as File | null;
        
        const docId = (formData.get('dpcn') as string).replace(/[^a-zA-Z0-9]/g, '');
        const docRef = doc(db, EQUIPMENT_COLLECTION, docId);
        
        let imageUrl = 'https://placehold.co/600x400.png';

        if (imageFile && imageFile.size > 0) {
            const imageRef = ref(storage, `equipment/${docId}-${imageFile.name}`);
            await uploadBytes(imageRef, imageFile);
            imageUrl = await getDownloadURL(imageRef);
        }

        const newEquipment: Omit<Equipment, 'id'> = {
            dpcn: formData.get('dpcn') as string,
            type: formData.get('type') as string,
            model: formData.get('model') as string,
            region: formData.get('region') as Region,
            description: formData.get('description') as string,
            engineSerialNumber: formData.get('engineSerialNumber') as string || '',
            unitSerialNumber: formData.get('unitSerialNumber') as string || '',
            location: 'Equipment Depot',
            imageUrl: imageUrl,
            currentProjectId: null
        };

        await setDoc(docRef, newEquipment);
        revalidatePath('/dashboard/equipment');
        return { success: true, message: "Equipment added successfully." };
    } catch (error) {
        console.error("Error adding equipment:", error);
        return { success: false, message: "Failed to add equipment." };
    }
}

export async function updateEquipment(data: {
    id: string;
    dpcn: string;
    type: string;
    model: string;
    description: string;
    engineSerialNumber: string;
    unitSerialNumber: string;
    region: Region;
    imageDataUrl?: string;
    imageUrl?: string;
}) {
    try {
        const { id, imageDataUrl, ...updateData } = data;
        const equipmentRef = doc(db, EQUIPMENT_COLLECTION, id);

        if (imageDataUrl) {
            const imageRef = ref(storage, `equipment/${id}-profile.png`);
            const response = await fetch(imageDataUrl);
            const blob = await response.blob();
            await uploadBytes(imageRef, blob);
            updateData.imageUrl = await getDownloadURL(imageRef);
        }

        await updateDoc(equipmentRef, updateData);
        
        revalidatePath('/dashboard/equipment');
        return { success: true, message: "Equipment updated successfully." };
    } catch (error) {
        console.error("Error updating equipment:", error);
        return { success: false, message: "Failed to update equipment." };
    }
}


// --- Messenger Actions ---

export async function startOrGetConversation(currentUserId: string, otherUserId: string): Promise<string> {
    const participantIds = [currentUserId, otherUserId].sort();
    const conversationId = participantIds.join('_');
    const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
    
    const conversationDoc = await getDoc(conversationRef);
    if (conversationDoc.exists()) {
        return conversationId;
    }

    const usersToFetch = [
        getDoc(doc(db, USERS_COLLECTION, currentUserId)),
        getDoc(doc(db, USERS_COLLECTION, otherUserId))
    ];
    
    const userDocs = await Promise.all(usersToFetch);
    const participantsData: Record<string, any> = {};

    userDocs.forEach(userDoc => {
        if (userDoc.exists()) {
            const userData = userDoc.data();
            participantsData[userDoc.id] = {
                firstName: userData.firstName,
                lastName: userData.lastName,
                avatar: userData.avatar || null,
                isOnline: userData.isOnline || false,
                lastSeen: userData.lastSeen || null,
            };
        }
    });

    await setDoc(conversationRef, {
        participantIds,
        participants: participantsData,
        lastMessage: null,
        lastUpdatedAt: serverTimestamp(),
    });

    return conversationId;
}


export async function sendMessage(conversationId: string, senderId: string, text: string) {
    try {
        const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
        const messagesColRef = collection(conversationRef, 'messages');

        const batch = writeBatch(db);

        // Add new message
        const messageRef = doc(messagesColRef);
        batch.set(messageRef, {
            senderId,
            text,
            timestamp: serverTimestamp(),
            conversationId,
        });
        
        // Update last message on conversation
        batch.update(conversationRef, {
            lastMessage: { text, senderId, timestamp: serverTimestamp() },
            lastUpdatedAt: serverTimestamp()
        });

        await batch.commit();

        revalidatePath(`/dashboard/messenger`);
        return { success: true, message: "Message sent." };
    } catch (error) {
        console.error("Error sending message:", error);
        return { success: false, message: "Failed to send message." };
    }
}
