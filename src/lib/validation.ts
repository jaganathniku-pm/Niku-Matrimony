import { DietPreference, Gender, MaritalStatus, PreferredContactMethod, ProfileVisibility } from '../types/matrimony';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  id: { min: 1, max: 128, pattern: /^[a-zA-Z0-9_\-]+$/ },
  displayName: { min: 2, max: 60 },
  age: { min: 21, max: 75 },
  height: { min: 2, max: 16 },
  city: { min: 2, max: 50 },
  motherTongue: { min: 2, max: 40 },
  religion: { min: 2, max: 40 },
  education: { min: 2, max: 80 },
  occupation: { min: 2, max: 80 },
  companyOrPractice: { min: 0, max: 80 },
  about: { min: 10, max: 800 },
  familyBackground: { min: 5, max: 500 },
  partnerExpectations: { min: 5, max: 500 },
  photoKey: { min: 0, max: 40, pattern: /^[a-zA-Z0-9_\-]*$/ },
  contactEmail: { min: 5, max: 120 },
  contactPhone: { min: 5, max: 25 },
  guardianName: { min: 0, max: 60 },
  shortlistNote: { min: 0, max: 300 },
  interestMessage: { min: 5, max: 400 },
  summary: { min: 2, max: 120 },
} as const;

export interface ProfileFormValues {
  displayName: string;
  gender: Gender;
  age: number;
  height: string;
  city: string;
  motherTongue: string;
  religion: string;
  maritalStatus: MaritalStatus;
  education: string;
  occupation: string;
  companyOrPractice: string;
  diet: DietPreference;
  about: string;
  familyBackground: string;
  partnerExpectations: string;
  photoKey: string;
  visibility: ProfileVisibility;
}

export interface PrivateContactFormValues {
  contactEmail: string;
  contactPhone: string;
  guardianName: string;
  preferredContactMethod: PreferredContactMethod;
}

export function validateProfileForm(values: ProfileFormValues): string | null {
  const name = values.displayName.trim();
  if (name.length < FIELD_LIMITS.displayName.min || name.length > FIELD_LIMITS.displayName.max) {
    return `Display name must be between ${FIELD_LIMITS.displayName.min} and ${FIELD_LIMITS.displayName.max} characters.`;
  }
  if (!Number.isInteger(values.age) || values.age < FIELD_LIMITS.age.min || values.age > FIELD_LIMITS.age.max) {
    return `Age must be a whole number between ${FIELD_LIMITS.age.min} and ${FIELD_LIMITS.age.max}.`;
  }
  const height = values.height.trim();
  if (height.length < FIELD_LIMITS.height.min || height.length > FIELD_LIMITS.height.max) {
    return `Height must be between ${FIELD_LIMITS.height.min} and ${FIELD_LIMITS.height.max} characters (e.g., 5'7").`;
  }
  const city = values.city.trim();
  if (city.length < FIELD_LIMITS.city.min || city.length > FIELD_LIMITS.city.max) {
    return `City must be between ${FIELD_LIMITS.city.min} and ${FIELD_LIMITS.city.max} characters.`;
  }
  const tongue = values.motherTongue.trim();
  if (tongue.length < FIELD_LIMITS.motherTongue.min || tongue.length > FIELD_LIMITS.motherTongue.max) {
    return `Mother tongue must be between ${FIELD_LIMITS.motherTongue.min} and ${FIELD_LIMITS.motherTongue.max} characters.`;
  }
  const religion = values.religion.trim();
  if (religion.length < FIELD_LIMITS.religion.min || religion.length > FIELD_LIMITS.religion.max) {
    return `Religion or community must be between ${FIELD_LIMITS.religion.min} and ${FIELD_LIMITS.religion.max} characters.`;
  }
  const edu = values.education.trim();
  if (edu.length < FIELD_LIMITS.education.min || edu.length > FIELD_LIMITS.education.max) {
    return `Education must be between ${FIELD_LIMITS.education.min} and ${FIELD_LIMITS.education.max} characters.`;
  }
  const occ = values.occupation.trim();
  if (occ.length < FIELD_LIMITS.occupation.min || occ.length > FIELD_LIMITS.occupation.max) {
    return `Occupation must be between ${FIELD_LIMITS.occupation.min} and ${FIELD_LIMITS.occupation.max} characters.`;
  }
  if (values.companyOrPractice.trim().length > FIELD_LIMITS.companyOrPractice.max) {
    return `Organization name cannot exceed ${FIELD_LIMITS.companyOrPractice.max} characters.`;
  }
  const about = values.about.trim();
  if (about.length < FIELD_LIMITS.about.min || about.length > FIELD_LIMITS.about.max) {
    return `Personal introduction must be between ${FIELD_LIMITS.about.min} and ${FIELD_LIMITS.about.max} characters.`;
  }
  const family = values.familyBackground.trim();
  if (family.length < FIELD_LIMITS.familyBackground.min || family.length > FIELD_LIMITS.familyBackground.max) {
    return `Family background must be between ${FIELD_LIMITS.familyBackground.min} and ${FIELD_LIMITS.familyBackground.max} characters.`;
  }
  const partner = values.partnerExpectations.trim();
  if (partner.length < FIELD_LIMITS.partnerExpectations.min || partner.length > FIELD_LIMITS.partnerExpectations.max) {
    return `Partner expectations must be between ${FIELD_LIMITS.partnerExpectations.min} and ${FIELD_LIMITS.partnerExpectations.max} characters.`;
  }
  if (values.photoKey && !FIELD_LIMITS.photoKey.pattern.test(values.photoKey)) {
    return 'Invalid portrait selection.';
  }
  return null;
}

export function validatePrivateContactForm(values: PrivateContactFormValues): string | null {
  const email = values.contactEmail.trim();
  if (email.length < FIELD_LIMITS.contactEmail.min || email.length > FIELD_LIMITS.contactEmail.max || !email.includes('@')) {
    return 'Please enter a valid contact email address.';
  }
  const phone = values.contactPhone.trim();
  if (phone.length < FIELD_LIMITS.contactPhone.min || phone.length > FIELD_LIMITS.contactPhone.max) {
    return `Phone number must be between ${FIELD_LIMITS.contactPhone.min} and ${FIELD_LIMITS.contactPhone.max} characters.`;
  }
  if (values.guardianName.trim().length > FIELD_LIMITS.guardianName.max) {
    return `Guardian name cannot exceed ${FIELD_LIMITS.guardianName.max} characters.`;
  }
  return null;
}

export function validateInterestMessage(message: string): string | null {
  const trimmed = message.trim();
  if (trimmed.length < FIELD_LIMITS.interestMessage.min || trimmed.length > FIELD_LIMITS.interestMessage.max) {
    return `Introduction message must be between ${FIELD_LIMITS.interestMessage.min} and ${FIELD_LIMITS.interestMessage.max} characters.`;
  }
  return null;
}
