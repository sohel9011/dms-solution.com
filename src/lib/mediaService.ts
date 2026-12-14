import { collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { MediaAsset } from '../types/portfolio';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const ALLOWED_MEDIA_FOLDERS = new Set([
  'profile',
  'cover',
  'logo',
  'projects',
  'services',
  'gallery',
  'certificates',
]);

function normalizeMediaFolder(folder: string): string {
  const lower = (folder || '').trim().toLowerCase();
  if (ALLOWED_MEDIA_FOLDERS.has(lower)) return lower;
  const folderMap: Record<string, string> = {
    library: 'gallery',
    general: 'gallery',
    branding: 'logo',
    seo: 'cover',
    testimonials: 'profile',
  };
  return folderMap[lower] || 'gallery';
}

export async function uploadMediaFile(file: File, folder = 'gallery'): Promise<MediaAsset> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Administrator authentication is required to upload files.');
  }

  const normalizedFolder = normalizeMediaFolder(folder);
  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', normalizedFolder);

  const response = await fetch('/api/media/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => null);
    throw new Error(
      errBody?.error || `Failed to upload image file (HTTP ${response.status}).`
    );
  }

  const uploaded = (await response.json()) as {
    filename: string;
    originalName: string;
    url: string;
    mimeType: string;
    size: number;
    folder: string;
    uploadedBy: string;
  };

  const mediaId = doc(collection(db, 'media')).id;
  const mediaPath = `media/${mediaId}`;

  try {
    const url = (uploaded.url || '').slice(0, 1000);
    const record = {
      filename: (uploaded.filename || file.name || 'image').slice(0, 255),
      originalName: (uploaded.originalName || file.name || 'image').slice(0, 255),
      url,
      storagePath: url.slice(0, 400),
      mimeType: (uploaded.mimeType || file.type || 'image/jpeg').slice(0, 100),
      size: Number(uploaded.size ?? file.size ?? 0),
      folder: normalizeMediaFolder(uploaded.folder || normalizedFolder),
      uploadedBy: user.uid,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'media', mediaId), record);

    return {
      id: mediaId,
      ...record,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, mediaPath);
  }
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Administrator authentication is required to delete files.');
  }

  const idToken = await user.getIdToken();
  const res = await fetch(`/api/media/${encodeURIComponent(asset.filename)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: 'Delete failed' }));
    throw new Error(errBody.error || 'Failed to delete media file from server.');
  }

  const path = `media/${asset.id}`;
  try {
    await deleteDoc(doc(db, 'media', asset.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
