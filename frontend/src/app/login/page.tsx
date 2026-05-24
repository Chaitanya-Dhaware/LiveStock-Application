"use client";

import React, { useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        alert("Success! Logged in as " + userCredential.user.email);
        window.location.href = '/';
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Save extra user info
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          name,
          email,
          role: 'buyer',
          createdAt: new Date()
        });
        alert("Account Created!");
        window.location.href = '/';
      }
    } catch (err: any) {
      console.error(err);
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-outline/10 w-full max-w-md">
        <h2 className="text-2xl font-bold text-primary mb-6 text-center">
          {isLogin ? 'Login to Pashushala' : 'Create Account'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)}
                className="w-full p-3 rounded-lg bg-surface border border-outline/20 focus:outline-none focus:border-primary transition-colors"
                required
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg bg-surface border border-outline/20 focus:outline-none focus:border-primary transition-colors"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-surface border border-outline/20 focus:outline-none focus:border-primary transition-colors"
              required
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-primary hover:bg-opacity-90 text-white font-bold py-3 rounded-xl transition-all shadow-md mt-4">
            {isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-sm font-medium text-secondary hover:underline">
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
