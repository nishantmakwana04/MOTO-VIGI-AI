"use client";

import React, { useEffect, useState } from "react";

export default function TestFirebasePage() {
  const [status, setStatus] = useState("Checking...");
  const [config, setConfig] = useState<any>(null);

  useEffect(() => {
    // Check environment variables
    const firebaseConfig = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

    setConfig(firebaseConfig);

    const hasAllConfig = !!(
      firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
    );

    if (hasAllConfig) {
      setStatus("✅ Firebase configuration loaded successfully!");
    } else {
      setStatus("❌ Firebase configuration is missing. Check .env.local file.");
    }

    console.log("Firebase Config:", firebaseConfig);
    console.log("Has all config:", hasAllConfig);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Firebase Connection Test</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Status</h2>
          <p className={status.includes("✅") ? "text-green-400" : "text-red-400"}>
            {status}
          </p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Configuration</h2>
          <pre className="text-sm bg-gray-900 p-4 rounded overflow-x-auto">
            {JSON.stringify(config, null, 2)}
          </pre>
        </div>

        <div className="mt-6 bg-yellow-900/30 border border-yellow-600 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2 text-yellow-400">Troubleshooting</h2>
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>If status is ❌: Create .env.local file in project root</li>
            <li>Restart dev server after creating .env.local</li>
            <li>Check browser console (F12) for detailed errors</li>
            <li>Verify Firebase Auth is enabled in Firebase Console</li>
            <li>Verify Firestore Database is created in Firebase Console</li>
          </ul>
        </div>

        <div className="mt-6">
          <a href="/signup" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg inline-block">
            Go to Signup
          </a>
        </div>
      </div>
    </div>
  );
}
