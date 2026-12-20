import React, { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, Trash2 } from 'lucide-react';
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

export const MyProfileView: React.FC<MyProfileViewProps> = ({
  isSignedIn,
  userEmail,
  userName,
  existingProfile,
  existingContact,
  onPromptSignIn,
  onSignOut,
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

  if (!isSignedIn) {
    return (
      <section className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="max-w-xl mx-auto bg-white border border-[#E4E0D8] rounded-xl p-8 sm:p-10 text-center space-y-5">
          <p className="text-xs font-medium text-[#881337]">Member Biodata</p>
          <h1 className="font-display text-3xl font-semibold text-[#18181B]">
            Create Your Niku Matrimony Profile
          </h1>
          <p className="text-sm text-[#52525B] leading-relaxed">
            Sign in with Google to publish your biodata, manage directory visibility, and store private family contact preferences.
          </p>
          <button
            type="button"
            onClick={onPromptSignIn}
            className="px-6 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </section>
    );
  }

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
            ? 'Your biodata has been saved and published to the Niku Matrimony directory.'
            : 'Your biodata has been saved privately (hidden from the public directory).',
      });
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

  return (
    <section className="max-w-[1200px] mx-auto px-6 py-12 space-y-10">
      {/* Account Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E4E0D8] pb-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#881337]">Member Account</p>
          <h1 className="font-display text-3xl font-semibold text-[#18181B]">
            Your Biodata &amp; Privacy Settings
          </h1>
          <p className="text-xs text-[#52525B]">
            Signed in as {userEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#52525B] hover:text-[#18181B] bg-white border border-[#E4E0D8] hover:bg-[#F3EFE8] rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Public Biodata Editor */}
        <form
          onSubmit={handleProfileSubmit}
          className="lg:col-span-8 bg-white border border-[#E4E0D8] rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4E0D8]">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#18181B]">
                Matrimonial Biodata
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
                placeholder="e.g., Aarav Sharma"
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
                placeholder={`e.g., 5'8" (173 cm)`}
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
                placeholder="e.g., Pune"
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
                placeholder="e.g., Hindu · Brahmin"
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
                placeholder="e.g., Marathi"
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
                placeholder="e.g., B.Tech, IIT Bombay"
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
                placeholder="e.g., Senior Systems Engineer"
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
                placeholder="e.g., Tata Consultancy / Independent Practice"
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
                placeholder="Describe your personality, interests, and daily values..."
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
                placeholder="Share a brief overview of your parents, siblings, and family values..."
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
                placeholder="What qualities, values, or outlook matter most to you in a life partner?"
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
            <button
              type="submit"
              disabled={profileSaving}
              className="px-6 py-3 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {profileSaving
                ? 'Saving Biodata...'
                : existingProfile
                  ? 'Update Biodata'
                  : 'Publish Biodata'}
            </button>

            {existingProfile && !confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9F1239] hover:bg-[#9F1239]/10 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Biodata</span>
              </button>
            )}

            {existingProfile && confirmDelete && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#52525B]">Confirm removal?</span>
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteProfile();
                    setConfirmDelete(false);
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

        {/* Right: Preview Crest + Private Contact Vault */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E4E0D8] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#18181B]">Biodata Card Preview</h2>
            <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E0D8]">
              <ProfilePortrait
                photoKey={form.photoKey}
                displayName={form.displayName || userName || 'Your Name'}
                city={form.city || 'Your City'}
                className="w-full h-full"
              />
            </div>
            <p className="text-xs text-[#52525B] leading-relaxed">
              Member-created profiles display an architectural Niku monogram crest in the directory.
            </p>
          </div>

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
                placeholder="+91 98XXXXXXXX"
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
                placeholder="e.g., Rajesh Sharma"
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
    </section>
  );
};
