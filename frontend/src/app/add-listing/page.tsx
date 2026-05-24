"use client";

import React, { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

export default function AddListing() {
  const [userId, setUserId] = useState<string | null>(null);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        alert("You must be logged in to post an ad!");
        window.location.href = '/login';
      }
    });
    return () => unsubscribe();
  }, []);

  const [formData, setFormData] = useState({
    type: 'Cow',
    breed: '',
    ageYears: '',
    weightKg: '',
    milkProductionLiters: '',
    price: '',
    location: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    try {
      await addDoc(collection(db, "listings"), {
        ...formData,
        price: Number(formData.price),
        ageYears: Number(formData.ageYears),
        weightKg: Number(formData.weightKg),
        sellerId: userId,
        createdAt: new Date(),
        images: []
      });
      
      alert("Listing submitted successfully to Firebase!");
      window.location.href = '/';
    } catch (err: any) {
      console.error(err);
      alert("Failed to submit: " + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-20">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#1b1c1c]">Add New Listing</h1>
        <a href="/" className="text-primary font-medium">Cancel</a>
      </header>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-outline/10 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Animal Type</label>
          <select name="type" value={formData.type} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20">
            <option value="Cow">Cow</option>
            <option value="Buffalo">Buffalo</option>
            <option value="Goat">Goat</option>
            <option value="Horse">Horse</option>
            <option value="Sheep">Sheep</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Breed</label>
            <input type="text" name="breed" value={formData.breed} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Age (Years)</label>
            <input type="number" name="ageYears" value={formData.ageYears} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (Kg)</label>
            <input type="number" name="weightKg" value={formData.weightKg} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Milk Yield (L/day)</label>
            <input type="number" name="milkProductionLiters" value={formData.milkProductionLiters} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
            <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload Images</label>
          <div className="w-full h-32 border-2 border-dashed border-primary/30 rounded-xl flex items-center justify-center bg-surface">
            <span className="text-primary text-sm font-medium">+ Select Photos</span>
          </div>
        </div>

        <button type="submit" className="w-full bg-primary text-white font-bold py-4 rounded-xl mt-6 shadow-md">
          Publish Listing
        </button>
      </form>
    </div>
  );
}
