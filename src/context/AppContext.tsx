import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  place: string;
}

export interface UploadedImage {
  id: string;
  fileName: string;
  previewUrl: string;
  uploadedAt: string;
}

const USER_KEY = 'icare_user';
const IMAGES_KEY = 'icare_uploaded_images';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  uploadedImages: UploadedImage[];
  addUploadedImage: (image: UploadedImage) => void;
  clearUser: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(() =>
    readStorage<UserProfile | null>(USER_KEY, null),
  );
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>(() =>
    readStorage(IMAGES_KEY, []),
  );

  const setUser = useCallback((value: UserProfile | null) => {
    setUserState(value);
    if (value) {
      localStorage.setItem(USER_KEY, JSON.stringify(value));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const addUploadedImage = useCallback((image: UploadedImage) => {
    setUploadedImages((prev) => {
      const next = [...prev, image];
      localStorage.setItem(IMAGES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearUser = useCallback(() => {
    setUserState(null);
    setUploadedImages([]);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(IMAGES_KEY);
  }, []);

  const value = useMemo(
    () => ({ user, setUser, uploadedImages, addUploadedImage, clearUser }),
    [user, setUser, uploadedImages, addUploadedImage, clearUser],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
