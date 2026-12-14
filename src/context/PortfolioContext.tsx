import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  AdminWorkspaceBundle,
  checkIsAdminUser,
  fetchAdminWorkspace,
  fetchPublishedPortfolio,
  PublicPortfolioBundle,
} from '../lib/firestoreService';
import { createEmptySiteConfig } from '../types/portfolio';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  text: string;
}

interface PortfolioContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  loadingPublic: boolean;
  publicData: PublicPortfolioBundle;
  loadingAdmin: boolean;
  adminData: AdminWorkspaceBundle | null;
  previewMode: boolean;
  setPreviewMode: (val: boolean) => void;
  refreshPublic: () => Promise<void>;
  refreshAdmin: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toasts: ToastMessage[];
  pushToast: (type: ToastType, text: string) => void;
  dismissToast: (id: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const EMPTY_PUBLIC: PublicPortfolioBundle = {
  config: createEmptySiteConfig(),
  skills: [],
  services: [],
  projects: [],
  testimonials: [],
};

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [loadingPublic, setLoadingPublic] = useState(true);
  const [publicData, setPublicData] = useState<PublicPortfolioBundle>(EMPTY_PUBLIC);

  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [adminData, setAdminData] = useState<AdminWorkspaceBundle | null>(null);

  const [previewMode, setPreviewMode] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastType, text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshPublic = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const data = await fetchPublishedPortfolio();
      setPublicData(data);
    } catch (err) {
      console.error('Failed to load published portfolio:', err);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const refreshAdmin = useCallback(async () => {
    if (!auth.currentUser || !isAdmin) return;
    setLoadingAdmin(true);
    try {
      const data = await fetchAdminWorkspace();
      setAdminData(data);
    } catch (err) {
      console.error('Failed to load admin workspace:', err);
      pushToast('error', 'Failed to load admin workspace data.');
    } finally {
      setLoadingAdmin(false);
    }
  }, [isAdmin, pushToast]);

  useEffect(() => {
    void refreshPublic();
  }, [refreshPublic]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        const verifiedAdmin = await checkIsAdminUser(nextUser.uid, nextUser.email);
        setIsAdmin(verifiedAdmin);
      } else {
        setIsAdmin(false);
        setAdminData(null);
        setPreviewMode(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (authReady && user && isAdmin) {
      void refreshAdmin();
    }
  }, [authReady, user, isAdmin, refreshAdmin]);

  const loginWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setAdminData(null);
    setPreviewMode(false);
  }, []);

  // Apply dynamic SEO & theme CSS variables whenever active config changes
  const activeConfig =
    previewMode && isAdmin && adminData ? adminData.draftConfig : publicData.config;

  useEffect(() => {
    const { customization, seo } = activeConfig;
    const root = document.documentElement;
    root.style.setProperty('--dms-primary', customization.primaryColor || '#2563eb');
    root.style.setProperty('--dms-accent', customization.accentColor || '#06b6d4');

    if (customization.fontSelection === 'bricolage-dm') {
      root.style.setProperty('--dms-font-display', "'Bricolage Grotesque', system-ui, sans-serif");
      root.style.setProperty('--dms-font-body', "'DM Sans', system-ui, sans-serif");
    } else if (customization.fontSelection === 'playfair-jakarta') {
      root.style.setProperty('--dms-font-display', "'Playfair Display', Georgia, serif");
      root.style.setProperty('--dms-font-body', "'Plus Jakarta Sans', system-ui, sans-serif");
    } else {
      root.style.setProperty('--dms-font-display', "'Outfit', system-ui, sans-serif");
      root.style.setProperty('--dms-font-body', "'Plus Jakarta Sans', system-ui, sans-serif");
    }

    const title = seo.metaTitle || customization.siteTitle || 'DMS Solution — Turning Ideas Into Digital Solutions';
    document.title = title;

    const desc = seo.metaDescription || customization.siteDescription || 'Turning Ideas Into Digital Solutions.';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);

    if (customization.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = customization.faviconUrl;
    }
  }, [activeConfig]);

  return (
    <PortfolioContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        loadingPublic,
        publicData,
        loadingAdmin,
        adminData,
        previewMode,
        setPreviewMode,
        refreshPublic,
        refreshAdmin,
        loginWithGoogle,
        logout,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
