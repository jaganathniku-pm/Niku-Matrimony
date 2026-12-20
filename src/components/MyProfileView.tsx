import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  DietPreference,
  Gender,
  MaritalStatus,
  MatrimonyProfile,
  PreferredContactMethod,
  PrivateContact,
  ProfileVisibility,
} from '../types/matrimony';
import {
  FIELD_LIMITS,
  PrivateContactFormValues,
  ProfileFormValues,
  validatePrivateContactForm,
  validateProfileForm,
} from '../lib/validation';
import { ProfilePortrait } from './ProfilePortrait';

interface MyProfileViewProps {
  isSignedIn: boolean;
  userEmail: string | null;
  userName: string | null;
  existingProfile: MatrimonyProfile | null;
  existingContact: PrivateContact | null;
  onPromptSignIn: () => void;
  onSignOut: () => Promise<void>;
  onCompleteRegistration: (
    profileValues: ProfileFormValues,
    contactValues: PrivateContactFormValues,
  ) => Promise<void>;
  onSaveProfile: (values: ProfileFormValues) => Promise<void>;
  onDeleteProfile: () => Promise<void>;
  onSavePrivateContact: (values: PrivateContactFormValues) => Promise<void>;
}

const DEFAULT_PROFILE_FORM: ProfileFormValues = {
  displayName: '',
  gender: 'Bride',
  age: 27,
  height: '5\'6" (168 cm)',
  city: '',
  motherTongue: '',
  religion: '',
  maritalStatus: 'Never Married',
  education: '',
  occupation: '',
  companyOrPractice: '',
  diet: 'Vegetarian',
  about: '',
  familyBackground: '',
  partnerExpectations: '',
  photoKey: '',
  visibility: 'published',
};

type RegistrationStep = 1 | 2 | 3 | 4;

const REGISTRATION_STEPS: { step: RegistrationStep; label: string }[] = [
  { step: 1, label: '01. Personal' },
  { step: 2, label: '02. Heritage' },
  { step: 3, label: '03. Career & Family' },
  { step: 4, label: '04. Contact & Publish' },
];

