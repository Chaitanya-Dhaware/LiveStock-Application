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
    location: '',
    lactationNumber: '',
    pregnancyStatus: 'No',
    vaccinationStatus: 'No',
    sellerName: '',
    sellerPhone: ''
  });

  const [imageBase64, setImageBase64] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (Firestore document limit is 1MB, so we keep files < 400KB)
    if (file.size > 400 * 1024) {
      alert("Image size should be less than 400KB to ensure smooth database uploads.");
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result as string);
      setUploadingImage(false);
    };
    reader.onerror = () => {
      alert("Failed to read image file.");
      setUploadingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    try {
      await addDoc(collection(db, "listings"), {
        type: formData.type,
        breed: formData.breed,
        ageYears: Number(formData.ageYears),
        weightKg: Number(formData.weightKg),
        milkProductionLiters: formData.milkProductionLiters ? Number(formData.milkProductionLiters) : 0,
        price: Number(formData.price),
        location: formData.location,
        lactationNumber: formData.lactationNumber ? Number(formData.lactationNumber) : 0,
        pregnancyStatus: formData.pregnancyStatus === 'Yes',
        vaccinationStatus: formData.vaccinationStatus === 'Yes',
        sellerName: formData.sellerName || "Verified Seller",
        sellerPhone: formData.sellerPhone || "9876543210",
        sellerId: userId,
        createdAt: new Date(),
        images: imageBase64 ? [imageBase64] : []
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

        {/* Health & Breeding specs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vaccinated</label>
            <select name="vaccinationStatus" value={formData.vaccinationStatus} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20">
              <option value="No">No</option>
              <option value="Yes">Yes</option>
            </select>
          </div>
          {(formData.type === 'Cow' || formData.type === 'Buffalo') && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Calving Cycle (Lactation)</label>
                <input type="number" name="lactationNumber" value={formData.lactationNumber} onChange={handleChange} placeholder="e.g. 2" className="w-full p-3 rounded-lg bg-surface border border-outline/20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pregnant</label>
                <select name="pregnancyStatus" value={formData.pregnancyStatus} onChange={handleChange} className="w-full p-3 rounded-lg bg-surface border border-outline/20">
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </>
          )}
        </div>

        {/* Seller Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Seller Name</label>
            <input type="text" name="sellerName" value={formData.sellerName} onChange={handleChange} placeholder="Your name" className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Seller Phone Number</label>
            <input type="tel" name="sellerPhone" value={formData.sellerPhone} onChange={handleChange} placeholder="e.g. 9876543210" className="w-full p-3 rounded-lg bg-surface border border-outline/20" required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload Animal Photo</label>
          <div className="relative w-full min-h-[140px] border-2 border-dashed border-primary/30 rounded-xl bg-surface flex flex-col items-center justify-center p-4">
            {imageBase64 ? (
              <div className="flex flex-col items-center gap-2 w-full">
                <img src={imageBase64} alt="Preview" className="max-h-32 object-contain rounded-lg border border-slate-200" />
                <button 
                  type="button" 
                  onClick={() => setImageBase64('')}
                  className="text-xs text-red-600 font-bold hover:underline"
                >
                  Remove Photo
                </button>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center gap-1 text-center w-full py-4">
                <span className="text-primary font-bold text-sm">
                  {uploadingImage ? '⌛ Reading File...' : '📸 Click to Select Photo'}
                </span>
                <span className="text-[10px] text-gray-500">Max size 400KB (JPG/PNG)</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden" 
                />
              </label>
            )}
          </div>
        </div>

        <button type="submit" className="w-full bg-primary text-white font-bold py-4 rounded-xl mt-6 shadow-md">
          Publish Listing
        </button>
      </form>
    </div>
  );
}
