
import * as admin from 'firebase-admin';

// This is a server-side only file. 
// Do not import it in client-side components.

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

let adminApp: admin.app.App;

if (admin.apps.length === 0) {
    if (!serviceAccount) {
        throw new Error('Firebase service account key is not set in environment variables. Set FIREBASE_SERVICE_ACCOUNT_KEY.');
    }
    adminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
} else {
    adminApp = admin.app();
}

export { adminApp };
