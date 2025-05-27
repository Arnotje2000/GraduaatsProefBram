'use client';

import React, { useEffect, useState } from 'react';
import { getUserProfile, updateUserProfile, type UserProfile } from './action';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/navigation';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ProfileContent: React.FC<{ userId: string }> = ({ userId }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const router = useRouter();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getUserProfile(userId);
        setProfile(data);
        setFormData(data || {});
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    };
    loadProfile();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    try {
      await updateUserProfile(profile.id, formData);
      setIsEditing(false);
      router.refresh();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!profile) {
    return <div className="text-gray-900">Loading...</div>;
  }

  return (
    <div className="flex items-center justify-center min-h-screen relative">
      <div className="w-full mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Profiel</h1>
          <div className="flex gap-2">
            {isEditing && (
              <Button
                className="bg-gray-900 text-white hover:bg-gray-800"
                type="submit"
                form="profile-form"
              >
                Wijzigingen opslaan
              </Button>
            )}
            <Button
              className="bg-gray-900 text-white hover:bg-gray-800"
              onClick={() => {
                if (isEditing) {
                  setFormData(profile);
                }
                setIsEditing(!isEditing);
              }}
              variant={isEditing ? "destructive" : "default"}
            >
              {isEditing ? 'Annuleren' : 'Bewerken'}
            </Button>
          </div>
        </div>

        <form id="profile-form" onSubmit={handleSubmit}>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-900">Persoonlijke Gegevens</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4 mb-6">
                  <img 
                    src={profile.avatar_url} 
                    alt="Profile" 
                    className="w-20 h-20 rounded-full"
                  />
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {isEditing ? `${formData.first_name} ${formData.last_name}` : `${profile.first_name} ${profile.last_name}`}
                    </h2>
                    <p className="text-gray-700">{profile.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name" className="text-gray-700">Voornaam</Label>
                    <Input
                      id="first_name"
                      value={isEditing ? formData.first_name : profile.first_name}
                      onChange={(e) => handleInputChange('first_name', e.target.value)}
                      disabled={!isEditing}
                      className="text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name" className="text-gray-700">Achternaam</Label>
                    <Input
                      id="last_name"
                      value={isEditing ? formData.last_name : profile.last_name}
                      onChange={(e) => handleInputChange('last_name', e.target.value)}
                      disabled={!isEditing}
                      className="text-gray-900"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="email" className="text-gray-700">Email</Label>
                    <Input
                      id="email"
                      value={isEditing ? formData.email : profile.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      disabled={!isEditing}
                      className="text-gray-900"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-gray-900">Account Informatie</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label className="text-gray-700">Account aangemaakt</Label>
                    <p className="text-gray-900">
                      {new Date(profile.created_at).toLocaleDateString('nl-NL', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-700">Laatst bijgewerkt</Label>
                    <p className="text-gray-900">
                      {new Date(profile.updated_at).toLocaleDateString('nl-NL', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </form>
      </div>
      <button
        type="button"
        onClick={() => window.location.href = '/dashboard'}
        className="fixed bottom-8 right-8 flex items-center px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium shadow transition z-50"
      >
        <ArrowBackIcon className="mr-2" />
        <span>Dashboard</span>
      </button>
    </div>
  );
};

export default ProfileContent;
