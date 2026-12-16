'use client';

import { useEffect, useRef, useState } from 'react';
import { listSavedPhotos, removeSavedPhoto } from '@/lib/client/savedPhotos';

export default function SavedPhotosDialog({ open, onClose, onScanAgain }) {
  const dialogRef = useRef(null);
  const previewUrlsRef = useRef([]);
  const [photos, setPhotos] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    let active = true;

    listSavedPhotos()
      .then((records) => {
        if (!active) return;
        previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        const savedRecords = records.map((record) => ({
          ...record,
          previewUrl: URL.createObjectURL(record.blob),
        }));
        previewUrlsRef.current = savedRecords.map((record) => record.previewUrl);
        setPhotos(savedRecords);
        setLoadError('');
      })
      .catch((error) => {
        if (active) {
          setPhotos([]);
          setLoadError(error.message || 'Could not load saved photos.');
        }
      });

    return () => {
      active = false;
    };
  }, [open]);

  const handleScanAgain = (photo) => {
    const file = new File([photo.blob], photo.name, {
      type: photo.type || 'image/jpeg',
      lastModified: photo.savedAt,
    });
    onScanAgain(file, photo.id);
  };

  const handleRemove = async (photo) => {
    setRemovingId(photo.id);
    setLoadError('');
    try {
      await removeSavedPhoto(photo.id);
      URL.revokeObjectURL(photo.previewUrl);
      setPhotos((currentPhotos) =>
        currentPhotos.filter((currentPhoto) => currentPhoto.id !== photo.id),
      );
    } catch (error) {
      setLoadError(error.message || 'Could not remove this saved photo.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="saved-photos-dialog"
      aria-labelledby="saved-photos-title"
      onClose={() => {
        if (open) onClose();
      }}
    >
      <div className="saved-dialog-header">
        <div>
          <p className="eyebrow">Your photo shelf</p>
          <h2 id="saved-photos-title">Saved photos</h2>
          <p>Choose a photo to build that basket again.</p>
        </div>
        <button
          className="saved-dialog-close"
          type="button"
          onClick={onClose}
          aria-label="Close saved photos"
        >
          ×
        </button>
      </div>

      {loadError && <p className="scan-error" role="alert">{loadError}</p>}
      {photos === null ? (
        <p className="saved-photos-empty" role="status">Loading your saved photos...</p>
      ) : photos.length === 0 ? (
        <div className="saved-photos-empty">
          <h3>No saved photos yet.</h3>
          <p>Choose a grocery image and save it for next time.</p>
          <button className="secondary-button" type="button" onClick={onClose}>
            Choose a photo
          </button>
        </div>
      ) : (
        <div className="saved-gallery">
          {photos.map((photo) => (
            <article className="saved-gallery-card" key={photo.id}>
              <button
                className="saved-gallery-scan"
                type="button"
                onClick={() => handleScanAgain(photo)}
                aria-label={`Scan ${photo.name} again`}
              >
                <span
                  className="saved-gallery-preview"
                  style={{ backgroundImage: `url("${photo.previewUrl}")` }}
                  aria-hidden="true"
                />
                <strong>{photo.name}</strong>
                <span>Scan again <span aria-hidden="true">↗</span></span>
              </button>
              <button
                className="saved-gallery-remove"
                type="button"
                onClick={() => handleRemove(photo)}
                disabled={removingId === photo.id}
                aria-label={`Remove ${photo.name} from saved photos`}
              >
                {removingId === photo.id ? 'Removing...' : 'Remove'}
              </button>
            </article>
          ))}
        </div>
      )}

      <p className="saved-gallery-note">Saved only in this browser on this device.</p>
    </dialog>
  );
}
