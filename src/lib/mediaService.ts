import { collection, deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { MediaAsset } from '../types/portfolio';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

export async function uploadMediaFile(file: File, folder = 'general'): Promise<MediaAsset> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Administrator authentication is required to upload files.');
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await fetch('/api/media/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(errBody.error || 'Failed to upload image file.');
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
    const record = {
      filename: uploaded.filename,
      originalName: uploaded.originalName,
      url: uploaded.url,
      mimeType: uploaded.mimeType,
      size: uploaded.size,
      folder: uploaded.folder,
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
