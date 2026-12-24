import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Mail, Phone, Ruler, Scale, User } from 'lucide-react';
import { GradientHeader } from '../../components/ui/GradientHeader';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { BLOOD_TYPES } from '../../data/constants';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { extractErrorMessage, getInitials, resolveMediaUrl } from '../../utils/helpers';

export const EditProfilePage: React.FC = () => {
  const { user, updateUserInfo } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    patientService
      .getProfile(user.id)
      .then((res) => {
        if (!res.success || !res.data) return;
        setFullName(res.data.user.full_name || '');
        setEmail(res.data.user.email || '');
        setPhone(res.data.user.phone || '');
        setPreviewUrl(resolveMediaUrl(res.data.user.profile_url));
        if (res.data.patient_details) {
          if (res.data.patient_details.age) setAge(String(res.data.patient_details.age));
          if (res.data.patient_details.height_cm) setHeight(String(res.data.patient_details.height_cm));
          if (res.data.patient_details.weight_kg) setWeight(String(res.data.patient_details.weight_kg));
        }
      })
      .catch(() => {
        // Silent preload fallback
      });
  }, [user]);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const res = await patientService.updateProfile({
        user_id: user.id,
        full_name: fullName,
        email,
        phone,
        age,
        height_cm: height,
        weight_kg: weight,
        blood_type: bloodType,
        profile_image: selectedFile,
      });
      if (res.success) {
        updateUserInfo({ full_name: fullName.trim(), email: email.trim(), phone: phone.trim() });
        toast.success(res.message || 'Profile updated successfully.');
        navigate('/patient/profile');
      } else {
        setError(res.message || 'Failed to update profile.');
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <GradientHeader
        backTo="/patient/profile"
        title="Edit Profile"
        subtitle="Update your personal and health information"
      />

      <Card>
        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Profile preview"
                  className="h-24 w-24 rounded-full object-cover border-4 border-[#F0E6FF] shadow-md"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#F0E6FF] text-3xl font-extrabold text-[#7D52D9]">
                  {getInitials(fullName)}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#7D52D9] shadow-md border border-[#E6DCFA] hover:bg-[#F3ECFF] transition cursor-pointer"
                aria-label="Change profile picture"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
            </div>
            <p className="text-xs text-slate-500">Tap camera icon to change profile picture (max 5 MB)</p>
          </div>

          <div className="space-y-4 border-t border-[#F0E6FF] pt-5">
            <h3 className="text-sm font-bold text-[#38286B]">Personal Information</h3>
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              leftIcon={<User className="h-4 w-4" />}
              required
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="h-4 w-4" />}
                required
              />
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                leftIcon={<Phone className="h-4 w-4" />}
              />
            </div>
            <Input
              label="Age"
              type="number"
              min={1}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>

          <div className="space-y-4 border-t border-[#F0E6FF] pt-5">
            <h3 className="text-sm font-bold text-[#38286B]">Health Information</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Height (cm)"
                type="number"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                leftIcon={<Ruler className="h-4 w-4" />}
              />
              <Input
                label="Weight (kg)"
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                leftIcon={<Scale className="h-4 w-4" />}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4D2680]">
                Blood Type
              </label>
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value)}
                className="w-full rounded-2xl border border-[#DFD4F7] bg-white px-4 py-3 text-sm text-[#1F1635] focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
              >
                <option value="">Select blood type</option>
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate('/patient/profile')}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
