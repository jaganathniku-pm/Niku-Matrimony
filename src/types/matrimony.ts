export type Gender = 'Bride' | 'Groom';

export type MaritalStatus = 'Never Married' | 'Divorced' | 'Widowed' | 'Awaiting Divorce';

export type DietPreference = 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian' | 'Vegan' | 'Jain';

export type ProfileVisibility = 'published' | 'hidden';

export type PreferredContactMethod = 'Phone' | 'Email' | 'Family Call';

export type InterestStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn';

export interface MatrimonyProfile {
  id: string;
  ownerId: string;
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
  companyOrPractice?: string;
  diet: DietPreference;
  about: string;
  familyBackground: string;
  partnerExpectations: string;
  photoKey?: string;
  visibility: ProfileVisibility;
  isCurated?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateContact {
  ownerId: string;
  contactEmail: string;
  contactPhone: string;
  guardianName?: string;
  preferredContactMethod: PreferredContactMethod;
  updatedAt?: unknown;
}

export interface ShortlistItem {
  id: string;
  ownerId: string;
  profileId: string;
  profileName: string;
  profileGender: Gender;
  profileAge: number;
  profileCity: string;
  profileOccupation: string;
  profilePhotoKey?: string;
  note?: string;
  introStatus: 'saved' | 'sent';
  createdAt?: unknown;
}

export interface InterestRequest {
  id: string;
  fromOwnerId: string;
  fromName: string;
  fromSummary: string;
  toOwnerId: string;
  toProfileId: string;
  toName: string;
  toSummary: string;
  message: string;
  status: InterestStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ActiveTab = 'discover' | 'stories' | 'matches' | 'profile';
