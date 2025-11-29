import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "studio-4345428705-af41c",
  appId: "1:924047056742:web:7c1fd3cf53b8f6912f32a7",
  apiKey: "AIzaSyAyf8fqOZdb0ztgz2tgQade-rDK8AGCMts",
  authDomain: "studio-4345428705-af41c.firebaseapp.com",
  messagingSenderId: "924047056742"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
