import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  CustomerFormData,
  EmployeeSession,
  TokenResult,
  UploadedImage,
} from '../types';

const SESSION_KEY = 'icare_employee_session';
const FORM_KEY = 'icare_customer_form';
const TOKEN_KEY = 'icare_token_result';
const IMAGES_KEY = 'icare_uploaded_images';

const emptyForm: CustomerFormData = {
  phone: '',
  location_code: '',
  token_type: '1',
  customer_id: '',
  first_name: '',
  last_name: '',
  email: '',
  warranty_status: '',
  reservation_id: '',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  session: EmployeeSession | null;
  setSession: (session: EmployeeSession | null) => void;
  formData: CustomerFormData;
  setFormData: (data: CustomerFormData) => void;
  updateFormField: (field: keyof CustomerFormData, value: string) => void;
  expectedOtp: string;
  setExpectedOtp: (otp: string) => void;
  tokenResult: TokenResult | null;
  setTokenResult: (result: TokenResult | null) => void;
  uploadedImages: UploadedImage[];
  addUploadedImage: (image: UploadedImage) => void;
  clearSession: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<EmployeeSession | null>(() =>
    readStorage<EmployeeSession | null>(SESSION_KEY, null),
  );
  const [formData, setFormDataState] = useState<CustomerFormData>(() =>
    readStorage(FORM_KEY, emptyForm),
  );
  const [expectedOtp, setExpectedOtp] = useState('');
  const [tokenResult, setTokenResultState] = useState<TokenResult | null>(() =>
    readStorage<TokenResult | null>(TOKEN_KEY, null),
  );
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>(() =>
    readStorage(IMAGES_KEY, []),
  );

  const setSession = useCallback((value: EmployeeSession | null) => {
    setSessionState(value);
    if (value) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(value));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const setFormData = useCallback((data: CustomerFormData) => {
    setFormDataState(data);
    localStorage.setItem(FORM_KEY, JSON.stringify(data));
  }, []);

  const updateFormField = useCallback((field: keyof CustomerFormData, value: string) => {
    setFormDataState((prev) => {
      const next = { ...prev, [field]: value };
      localStorage.setItem(FORM_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const setTokenResult = useCallback((result: TokenResult | null) => {
    setTokenResultState(result);
    if (result) {
      localStorage.setItem(TOKEN_KEY, JSON.stringify(result));
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }, []);

  const addUploadedImage = useCallback((image: UploadedImage) => {
    setUploadedImages((prev) => {
      const next = [...prev, image];
      localStorage.setItem(IMAGES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearSession = useCallback(() => {
    setSession(null);
    setExpectedOtp('');
    setTokenResult(null);
    setUploadedImages([]);
    localStorage.removeItem(FORM_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(IMAGES_KEY);
    setFormDataState(emptyForm);
  }, [setSession, setTokenResult]);

  const value = useMemo(
    () => ({
      session,
      setSession,
      formData,
      setFormData,
      updateFormField,
      expectedOtp,
      setExpectedOtp,
      tokenResult,
      setTokenResult,
      uploadedImages,
      addUploadedImage,
      clearSession,
    }),
    [
      session,
      setSession,
      formData,
      setFormData,
      updateFormField,
      expectedOtp,
      tokenResult,
      setTokenResult,
      uploadedImages,
      addUploadedImage,
      clearSession,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
