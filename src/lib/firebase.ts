import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, User, browserLocalPersistence, setPersistence } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Validate Firebase configuration
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error("Firebase configuration is missing. Please check your .env.local file.");
  console.error("Required: NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_PROJECT_ID");
}

const app = initializeApp(firebaseConfig);

// Log Firebase initialization
if (typeof window !== 'undefined') {
  console.log("Firebase initialized with project:", firebaseConfig.projectId);
}

export const auth = getAuth(app);
export const db = getFirestore(app);

// Set auth persistence to local storage
if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence)
    .then(() => {
      console.log("Auth persistence set to local storage");
    })
    .catch((error) => {
      console.error("Error setting auth persistence:", error);
    });
}

// Auth Functions
export const signUpWithEmail = async (email: string, password: string) => {
  try {
    console.log("Attempting to sign up with email:", email);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log("Sign up successful:", userCredential.user.email);
    return { success: true, user: userCredential.user };
  } catch (error: any) {
    console.error("Sign up error:", error.code, error.message);
    return { success: false, error: error.message };
  }
};

export const signInWithEmail = async (email: string, password: string) => {
  try {
    console.log("Attempting to sign in with email:", email);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log("Sign in successful:", userCredential.user.email);
    return { success: true, user: userCredential.user };
  } catch (error: any) {
    console.error("Sign in error:", error.code, error.message);
    return { success: false, error: error.message };
  }
};

export const resetPassword = async (email: string) => {
  try {
    console.log("Attempting to send password reset to:", email);
    console.log("Firebase config check:", {
      apiKey: firebaseConfig.apiKey ? "present" : "missing",
      projectId: firebaseConfig.projectId ? "present" : "missing",
      authDomain: firebaseConfig.authDomain ? "present" : "missing",
    });
    console.log("Auth instance:", auth ? "present" : "missing");
    await sendPasswordResetEmail(auth, email);
    console.log("Password reset email sent successfully");
    return { success: true };
  } catch (error: any) {
    console.error("Password reset error:", error.code, error.message);
    console.error("Full error:", error);
    return { success: false, error: error.message };
  }
};

export const logoutUser = async () => {
  try {
    console.log("Attempting to logout");
    await signOut(auth);
    console.log("Logout successful");
    return { success: true };
  } catch (error: any) {
    console.error("Logout error:", error.code, error.message);
    return { success: false, error: error.message };
  }
};

// Firestore Functions
export const createUserDocument = async (user: User, userData: { fullName: string; email: string }) => {
  try {
    console.log("Creating user document for:", user.uid);
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      fullName: userData.fullName,
      email: userData.email,
      createdAt: new Date().toISOString(),
      totalHours: 0,
      safetyScore: 100,
      incidents: 0,
      role: "Operator"
    });
    console.log("User document created successfully");
    return { success: true };
  } catch (error: any) {
    console.error("Error creating user document:", error.code, error.message);
    return { success: false, error: error.message };
  }
};

export const getUserDocument = async (uid: string) => {
  try {
    console.log("Fetching user document for:", uid);
    const userRef = doc(db, "users", uid);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      console.log("User document found");
      return { success: true, data: docSnap.data() };
    } else {
      console.log("User document not found");
      return { success: false, error: "User document not found" };
    }
  } catch (error: any) {
    console.error("Error fetching user document:", error.code, error.message);
    return { success: false, error: error.message };
  }
};

export const updateUserDocument = async (uid: string, userData: any) => {
  try {
    console.log("Updating user document for:", uid);
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, userData);
    console.log("User document updated successfully");
    return { success: true };
  } catch (error: any) {
    console.error("Error updating user document:", error.code, error.message);
    return { success: false, error: error.message };
  }
};