import * as admin from "firebase-admin";

if (!admin.apps.length) {
  const projectId = process.env.GCLOUD_PROJECT;

  let storageBucket = "farefirst-superapp-staging";

  if (projectId === "farefirst-superapp") {
    storageBucket = "farefirst-superapp";
  }

  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    storageBucket,
  });
}

const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;
const bucket = admin.storage().bucket();

export { admin, db, FieldValue, bucket };
