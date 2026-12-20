/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MyMatchesView } from './components/MyMatchesView';
import { MyProfileView } from './components/MyProfileView';
import { ProfileCard } from './components/ProfileCard';
import { ProfileDetailModal } from './components/ProfileDetailModal';
import { SignInModal } from './components/SignInModal';
import { StoriesSection } from './components/StoriesSection';
import { CURATED_PROFILES } from './data/curatedProfiles';
import { auth, db, googleProvider } from './lib/firebase';
import { handleFirestoreError, OperationType } from './lib/firestoreErrors';
import {
  FIELD_LIMITS,
  PrivateContactFormValues,
  ProfileFormValues,
  validateInterestMessage,
  validatePrivateContactForm,
  validateProfileForm,
} from './lib/validation';
import {
  ActiveTab,
  DietPreference,
  Gender,
  InterestRequest,
  MatrimonyProfile,
  PrivateContact,
  ShortlistItem,
} from './types/matrimony';

type GenderFilter = 'All' | Gender;
type AgeBracket = 'All' | '21-27' | '28-31' | '32+';

function MatrimonyAppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('discover');
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [signInReason, setSignInReason] = useState<string | undefined>(undefined);

  // Directory & user records
  const [memberProfiles, setMemberProfiles] = useState<MatrimonyProfile[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [ownProfile, setOwnProfile] = useState<MatrimonyProfile | null>(null);
  const [ownPrivateContact, setOwnPrivateContact] = useState<PrivateContact | null>(null);
  const [shortlists, setShortlists] = useState<ShortlistItem[]>([]);
  const [receivedInterests, setReceivedInterests] = useState<InterestRequest[]>([]);
  const [sentInterests, setSentInterests] = useState<InterestRequest[]>([]);

  // Discovery filters
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('All');
  const [ageBracket, setAgeBracket] = useState<AgeBracket>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [dietFilter, setDietFilter] = useState<'All' | DietPreference>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Active biodata detail modal
  const [selectedProfile, setSelectedProfile] = useState<MatrimonyProfile | null>(null);

  // Feedback toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const directoryRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  if (fatalError) {
    throw fatalError;
  }

  // Subscribe to Firebase Auth readiness
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load published member profiles from Firestore
  const loadPublishedProfiles = useCallback(async () => {
    const path = 'profiles';
    setDirectoryLoading(true);
    try {
      const q = query(
        collection(db, path),
        where('visibility', '==', 'published'),
        limit(30),
      );
      const snap = await getDocs(q);
      const docs: MatrimonyProfile[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || d.id),
          displayName: String(data.displayName || ''),
          gender: (data.gender === 'Groom' ? 'Groom' : 'Bride') as Gender,
          age: Number(data.age || 25),
          height: String(data.height || ''),
          city: String(data.city || ''),
          motherTongue: String(data.motherTongue || ''),
          religion: String(data.religion || ''),
          maritalStatus: data.maritalStatus || 'Never Married',
          education: String(data.education || ''),
          occupation: String(data.occupation || ''),
          companyOrPractice: data.companyOrPractice ? String(data.companyOrPractice) : '',
          diet: data.diet || 'Vegetarian',
          about: String(data.about || ''),
          familyBackground: String(data.familyBackground || ''),
          partnerExpectations: String(data.partnerExpectations || ''),
          photoKey: data.photoKey ? String(data.photoKey) : '',
          visibility: data.visibility === 'hidden' ? 'hidden' : 'published',
          isCurated: false,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      setMemberProfiles(docs);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setDirectoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedProfiles();
  }, [loadPublishedProfiles]);

  // Load user-specific own profile & private contact once auth is ready
  const loadOwnData = useCallback(async (uid: string) => {
    const profilePath = `profiles/${uid}`;
    try {
      const profileSnap = await getDoc(doc(db, 'profiles', uid));
      if (profileSnap.exists()) {
        const data = profileSnap.data();
        setOwnProfile({
          id: profileSnap.id,
          ownerId: String(data.ownerId || uid),
          displayName: String(data.displayName || ''),
          gender: (data.gender === 'Groom' ? 'Groom' : 'Bride') as Gender,
          age: Number(data.age || 25),
          height: String(data.height || ''),
          city: String(data.city || ''),
          motherTongue: String(data.motherTongue || ''),
          religion: String(data.religion || ''),
          maritalStatus: data.maritalStatus || 'Never Married',
          education: String(data.education || ''),
          occupation: String(data.occupation || ''),
          companyOrPractice: data.companyOrPractice ? String(data.companyOrPractice) : '',
          diet: data.diet || 'Vegetarian',
          about: String(data.about || ''),
          familyBackground: String(data.familyBackground || ''),
          partnerExpectations: String(data.partnerExpectations || ''),
          photoKey: data.photoKey ? String(data.photoKey) : '',
          visibility: data.visibility === 'hidden' ? 'hidden' : 'published',
          isCurated: false,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        });
      } else {
        setOwnProfile(null);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, profilePath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }

    const contactPath = `users/${uid}/private/contact`;
    try {
      const contactSnap = await getDoc(doc(db, 'users', uid, 'private', 'contact'));
      if (contactSnap.exists()) {
        const data = contactSnap.data();
        setOwnPrivateContact({
          ownerId: String(data.ownerId || uid),
          contactEmail: String(data.contactEmail || ''),
          contactPhone: String(data.contactPhone || ''),
          guardianName: data.guardianName ? String(data.guardianName) : '',
          preferredContactMethod: data.preferredContactMethod || 'Family Call',
          updatedAt: data.updatedAt,
        });
      } else {
        setOwnPrivateContact(null);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, contactPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  }, []);

  useEffect(() => {
    const uid = user?.uid;
    if (!authReady) return;
    if (!uid) {
      setOwnProfile(null);
      setOwnPrivateContact(null);
      setShortlists([]);
      setReceivedInterests([]);
      setSentInterests([]);
      return;
    }

    loadOwnData(uid);

    // Live shortlist listener
    const shortlistPath = `users/${uid}/shortlists`;
    const shortlistQ = query(collection(db, shortlistPath), limit(50));
    const unsubShortlist = onSnapshot(
      shortlistQ,
      (snap) => {
        const items: ShortlistItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || uid),
            profileId: String(data.profileId || d.id),
            profileName: String(data.profileName || ''),
            profileGender: (data.profileGender === 'Groom' ? 'Groom' : 'Bride') as Gender,
            profileAge: Number(data.profileAge || 25),
            profileCity: String(data.profileCity || ''),
            profileOccupation: String(data.profileOccupation || ''),
            profilePhotoKey: data.profilePhotoKey ? String(data.profilePhotoKey) : '',
            note: data.note ? String(data.note) : '',
            introStatus: data.introStatus === 'sent' ? 'sent' : 'saved',
            createdAt: data.createdAt,
          };
        });
        setShortlists(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, shortlistPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    // Live received interests listener
    const interestsPath = 'interests';
    const receivedQ = query(
      collection(db, interestsPath),
      where('toOwnerId', '==', uid),
      limit(50),
    );
    const unsubReceived = onSnapshot(
      receivedQ,
      (snap) => {
        const items: InterestRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fromOwnerId: String(data.fromOwnerId || ''),
            fromName: String(data.fromName || ''),
            fromSummary: String(data.fromSummary || ''),
            toOwnerId: String(data.toOwnerId || ''),
            toProfileId: String(data.toProfileId || ''),
            toName: String(data.toName || ''),
            toSummary: String(data.toSummary || ''),
            message: String(data.message || ''),
            status: data.status || 'pending',
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setReceivedInterests(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, interestsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    // Live sent interests listener
    const sentQ = query(
      collection(db, interestsPath),
      where('fromOwnerId', '==', uid),
      limit(50),
    );
    const unsubSent = onSnapshot(
      sentQ,
      (snap) => {
        const items: InterestRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            fromOwnerId: String(data.fromOwnerId || ''),
            fromName: String(data.fromName || ''),
            fromSummary: String(data.fromSummary || ''),
            toOwnerId: String(data.toOwnerId || ''),
            toProfileId: String(data.toProfileId || ''),
            toName: String(data.toName || ''),
            toSummary: String(data.toSummary || ''),
            message: String(data.message || ''),
            status: data.status || 'pending',
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setSentInterests(items);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, interestsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return () => {
      unsubShortlist();
      unsubReceived();
      unsubSent();
    };
  }, [authReady, user?.uid, loadOwnData]);

  // Combine member profiles (live Firestore) with curated showcase profiles
  const allProfiles = useMemo(() => {
    const memberIds = new Set(memberProfiles.map((p) => p.id));
    const merged = [...memberProfiles];
    for (const curated of CURATED_PROFILES) {
      if (!memberIds.has(curated.id)) {
        merged.push(curated);
      }
    }
    return merged;
  }, [memberProfiles]);

  const availableCities = useMemo(() => {
    const citySet = new Set<string>();
    allProfiles.forEach((p) => {
      if (p.city) citySet.add(p.city);
    });
    return ['All', ...Array.from(citySet).sort()];
  }, [allProfiles]);

  const filteredProfiles = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return allProfiles.filter((profile) => {
      if (genderFilter !== 'All' && profile.gender !== genderFilter) return false;
      if (cityFilter !== 'All' && profile.city !== cityFilter) return false;
      if (dietFilter !== 'All' && profile.diet !== dietFilter) return false;
      if (ageBracket === '21-27' && (profile.age < 21 || profile.age > 27)) return false;
      if (ageBracket === '28-31' && (profile.age < 28 || profile.age > 31)) return false;
      if (ageBracket === '32+' && profile.age < 32) return false;
      if (term) {
        const haystack = [
          profile.displayName,
          profile.city,
          profile.occupation,
          profile.education,
          profile.motherTongue,
          profile.religion,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [allProfiles, genderFilter, cityFilter, dietFilter, ageBracket, searchQuery]);

  const shortlistedIds = useMemo(
    () => new Set(shortlists.map((s) => s.profileId)),
    [shortlists],
  );

  const sentProfileIds = useMemo(() => {
    const ids = new Set<string>();
    sentInterests
      .filter((i) => i.status !== 'withdrawn')
      .forEach((i) => ids.add(i.toProfileId));
    shortlists
      .filter((s) => s.introStatus === 'sent')
      .forEach((s) => ids.add(s.profileId));
    return ids;
  }, [sentInterests, shortlists]);

  const hasActiveFilters =
    genderFilter !== 'All' ||
    ageBracket !== 'All' ||
    cityFilter !== 'All' ||
    dietFilter !== 'All' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setGenderFilter('All');
    setAgeBracket('All');
    setCityFilter('All');
    setDietFilter('All');
    setSearchQuery('');
  };

  // Auth handlers
  const handleGoogleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
    showToast('Signed in to Niku Matrimony.');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('You have been signed out.');
    setActiveTab('discover');
  };

  const requireAuth = (reason: string): User | null => {
    if (!user) {
      setSignInReason(reason);
      setSignInModalOpen(true);
      return null;
    }
    return user;
  };

  // Shortlist actions
  const handleToggleShortlist = async (profile: MatrimonyProfile) => {
    const authedUser = requireAuth(
      `Sign in with Google to save ${profile.displayName} to your private shortlist.`,
    );
    if (!authedUser) return;

    const uid = authedUser.uid;
    const path = `users/${uid}/shortlists/${profile.id}`;
    const docRef = doc(db, 'users', uid, 'shortlists', profile.id);

    try {
      if (shortlistedIds.has(profile.id)) {
        await deleteDoc(docRef);
        showToast(`Removed ${profile.displayName} from your shortlist.`);
      } else {
        await setDoc(docRef, {
          ownerId: uid,
          profileId: profile.id,
          profileName: profile.displayName.slice(0, FIELD_LIMITS.displayName.max),
          profileGender: profile.gender,
          profileAge: profile.age,
          profileCity: profile.city.slice(0, FIELD_LIMITS.city.max),
          profileOccupation: profile.occupation.slice(0, FIELD_LIMITS.occupation.max),
          profilePhotoKey: profile.photoKey || '',
          note: '',
          introStatus: 'saved',
          createdAt: serverTimestamp(),
        });
        showToast(`Saved ${profile.displayName} to your shortlist.`);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleRemoveShortlist = async (profileId: string) => {
    if (!user) return;
    const path = `users/${user.uid}/shortlists/${profileId}`;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'shortlists', profileId));
      showToast('Removed from shortlist.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSaveShortlistNote = async (profileId: string, note: string) => {
    if (!user) return;
    const path = `users/${user.uid}/shortlists/${profileId}`;
    const trimmed = note.trim().slice(0, FIELD_LIMITS.shortlistNote.max);
    try {
      await updateDoc(doc(db, 'users', user.uid, 'shortlists', profileId), {
        note: trimmed,
      });
      showToast('Private note saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // Express interest action
  const handleSendInterest = async (profile: MatrimonyProfile, message: string) => {
    const authedUser = requireAuth(
      `Sign in with Google to send a personal introduction to ${profile.displayName}.`,
    );
    if (!authedUser) return;

    const validationError = validateInterestMessage(message);
    if (validationError) {
      throw new Error(validationError);
    }

    const uid = authedUser.uid;
    const trimmedMessage = message.trim().slice(0, FIELD_LIMITS.interestMessage.max);

    // For curated showcase profiles not stored in Firestore profiles/, record introduction in shortlist
    if (profile.isCurated) {
      const shortlistPath = `users/${uid}/shortlists/${profile.id}`;
      try {
        await setDoc(doc(db, 'users', uid, 'shortlists', profile.id), {
          ownerId: uid,
          profileId: profile.id,
          profileName: profile.displayName.slice(0, FIELD_LIMITS.displayName.max),
          profileGender: profile.gender,
          profileAge: profile.age,
          profileCity: profile.city.slice(0, FIELD_LIMITS.city.max),
          profileOccupation: profile.occupation.slice(0, FIELD_LIMITS.occupation.max),
          profilePhotoKey: profile.photoKey || '',
          note: trimmedMessage.slice(0, FIELD_LIMITS.shortlistNote.max),
          introStatus: 'sent',
          createdAt: serverTimestamp(),
        });
        showToast(`Introduction saved for ${profile.displayName}.`);
        return;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, shortlistPath);
      }
    }

    // For registered member profiles stored in Firestore, create a real Interest document
    const interestId = `${uid}_${profile.id}_${Date.now()}`;
    const path = `interests/${interestId}`;
    const senderName = (
      ownProfile?.displayName ||
      authedUser.displayName ||
      'Niku Member'
    ).slice(0, FIELD_LIMITS.displayName.max);
    const senderSummary = ownProfile
      ? `${ownProfile.gender} · ${ownProfile.age} yrs · ${ownProfile.city}`
      : 'Verified Niku Matrimony Member';
    const recipientSummary = `${profile.gender} · ${profile.age} yrs · ${profile.city}`;

    try {
      await setDoc(doc(db, 'interests', interestId), {
        fromOwnerId: uid,
        fromName: senderName,
        fromSummary: senderSummary.slice(0, FIELD_LIMITS.summary.max),
        toOwnerId: profile.ownerId,
        toProfileId: profile.id,
        toName: profile.displayName.slice(0, FIELD_LIMITS.displayName.max),
        toSummary: recipientSummary.slice(0, FIELD_LIMITS.summary.max),
        message: trimmedMessage,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast(`Introduction sent to ${profile.displayName}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleRespondInterest = async (
    interestId: string,
    decision: 'accepted' | 'declined',
  ) => {
    if (!user) return;
    const path = `interests/${interestId}`;
    try {
      await updateDoc(doc(db, 'interests', interestId), {
        status: decision,
        updatedAt: serverTimestamp(),
      });
      showToast(
        decision === 'accepted'
          ? 'Introduction accepted.'
          : 'Introduction declined.',
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleWithdrawInterest = async (interestId: string) => {
    if (!user) return;
    const path = `interests/${interestId}`;
    try {
      await updateDoc(doc(db, 'interests', interestId), {
        status: 'withdrawn',
        updatedAt: serverTimestamp(),
      });
      showToast('Introduction request withdrawn.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  // Profile CRUD
  const handleSaveProfile = async (values: ProfileFormValues) => {
    if (!user) return;
    const validationError = validateProfileForm(values);
    if (validationError) {
      throw new Error(validationError);
    }

    const uid = user.uid;
    const path = `profiles/${uid}`;
    const docRef = doc(db, 'profiles', uid);
    const payload = {
      ownerId: uid,
      displayName: values.displayName.trim(),
      gender: values.gender,
      age: Number(values.age),
      height: values.height.trim(),
      city: values.city.trim(),
      motherTongue: values.motherTongue.trim(),
      religion: values.religion.trim(),
      maritalStatus: values.maritalStatus,
      education: values.education.trim(),
      occupation: values.occupation.trim(),
      companyOrPractice: values.companyOrPractice.trim(),
      diet: values.diet,
      about: values.about.trim(),
      familyBackground: values.familyBackground.trim(),
      partnerExpectations: values.partnerExpectations.trim(),
      photoKey: values.photoKey.trim(),
      visibility: values.visibility,
      updatedAt: serverTimestamp(),
    };

    try {
      if (ownProfile) {
        await updateDoc(docRef, payload);
      } else {
        await setDoc(docRef, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      await loadOwnData(uid);
      await loadPublishedProfiles();
      showToast('Your biodata has been saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleDeleteProfile = async () => {
    if (!user) return;
    const uid = user.uid;
    const path = `profiles/${uid}`;
    try {
      await deleteDoc(doc(db, 'profiles', uid));
      setOwnProfile(null);
      await loadPublishedProfiles();
      showToast('Your biodata has been removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSavePrivateContact = async (values: PrivateContactFormValues) => {
    if (!user) return;
    const validationError = validatePrivateContactForm(values);
    if (validationError) {
      throw new Error(validationError);
    }

    const uid = user.uid;
    const path = `users/${uid}/private/contact`;
    try {
      await setDoc(doc(db, 'users', uid, 'private', 'contact'), {
        ownerId: uid,
        contactEmail: values.contactEmail.trim(),
        contactPhone: values.contactPhone.trim(),
        guardianName: values.guardianName.trim(),
        preferredContactMethod: values.preferredContactMethod,
        updatedAt: serverTimestamp(),
      });
      await loadOwnData(uid);
      showToast('Private contact vault updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleOpenProfileById = (profileId: string) => {
    const found = allProfiles.find((p) => p.id === profileId);
    if (found) {
      setSelectedProfile(found);
    } else {
      showToast('This biodata is currently hidden or no longer available.');
    }
  };

  const handleCompleteRegistration = async (
    values: ProfileFormValues,
    contactValues: PrivateContactFormValues,
  ) => {
    const profileErr = validateProfileForm(values);
    if (profileErr) {
      throw new Error(profileErr);
    }
    const contactErr = validatePrivateContactForm(contactValues);
    if (contactErr) {
      throw new Error(contactErr);
    }

    let activeUser = auth.currentUser;
    if (!activeUser) {
      const cred = await signInWithPopup(auth, googleProvider);
      activeUser = cred.user;
    }

    const uid = activeUser.uid;
    const profilePath = `profiles/${uid}`;
    const contactPath = `users/${uid}/private/contact`;

    try {
      await setDoc(doc(db, 'profiles', uid), {
        ownerId: uid,
        displayName: values.displayName.trim(),
        gender: values.gender,
        age: Number(values.age),
        height: values.height.trim(),
        city: values.city.trim(),
        motherTongue: values.motherTongue.trim(),
        religion: values.religion.trim(),
        maritalStatus: values.maritalStatus,
        education: values.education.trim(),
        occupation: values.occupation.trim(),
        companyOrPractice: values.companyOrPractice.trim(),
        diet: values.diet,
        about: values.about.trim(),
        familyBackground: values.familyBackground.trim(),
        partnerExpectations: values.partnerExpectations.trim(),
        photoKey: values.photoKey.trim(),
        visibility: values.visibility,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, profilePath);
    }

    try {
      await setDoc(doc(db, 'users', uid, 'private', 'contact'), {
        ownerId: uid,
        contactEmail: contactValues.contactEmail.trim(),
        contactPhone: contactValues.contactPhone.trim(),
        guardianName: contactValues.guardianName.trim(),
        preferredContactMethod: contactValues.preferredContactMethod,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, contactPath);
    }

    await loadOwnData(uid);
    await loadPublishedProfiles();
    showToast(
      values.visibility === 'published'
        ? 'Registration complete! Your profile is now published.'
        : 'Registration complete! Your profile is saved privately.',
    );
  };

  const handleHeaderPrimaryAction = () => {
    if (!user) {
      setActiveTab('profile');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActiveTab('profile');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateFromHero = () => {
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#18181B]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isSignedIn={Boolean(user)}
        hasOwnProfile={Boolean(ownProfile)}
        onPrimaryAction={handleHeaderPrimaryAction}
      />

      <main className="flex-1">
        {activeTab === 'discover' && (
          <>
            <HeroSection
              onBrowseClick={() => {
                directoryRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              onCreateProfileClick={handleCreateFromHero}
              hasOwnProfile={Boolean(ownProfile)}
            />

            {/* Curated Directory Section */}
            <section
              ref={directoryRef}
              id="discover-directory"
              className="max-w-[1200px] mx-auto px-6 py-14 space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[#881337]">Member Directory</p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18181B] text-balance">
                    Curated &amp; Verified Profiles
                  </h2>
                </div>
                <p className="text-sm text-[#52525B] tabular-nums">
                  {directoryLoading
                    ? 'Loading member directory...'
                    : `${filteredProfiles.length} ${
                        filteredProfiles.length === 1 ? 'Profile' : 'Profiles'
                      } Shown`}
                </p>
              </div>

              {/* Filter Toolbar */}
              <div className="bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Segmented Gender Filter */}
                  <div className="inline-flex items-center gap-1 p-1 bg-[#F3EFE8] border border-[#E4E0D8] rounded-lg self-start">
                    {(['All', 'Bride', 'Groom'] as GenderFilter[]).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setGenderFilter(option)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          genderFilter === option
                            ? 'bg-white text-[#18181B] shadow-xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {option === 'All' ? 'All Profiles' : `${option}s`}
                      </button>
                    ))}
                  </div>

                  {/* Search Input */}
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-[#52525B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by name, profession, education, or community..."
                      aria-label="Search profiles"
                      className="w-full pl-10 pr-4 py-2 text-sm bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    />
                  </div>
                </div>

                {/* Secondary Select Filters */}
                <div className="pt-3 border-t border-[#E4E0D8] flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#52525B]">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Refine:</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="filter-age" className="text-xs text-[#52525B]">
                      Age
                    </label>
                    <select
                      id="filter-age"
                      value={ageBracket}
                      onChange={(e) => setAgeBracket(e.target.value as AgeBracket)}
                      className="px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      <option value="All">All Ages</option>
                      <option value="21-27">21 – 27 yrs</option>
                      <option value="28-31">28 – 31 yrs</option>
                      <option value="32+">32+ yrs</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="filter-city" className="text-xs text-[#52525B]">
                      City
                    </label>
                    <select
                      id="filter-city"
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      {availableCities.map((c) => (
                        <option key={c} value={c}>
                          {c === 'All' ? 'All Cities' : c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="filter-diet" className="text-xs text-[#52525B]">
                      Diet
                    </label>
                    <select
                      id="filter-diet"
                      value={dietFilter}
                      onChange={(e) => setDietFilter(e.target.value as 'All' | DietPreference)}
                      className="px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#E4E0D8] rounded-lg text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#881337]"
                    >
                      <option value="All">All Preferences</option>
                      <option value="Vegetarian">Vegetarian</option>
                      <option value="Eggetarian">Eggetarian</option>
                      <option value="Non-Vegetarian">Non-Vegetarian</option>
                      <option value="Jain">Jain</option>
                      <option value="Vegan">Vegan</option>
                    </select>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#881337] hover:underline cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 3-Column Profile Grid */}
              {filteredProfiles.length === 0 ? (
                <div className="bg-white border border-[#E4E0D8] rounded-xl p-12 text-center space-y-4">
                  <h3 className="font-display text-2xl font-semibold text-[#18181B]">
                    No matching profiles found
                  </h3>
                  <p className="text-sm text-[#52525B] max-w-md mx-auto">
                    Try broadening your city, age bracket, or dietary filter to view more curated biodata profiles.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-[#881337] hover:bg-[#9F1239] rounded-lg transition-colors cursor-pointer"
                  >
                    Show All Profiles
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredProfiles.map((profile) => (
                    <ProfileCard
                      key={profile.id}
                      profile={profile}
                      isShortlisted={shortlistedIds.has(profile.id)}
                      hasSentInterest={sentProfileIds.has(profile.id)}
                      isOwnProfile={Boolean(user && profile.ownerId === user.uid)}
                      onViewDetails={(p) => setSelectedProfile(p)}
                      onToggleShortlist={handleToggleShortlist}
                    />
                  ))}
                </div>
              )}
            </section>

            <StoriesSection />
          </>
        )}

        {activeTab === 'stories' && <StoriesSection />}

        {activeTab === 'matches' && (
          <MyMatchesView
            isSignedIn={Boolean(user)}
            shortlists={shortlists}
            receivedInterests={receivedInterests}
            sentInterests={sentInterests}
            allProfiles={allProfiles}
            onPromptSignIn={() => {
              setSignInReason('Sign in with Google to view your shortlists and match requests.');
              setSignInModalOpen(true);
            }}
            onOpenProfileById={handleOpenProfileById}
            onRemoveShortlist={handleRemoveShortlist}
            onSaveShortlistNote={handleSaveShortlistNote}
            onRespondInterest={handleRespondInterest}
            onWithdrawInterest={handleWithdrawInterest}
          />
        )}

        {activeTab === 'profile' && (
          <MyProfileView
            isSignedIn={Boolean(user)}
            userEmail={user?.email || null}
            userName={user?.displayName || null}
            existingProfile={ownProfile}
            existingContact={ownPrivateContact}
            onPromptSignIn={() => {
              setSignInReason('Sign in with Google to access or publish your matrimonial profile.');
              setSignInModalOpen(true);
            }}
            onSignOut={handleSignOut}
            onCompleteRegistration={handleCompleteRegistration}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
            onSavePrivateContact={handleSavePrivateContact}
          />
        )}
      </main>

      <Footer
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Full Biodata Detail Modal */}
      <ProfileDetailModal
        profile={selectedProfile}
        isShortlisted={selectedProfile ? shortlistedIds.has(selectedProfile.id) : false}
        hasSentInterest={selectedProfile ? sentProfileIds.has(selectedProfile.id) : false}
        isOwnProfile={Boolean(user && selectedProfile && selectedProfile.ownerId === user.uid)}
        onClose={() => setSelectedProfile(null)}
        onToggleShortlist={handleToggleShortlist}
        onSendInterest={handleSendInterest}
      />

      {/* Google Sign-In Modal */}
      <SignInModal
        open={signInModalOpen}
        reason={signInReason}
        onClose={() => setSignInModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
      />

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#18181B] text-[#FAF8F5] text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-white/10"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MatrimonyAppContent />
    </ErrorBoundary>
  );
}