export const MyProfileView: React.FC<MyProfileViewProps> = ({
  isSignedIn,
  userEmail,
  userName,
  existingProfile,
  existingContact,
  onPromptSignIn,
  onSignOut,
  onCompleteRegistration,
  onSaveProfile,
  onDeleteProfile,
  onSavePrivateContact,
}) => {
  const [form, setForm] = useState<ProfileFormValues>(DEFAULT_PROFILE_FORM);
  const [contactForm, setContactForm] = useState<PrivateContactFormValues>({
    contactEmail: userEmail || '',
    contactPhone: '',
    guardianName: '',
    preferredContactMethod: 'Family Call',
  });

  // Registration wizard step (when user has no profile yet)
  const [regStep, setRegStep] = useState<RegistrationStep>(1);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Edit mode when profile already exists
  const [isEditing, setIsEditing] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [contactSaving, setContactSaving] = useState(false);
  const [contactStatus, setContactStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (existingProfile) {
      setForm({
        displayName: existingProfile.displayName,
        gender: existingProfile.gender,
        age: existingProfile.age,
        height: existingProfile.height,
        city: existingProfile.city,
        motherTongue: existingProfile.motherTongue,
        religion: existingProfile.religion,
        maritalStatus: existingProfile.maritalStatus,
        education: existingProfile.education,
        occupation: existingProfile.occupation,
        companyOrPractice: existingProfile.companyOrPractice || '',
        diet: existingProfile.diet,
        about: existingProfile.about,
        familyBackground: existingProfile.familyBackground,
        partnerExpectations: existingProfile.partnerExpectations,
        photoKey: existingProfile.photoKey || '',
        visibility: existingProfile.visibility,
      });
    } else if (userName) {
      setForm((prev) => ({
        ...prev,
        displayName: prev.displayName || userName,
      }));
    }
  }, [existingProfile, userName]);

  useEffect(() => {
    if (existingContact) {
      setContactForm({
        contactEmail: existingContact.contactEmail,
        contactPhone: existingContact.contactPhone,
        guardianName: existingContact.guardianName || '',
        preferredContactMethod: existingContact.preferredContactMethod,
      });
    } else if (userEmail) {
      setContactForm((prev) => ({
        ...prev,
        contactEmail: prev.contactEmail || userEmail,
      }));
    }
  }, [existingContact, userEmail]);

  const validateStep = (step: RegistrationStep): string | null => {
    if (step === 1) {
      const name = form.displayName.trim();
      if (name.length < FIELD_LIMITS.displayName.min || name.length > FIELD_LIMITS.displayName.max) {
        return `Full name must be between ${FIELD_LIMITS.displayName.min} and ${FIELD_LIMITS.displayName.max} characters.`;
      }
      if (!Number.isInteger(form.age) || form.age < FIELD_LIMITS.age.min || form.age > FIELD_LIMITS.age.max) {
        return `Age must be between ${FIELD_LIMITS.age.min} and ${FIELD_LIMITS.age.max}.`;
      }
      const height = form.height.trim();
      if (height.length < FIELD_LIMITS.height.min || height.length > FIELD_LIMITS.height.max) {
        return 'Please enter your height (e.g., 5\'7" (170 cm)).';
      }
      const city = form.city.trim();
      if (city.length < FIELD_LIMITS.city.min || city.length > FIELD_LIMITS.city.max) {
        return `City must be between ${FIELD_LIMITS.city.min} and ${FIELD_LIMITS.city.max} characters.`;
      }
    }
    if (step === 2) {
      if (form.religion.trim().length < FIELD_LIMITS.religion.min) {
        return 'Please enter your religion or community.';
      }
      if (form.motherTongue.trim().length < FIELD_LIMITS.motherTongue.min) {
        return 'Please enter your mother tongue.';
      }
      if (form.about.trim().length < FIELD_LIMITS.about.min) {
        return `Personal introduction must be at least ${FIELD_LIMITS.about.min} characters.`;
      }
    }
    if (step === 3) {
      if (form.education.trim().length < FIELD_LIMITS.education.min) {
        return 'Please enter your highest education qualification.';
      }
      if (form.occupation.trim().length < FIELD_LIMITS.occupation.min) {
        return 'Please enter your occupation or role.';
      }
      if (form.familyBackground.trim().length < FIELD_LIMITS.familyBackground.min) {
        return 'Please provide a brief family background.';
      }
      if (form.partnerExpectations.trim().length < FIELD_LIMITS.partnerExpectations.min) {
        return 'Please share your partner expectations.';
      }
    }
    return null;
  };

  const handleNextStep = () => {
    const err = validateStep(regStep);
    if (err) {
      setRegError(err);
      return;
    }
    setRegError(null);
    setRegStep((prev) => (prev < 4 ? ((prev + 1) as RegistrationStep) : prev));
  };

  const handleRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const profileErr = validateProfileForm(form);
    if (profileErr) {
      setRegError(profileErr);
      return;
    }
    const contactErr = validatePrivateContactForm(contactForm);
    if (contactErr) {
      setRegError(contactErr);
      return;
    }
    setRegError(null);
    setRegSubmitting(true);
    try {
      await onCompleteRegistration(form, contactForm);
      setIsEditing(false);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Unable to complete registration.');
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateProfileForm(form);
    if (validationError) {
      setProfileStatus({ type: 'err', text: validationError });
      return;
    }
    setProfileStatus(null);
    setProfileSaving(true);
    try {
      await onSaveProfile(form);
      setProfileStatus({
        type: 'ok',
        text:
          form.visibility === 'published'
            ? 'Your biodata has been updated and published.'
            : 'Your biodata has been saved privately (hidden from the directory).',
      });
      setIsEditing(false);
    } catch (err) {
      setProfileStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save biodata.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validatePrivateContactForm(contactForm);
    if (validationError) {
      setContactStatus({ type: 'err', text: validationError });
      return;
    }
    setContactStatus(null);
    setContactSaving(true);
    try {
      await onSavePrivateContact(contactForm);
      setContactStatus({
        type: 'ok',
        text: 'Private contact preferences updated securely.',
      });
    } catch (err) {
      setContactStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update contact preferences.',
      });
    } finally {
      setContactSaving(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!existingProfile) return;
    const nextVisibility: ProfileVisibility =
      existingProfile.visibility === 'published' ? 'hidden' : 'published';
    const updatedValues: ProfileFormValues = { ...form, visibility: nextVisibility };
    setForm(updatedValues);
    setProfileSaving(true);
    try {
      await onSaveProfile(updatedValues);
    } finally {
      setProfileSaving(false);
    }
  };

  // =========================================================================
  // VIEW 1: MEMBER REGISTRATION FORM (when user does not yet have a profile)
  // =========================================================================
  if (!existingProfile) {
    return (
      <section className="max-w-[1200px] mx-auto px-6 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E0D8] pb-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#881337]">Member Registration</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">
              Create Your Niku Matrimony Profile
            </h1>
            <p className="text-sm text-[#52525B] max-w-2xl">
              {isSignedIn
                ? `Signed in as ${userEmail}. Complete the four steps below to publish your biodata.`
                : 'Complete your biodata and private contact preferences below. You will verify with Google on the final step to publish.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isSignedIn ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#18181B] bg-white border border-[#E4E0D8] hover:bg-[#F3EFE8] rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPromptSignIn}
                className="px-4 py-2 text-xs font-medium text-[#881337] bg-white border border-[#881337]/30 hover:bg-[#881337]/5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Already Registered? Sign In
              </button>
            )}
          </div>
        </div>

        {/* Step Navigation Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {REGISTRATION_STEPS.map((item) => {
            const isCurrent = regStep === item.step;
            const isDone = regStep > item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => {
                  setRegError(null);
                  setRegStep(item.step);
                }}
                className={`px-4 py-3 text-left rounded-xl border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-white border-[#881337] text-[#18181B]'
                    : isDone
                      ? 'bg-[#F3EFE8] border-[#E4E0D8] text-[#18181B]'
                      : 'bg-white/60 border-[#E4E0D8] text-[#52525B] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      isCurrent ? 'text-[#881337]' : 'text-[#52525B]'
                    }`}
                  >
                    {item.label}
                  </span>
                  {isDone && <Check className="w-3.5 h-3.5 text-[#881337]" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Registration Form Card */}
          <form
            onSubmit={handleRegistrationSubmit}
            className="lg:col-span-8 bg-white border border-[#E4E0D8] rounded-xl p-6 sm:p-8 space-y-6"
          >
            {regStep === 1 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-[#E4E0D8]">
                  <h2 className="font-display text-2xl font-semibold text-[#18181B]">
                    Personal Details
                  </h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    Introduce the candidate&apos;s name, age, height, and city of residence.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label htmlFor="reg-name" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      maxLength={FIELD_LIMITS.displayName.max}
                      value={form.displayName}
                      onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-gender" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Registering As
                    </label>
                    <select
                      id="reg-gender"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      <option value="Bride">Bride</option>
                      <option value="Groom">Groom</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reg-age" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Age (Years)
                    </label>
                    <input
                      id="reg-age"
                      type="number"
                      min={FIELD_LIMITS.age.min}
                      max={FIELD_LIMITS.age.max}
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-height" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Height
                    </label>
                    <input
                      id="reg-height"
                      type="text"
                      maxLength={FIELD_LIMITS.height.max}
                      value={form.height}
                      onChange={(e) => setForm({ ...form, height: e.target.value })}
                      placeholder={`e.g., 5'8" (173 cm)`}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-city" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Current City
                    </label>
                    <input
                      id="reg-city"
                      type="text"
                      maxLength={FIELD_LIMITS.city.max}
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="e.g., Bengaluru"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-marital" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Marital Status
                    </label>
                    <select
                      id="reg-marital"
                      value={form.maritalStatus}
                      onChange={(e) =>
                        setForm({ ...form, maritalStatus: e.target.value as MaritalStatus })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      <option value="Never Married">Never Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                      <option value="Awaiting Divorce">Awaiting Divorce</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {regStep === 2 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-[#E4E0D8]">
                  <h2 className="font-display text-2xl font-semibold text-[#18181B]">
                    Heritage &amp; Lifestyle
                  </h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    Share cultural roots, dietary preference, and a brief personal introduction.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="reg-religion" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Religion &amp; Community
                    </label>
                    <input
                      id="reg-religion"
                      type="text"
                      maxLength={FIELD_LIMITS.religion.max}
                      value={form.religion}
                      onChange={(e) => setForm({ ...form, religion: e.target.value })}
                      placeholder="e.g., Hindu · Iyer"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-tongue" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Mother Tongue
                    </label>
                    <input
                      id="reg-tongue"
                      type="text"
                      maxLength={FIELD_LIMITS.motherTongue.max}
                      value={form.motherTongue}
                      onChange={(e) => setForm({ ...form, motherTongue: e.target.value })}
                      placeholder="e.g., Tamil"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-diet" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Dietary Preference
                    </label>
                    <select
                      id="reg-diet"
                      value={form.diet}
                      onChange={(e) => setForm({ ...form, diet: e.target.value as DietPreference })}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      <option value="Vegetarian">Vegetarian</option>
                      <option value="Eggetarian">Eggetarian</option>
                      <option value="Non-Vegetarian">Non-Vegetarian</option>
                      <option value="Vegan">Vegan</option>
                      <option value="Jain">Jain</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-about" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Personal Introduction
                    </label>
                    <textarea
                      id="reg-about"
                      rows={4}
                      maxLength={FIELD_LIMITS.about.max}
                      value={form.about}
                      onChange={(e) => setForm({ ...form, about: e.target.value })}
                      placeholder="Describe your values, interests, weekend rhythm, and what brings you joy..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>
                </div>
              </div>
            )}

            {regStep === 3 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-[#E4E0D8]">
                  <h2 className="font-display text-2xl font-semibold text-[#18181B]">
                    Education, Career &amp; Family
                  </h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    Provide clear academic, professional, and family context for thoughtful introductions.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="reg-edu" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Highest Education
                    </label>
                    <input
                      id="reg-edu"
                      type="text"
                      maxLength={FIELD_LIMITS.education.max}
                      value={form.education}
                      onChange={(e) => setForm({ ...form, education: e.target.value })}
                      placeholder="e.g., MBA, IIM Bangalore"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-occ" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Occupation / Role
                    </label>
                    <input
                      id="reg-occ"
                      type="text"
                      maxLength={FIELD_LIMITS.occupation.max}
                      value={form.occupation}
                      onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                      placeholder="e.g., Product Lead"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-org" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Organization or Practice (Optional)
                    </label>
                    <input
                      id="reg-org"
                      type="text"
                      maxLength={FIELD_LIMITS.companyOrPractice.max}
                      value={form.companyOrPractice}
                      onChange={(e) => setForm({ ...form, companyOrPractice: e.target.value })}
                      placeholder="e.g., FinTech Studio / Family Enterprise"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-family" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Family Background
                    </label>
                    <textarea
                      id="reg-family"
                      rows={3}
                      maxLength={FIELD_LIMITS.familyBackground.max}
                      value={form.familyBackground}
                      onChange={(e) => setForm({ ...form, familyBackground: e.target.value })}
                      placeholder="Share parents' background, siblings, and family values..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-partner" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Partner Expectations
                    </label>
                    <textarea
                      id="reg-partner"
                      rows={3}
                      maxLength={FIELD_LIMITS.partnerExpectations.max}
                      value={form.partnerExpectations}
                      onChange={(e) => setForm({ ...form, partnerExpectations: e.target.value })}
                      placeholder="Describe the qualities and shared values you hope to find in a partner..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>
                </div>
              </div>
            )}

            {regStep === 4 && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-[#E4E0D8]">
                  <h2 className="font-display text-2xl font-semibold text-[#18181B]">
                    Private Contact &amp; Visibility
                  </h2>
                  <p className="text-xs text-[#52525B] mt-1">
                    Your contact details are stored separately in your private vault and never shown in the public directory.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Private Contact Email
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      maxLength={FIELD_LIMITS.contactEmail.max}
                      value={contactForm.contactEmail}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, contactEmail: e.target.value })
                      }
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Private Contact Phone
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      maxLength={FIELD_LIMITS.contactPhone.max}
                      value={contactForm.contactPhone}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, contactPhone: e.target.value })
                      }
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-guardian" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Parent / Guardian Name (Optional)
                    </label>
                    <input
                      id="reg-guardian"
                      type="text"
                      maxLength={FIELD_LIMITS.guardianName.max}
                      value={contactForm.guardianName}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, guardianName: e.target.value })
                      }
                      placeholder="e.g., Rajesh Sharma"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-method" className="block text-xs font-medium text-[#18181B] mb-1.5">
                      Preferred Introduction Channel
                    </label>
                    <select
                      id="reg-method"
                      value={contactForm.preferredContactMethod}
                      onChange={(e) =>
                        setContactForm({
                          ...contactForm,
                          preferredContactMethod: e.target.value as PreferredContactMethod,
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      <option value="Family Call">Family Call</option>
                      <option value="Phone">Direct Phone</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <span className="block text-xs font-medium text-[#18181B] mb-2">
                      Directory Visibility
                    </span>
                    <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg">
                      {(['published', 'hidden'] as ProfileVisibility[]).map((vis) => (
                        <button
                          key={vis}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, visibility: vis }))}
                          className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            form.visibility === vis
                              ? 'bg-white text-[#18181B] shadow-xs'
                              : 'text-[#52525B] hover:text-[#18181B]'
                          }`}
                        >
                          {vis === 'published'
                            ? 'Publish to Directory'
                            : 'Save Privately (Hidden)'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {regError && (
              <div className="p-3.5 rounded-lg text-xs font-medium border bg-[#9F1239]/10 text-[#9F1239] border-[#9F1239]/25">
                {regError}
              </div>
            )}

            {/* Wizard Navigation Buttons */}
            <div className="pt-4 border-t border-[#E4E0D8] flex items-center justify-between gap-4">
              {regStep > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setRegError(null);
                    setRegStep((prev) => (prev - 1) as RegistrationStep);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#18181B] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-xs text-[#52525B] tabular-nums">Step 1 of 4</span>
              )}

              {regStep < 4 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="px-6 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {regSubmitting
                    ? 'Registering Profile...'
                    : isSignedIn
                      ? 'Complete Registration'
                      : 'Verify with Google & Register'}
                </button>
              )}
            </div>
          </form>

          {/* Right Live Preview Card */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#E4E0D8] rounded-xl p-6 space-y-4">
              <p className="text-xs font-medium text-[#881337]">Live Biodata Preview</p>
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E0D8]">
                <ProfilePortrait
                  photoKey={form.photoKey}
                  displayName={form.displayName || userName || 'Your Name'}
                  city={form.city || 'Your City'}
                  className="w-full h-full"
                />
              </div>
              <div className="space-y-1 pt-1">
                <h3 className="font-display text-xl font-semibold text-[#18181B] truncate">
                  {form.displayName || 'Your Full Name'}
                </h3>
                <p className="text-xs text-[#52525B]">
                  {form.gender}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{form.age} yrs</span>
                  {form.city ? (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{form.city}</span>
                    </>
                  ) : null}
                </p>
                {form.occupation && (
                  <p className="text-sm text-[#18181B] truncate pt-1">{form.occupation}</p>
                )}
              </div>
            </div>

            <div className="bg-[#F3EFE8] border border-[#E4E0D8] rounded-xl p-5 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#881337] shrink-0 mt-0.5" />
              <p className="text-xs text-[#52525B] leading-relaxed">
                Your email, phone number, and guardian details are isolated inside your private account record and never listed publicly.
              </p>
            </div>
          </aside>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: REGISTERED "MY PROFILE" OVERVIEW + EDIT MODE
  // =========================================================================
  return (
    <section className="max-w-[1200px] mx-auto px-6 py-12 space-y-10">
      {/* Account & Profile Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E4E0D8] pb-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#881337]">My Profile</p>
          <h1 className="font-display text-3xl font-semibold text-[#18181B]">
            {existingProfile.displayName}
          </h1>
          <p className="text-xs text-[#52525B]">
            {userEmail}
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-medium text-[#18181B]">
              {existingProfile.visibility === 'published'
                ? 'Published in Directory'
                : 'Hidden from Directory'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={profileSaving}
            onClick={handleToggleVisibility}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#18181B] bg-white border border-[#E4E0D8] hover:bg-[#F3EFE8] rounded-lg transition-colors cursor-pointer"
          >
            {existingProfile.visibility === 'published' ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Hide from Directory</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Publish to Directory</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setProfileStatus(null);
              setIsEditing((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? 'View My Profile' : 'Edit Profile'}</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#18181B] bg-white border border-[#E4E0D8] hover:bg-[#F3EFE8] rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {!isEditing ? (
        /* Clean Editorial "My Profile" Summary View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#E4E0D8] rounded-xl overflow-hidden">
              <div className="aspect-[3/4] w-full">
                <ProfilePortrait
                  photoKey={existingProfile.photoKey}
                  displayName={existingProfile.displayName}
                  city={existingProfile.city}
                  className="w-full h-full"
                />
              </div>
              <div className="p-6 space-y-3 border-t border-[#E4E0D8]">
                <p className="text-xs text-[#52525B]">
                  {existingProfile.gender}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="tabular-nums">{existingProfile.age} yrs</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {existingProfile.height}
                </p>
                <p className="text-sm font-semibold text-[#18181B]">
                  {existingProfile.occupation}
                </p>
                {existingProfile.companyOrPractice && (
                  <p className="text-xs text-[#52525B]">{existingProfile.companyOrPractice}</p>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E4E0D8] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#18181B]">Private Contact Vault</h2>
                <ShieldCheck className="w-4 h-4 text-[#881337]" />
              </div>
              {existingContact ? (
                <dl className="space-y-2 text-xs">
                  <div>
                    <dt className="text-[#52525B]">Email</dt>
                    <dd className="font-medium text-[#18181B] mt-0.5">{existingContact.contactEmail}</dd>
                  </div>
                  <div>
                    <dt className="text-[#52525B]">Phone</dt>
                    <dd className="font-medium text-[#18181B] mt-0.5 tabular-nums">
                      {existingContact.contactPhone}
                    </dd>
                  </div>
                  {existingContact.guardianName && (
                    <div>
                      <dt className="text-[#52525B]">Parent / Guardian</dt>
                      <dd className="font-medium text-[#18181B] mt-0.5">
                        {existingContact.guardianName}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-[#52525B]">Preferred Channel</dt>
                    <dd className="font-medium text-[#18181B] mt-0.5">
                      {existingContact.preferredContactMethod}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-xs text-[#52525B]">
                  No private contact details saved yet. Click Edit Profile to add your phone or guardian contact.
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E4E0D8] rounded-xl p-6 sm:p-8 space-y-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#E4E0D8]">
              <div>
                <p className="text-xs text-[#52525B]">Current City</p>
                <p className="text-sm font-medium text-[#18181B] mt-1">{existingProfile.city}</p>
              </div>
              <div>
                <p className="text-xs text-[#52525B]">Education</p>
                <p className="text-sm font-medium text-[#18181B] mt-1">{existingProfile.education}</p>
              </div>
              <div>
                <p className="text-xs text-[#52525B]">Religion &amp; Community</p>
                <p className="text-sm font-medium text-[#18181B] mt-1">{existingProfile.religion}</p>
              </div>
              <div>
                <p className="text-xs text-[#52525B]">Mother Tongue</p>
                <p className="text-sm font-medium text-[#18181B] mt-1">
                  {existingProfile.motherTongue}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#52525B]">Marital Status</p>
                <p className="text-sm font-medium text-[#18181B] mt-1">
                  {existingProfile.maritalStatus}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#52525B]">Dietary Preference</p>
                <p className="text-sm font-medium text-[#18181B] mt-1">{existingProfile.diet}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-[#18181B] mb-2">Personal Introduction</h2>
                <p className="text-sm text-[#52525B] leading-relaxed">{existingProfile.about}</p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#18181B] mb-2">Family Background</h2>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  {existingProfile.familyBackground}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#18181B] mb-2">Partner Expectations</h2>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  {existingProfile.partnerExpectations}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Edit Mode: Full Biodata & Private Contact Forms */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleProfileSubmit}
            className="lg:col-span-8 bg-white border border-[#E4E0D8] rounded-xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4E0D8]">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#18181B]">
                  Edit Matrimonial Biodata
                </h2>
                <p className="text-xs text-[#52525B] mt-0.5">
                  Never include phone numbers or email addresses in public biodata fields.
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg self-start">
                {(['published', 'hidden'] as ProfileVisibility[]).map((vis) => (
                  <button
                    key={vis}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, visibility: vis }))}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      form.visibility === vis
                        ? 'bg-white text-[#18181B] shadow-xs'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {vis === 'published' ? 'Published' : 'Hidden'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="bp-name" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Full Name
                </label>
                <input
                  id="bp-name"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.displayName.max}
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bp-gender" className="block text-xs font-medium text-[#18181B] mb-1.5">
                    Profile For
                  </label>
                  <select
                    id="bp-gender"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                    className="w-full px-3 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                  >
                    <option value="Bride">Bride</option>
                    <option value="Groom">Groom</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="bp-age" className="block text-xs font-medium text-[#18181B] mb-1.5">
                    Age
                  </label>
                  <input
                    id="bp-age"
                    type="number"
                    min={FIELD_LIMITS.age.min}
                    max={FIELD_LIMITS.age.max}
                    required
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 text-sm tabular-nums bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bp-height" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Height
                </label>
                <input
                  id="bp-height"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.height.max}
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="bp-city" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Current City
                </label>
                <input
                  id="bp-city"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.city.max}
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="bp-religion" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Religion &amp; Community
                </label>
                <input
                  id="bp-religion"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.religion.max}
                  value={form.religion}
                  onChange={(e) => setForm({ ...form, religion: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="bp-tongue" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Mother Tongue
                </label>
                <input
                  id="bp-tongue"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.motherTongue.max}
                  value={form.motherTongue}
                  onChange={(e) => setForm({ ...form, motherTongue: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="bp-marital" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Marital Status
                </label>
                <select
                  id="bp-marital"
                  value={form.maritalStatus}
                  onChange={(e) => setForm({ ...form, maritalStatus: e.target.value as MaritalStatus })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                >
                  <option value="Never Married">Never Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Awaiting Divorce">Awaiting Divorce</option>
                </select>
              </div>

              <div>
                <label htmlFor="bp-diet" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Dietary Preference
                </label>
                <select
                  id="bp-diet"
                  value={form.diet}
                  onChange={(e) => setForm({ ...form, diet: e.target.value as DietPreference })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Jain">Jain</option>
                </select>
              </div>

              <div>
                <label htmlFor="bp-edu" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Highest Education
                </label>
                <input
                  id="bp-edu"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.education.max}
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="bp-occ" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Occupation / Role
                </label>
                <input
                  id="bp-occ"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.occupation.max}
                  value={form.occupation}
                  onChange={(e) => setForm({ ...form, occupation: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bp-org" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Organization or Practice (Optional)
                </label>
                <input
                  id="bp-org"
                  type="text"
                  maxLength={FIELD_LIMITS.companyOrPractice.max}
                  value={form.companyOrPractice}
                  onChange={(e) => setForm({ ...form, companyOrPractice: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bp-about" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Personal Introduction
                </label>
                <textarea
                  id="bp-about"
                  rows={4}
                  required
                  maxLength={FIELD_LIMITS.about.max}
                  value={form.about}
                  onChange={(e) => setForm({ ...form, about: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bp-family" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Family Background
                </label>
                <textarea
                  id="bp-family"
                  rows={3}
                  required
                  maxLength={FIELD_LIMITS.familyBackground.max}
                  value={form.familyBackground}
                  onChange={(e) => setForm({ ...form, familyBackground: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bp-partner" className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Partner Expectations
                </label>
                <textarea
                  id="bp-partner"
                  rows={3}
                  required
                  maxLength={FIELD_LIMITS.partnerExpectations.max}
                  value={form.partnerExpectations}
                  onChange={(e) => setForm({ ...form, partnerExpectations: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>
            </div>

            {profileStatus && (
              <div
                className={`p-3.5 rounded-lg text-xs font-medium border ${
                  profileStatus.type === 'ok'
                    ? 'bg-[#166534]/10 text-[#166534] border-[#166534]/25'
                    : 'bg-[#9F1239]/10 text-[#9F1239] border-[#9F1239]/25'
                }`}
              >
                {profileStatus.text}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {profileSaving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-3 text-sm font-medium text-[#52525B] hover:text-[#18181B] bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9F1239] hover:bg-[#9F1239]/10 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Biodata</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#52525B]">Confirm removal?</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleteProfile();
                      setConfirmDelete(false);
                      setIsEditing(false);
                      setRegStep(1);
                      setForm(DEFAULT_PROFILE_FORM);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-[#9F1239] rounded-lg cursor-pointer"
                  >
                    Yes, Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-1.5 text-xs font-medium text-[#52525B] bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </form>

          {/* Right: Private Contact Vault Editor */}
          <div className="lg:col-span-4 space-y-6">
            <form
              onSubmit={handleContactSubmit}
              className="bg-white border border-[#E4E0D8] rounded-xl p-6 space-y-4"
            >
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#881337] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-[#18181B]">Private Contact Vault</h2>
                  <p className="text-xs text-[#52525B] mt-0.5 leading-relaxed">
                    Isolated in your private owner-only record. Never shown in the public directory.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="pc-email" className="block text-xs font-medium text-[#18181B] mb-1">
                  Contact Email
                </label>
                <input
                  id="pc-email"
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.contactEmail.max}
                  value={contactForm.contactEmail}
                  onChange={(e) => setContactForm({ ...contactForm, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="pc-phone" className="block text-xs font-medium text-[#18181B] mb-1">
                  Contact Phone
                </label>
                <input
                  id="pc-phone"
                  type="tel"
                  required
                  maxLength={FIELD_LIMITS.contactPhone.max}
                  value={contactForm.contactPhone}
                  onChange={(e) => setContactForm({ ...contactForm, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="pc-guardian" className="block text-xs font-medium text-[#18181B] mb-1">
                  Parent / Guardian Name (Optional)
                </label>
                <input
                  id="pc-guardian"
                  type="text"
                  maxLength={FIELD_LIMITS.guardianName.max}
                  value={contactForm.guardianName}
                  onChange={(e) => setContactForm({ ...contactForm, guardianName: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                />
              </div>

              <div>
                <label htmlFor="pc-method" className="block text-xs font-medium text-[#18181B] mb-1">
                  Preferred Introduction Channel
                </label>
                <select
                  id="pc-method"
                  value={contactForm.preferredContactMethod}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      preferredContactMethod: e.target.value as PreferredContactMethod,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                >
                  <option value="Family Call">Family Call</option>
                  <option value="Phone">Direct Phone</option>
                  <option value="Email">Email</option>
                </select>
              </div>

              {contactStatus && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium border ${
                    contactStatus.type === 'ok'
                      ? 'bg-[#166534]/10 text-[#166534] border-[#166534]/25'
                      : 'bg-[#9F1239]/10 text-[#9F1239] border-[#9F1239]/25'
                  }`}
                >
                  {contactStatus.text}
                </div>
              )}

              <button
                type="submit"
                disabled={contactSaving}
                className="w-full py-2.5 px-4 text-xs font-medium text-[#18181B] bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg transition-colors cursor-pointer"
              >
                {contactSaving ? 'Saving Contact...' : 'Save Private Contact'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
