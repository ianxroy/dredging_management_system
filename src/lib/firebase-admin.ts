
import * as admin from 'firebase-admin';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';

// This is a server-side only file. 
// Do not import it in client-side components.

let adminApp: admin.app.App;

if (admin.apps.length === 0) {
    // In a managed environment like App Hosting, the SDK can discover credentials automatically.
    // The service account key method is kept as a fallback for local development.
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (serviceAccount) {
        try {
            adminApp = admin.initializeApp({
                credential: admin.credential.cert(JSON.parse(serviceAccount)),
            });
        } catch (e: any) {
            console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:', e.message);
            // Fallback to default credentials if parsing fails
            adminApp = admin.initializeApp();
        }
    } else {
        // Use Application Default Credentials
        adminApp = admin.initializeApp();
    }
} else {
    adminApp = admin.app();
}

const getAuth = () => getAdminAuth(adminApp);

export { adminApp, getAuth };
