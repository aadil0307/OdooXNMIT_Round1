import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"
import { getAnalytics } from "firebase/analytics"

const firebaseConfig = {
  apiKey: "AIzaSyCV-OVR8TYCk5zi4vG1mh-P19KAHMhmSSY",
  authDomain: "odooxnmit-round1-fc573.firebaseapp.com",
  projectId: "odooxnmit-round1-fc573",
  storageBucket: "odooxnmit-round1-fc573.appspot.com",
  messagingSenderId: "187759086083",
  appId: "1:187759086083:web:1c09678ea66a165e771c36",
  measurementId: "G-V0BWTZXMLK"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app)

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app)

// Initialize Cloud Storage and get a reference to the service
export const storage = getStorage(app)

// Initialize Analytics (only on client side)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null

export default app
