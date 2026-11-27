
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  initializeApp,
  getApps,
  cert,
} from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const serviceAccountPath = fileURLToPath(
  new URL("../../config/serviceAccountKey.json", import.meta.url)
);

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : JSON.parse(readFileSync(serviceAccountPath, "utf8"));

const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
    });

const admin = {
  auth: () => getAuth(firebaseApp),
};

export default admin;
