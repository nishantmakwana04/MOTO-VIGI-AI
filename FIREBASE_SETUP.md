# Firebase Setup Instructions

## Prerequisites
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Authentication (Email/Password)
3. Create a Firestore Database
4. Get your Firebase configuration

## Steps to Set Up Firebase

### 1. Create Firebase Project
- Go to https://console.firebase.google.com/
- Click "Add project"
- Follow the setup wizard

### 2. Enable Authentication
- Go to "Authentication" in the Firebase console
- Click "Get Started"
- Select "Email/Password" sign-in method
- Enable it and save

### 3. Create Firestore Database
- Go to "Firestore Database" in the Firebase console
- Click "Create database"
- Choose a location (preferably closest to your users)
- Start in "Test mode" for development (you can change rules later)
- Click "Enable"

### 4. Get Firebase Configuration
- Go to Project Settings (gear icon)
- Scroll down to "Your apps"
- Click the web icon (</>)
- Register your app (name it anything)
- Copy the firebaseConfig object

### 5. Set Environment Variables
Create a `.env.local` file in the root of your project with the following:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Replace the values with your actual Firebase configuration from step 4.

### 6. Enable Password Reset Email
- Go to "Authentication" in Firebase console
- Click "Templates" tab
- Select "Password reset" email template
- Customize if needed
- Ensure email verification is enabled

### 7. Firestore Security Rules (Optional for Development)
For development, you can use these test rules (update for production):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Testing the Application

1. Start the development server:
```bash
npm run dev
```

2. Test Signup:
   - Go to `/signup`
   - Fill in the form
   - Submit and check if user is created in Firebase Console

3. Test Login:
   - Go to `/login`
   - Use the credentials you just created
   - Should redirect to `/dashboard`

4. Test Profile:
   - Go to `/profile`
   - Should display user data from Firestore
   - Try editing the name and saving

5. Test Forgot Password:
   - Go to `/forgot-password`
   - Enter your email
   - Check your email for the reset link

## Troubleshooting

### "Firebase: Error (auth/invalid-email)"
- Ensure the email format is correct

### "Firebase: Error (auth/email-already-in-use)"
- The email is already registered, try logging in instead

### "Firebase: Error (auth/wrong-password)"
- Check your password or use the forgot password feature

### Firestore permission errors
- Check your Firestore security rules
- Ensure Authentication is working first

### Environment variables not loading
- Restart the development server after creating `.env.local`
- Ensure the file is in the root directory
