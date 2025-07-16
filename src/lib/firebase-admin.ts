
import * as admin from 'firebase-admin';

// This is a server-side only file. 
// Do not import it in client-side components.

let adminApp: admin.app.App;

if (admin.apps.length === 0) {
    // In a managed environment like App Hosting, the SDK can discover credentials automatically.
    // The service account key method is kept as a fallback for local development.
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

    if (serviceAccount) {
        adminApp = admin.initializeApp({
            credential: admin.credential.cert(JSON.parse(serviceAccount)),
        });
    } else {
        // Use Application Default Credentials
        adminApp = admin.initializeApp();
    }
} else {
    adminApp = admin.app();
}

export { adminApp };
