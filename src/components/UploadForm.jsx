'use client';

import { useEffect, useRef, useState } from 'react';
import { savePhoto } from '@/lib/client/savedPhotos';

export default function UploadForm({ onScan, onPreviewChange, disabled }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [savedPhotoId, setSavedPhotoId] = useState(null);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoNotice, setPhotoNotice] = useState('');
  const [storageError, setStorageError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const selectFile = (selectedFile, savedPhotoId = null) => {
    if (!selectedFile || (selectedFile.type && !selectedFile.type.startsWith('image/'))) return;

    setFile(selectedFile);
    setSavedPhotoId(savedPhotoId);
    setPhotoNotice('');
    setStorageError('');
    const nextPreview = URL.createObjectURL(selectedFile);
    setPreview(nextPreview);
    onPreviewChange?.(nextPreview);
  };

  const handleFileChange = (event) => {
    selectFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) selectFile(event.dataTransfer.files?.[0]);
  };

  const handleSavePhoto = async () => {
    if (!file || savedPhotoId || savingPhoto) return;

    setSavingPhoto(true);
    setPhotoNotice('');
    setStorageError('');
    try {
      const savedPhoto = await savePhoto(file);
      setSavedPhotoId(savedPhoto.id);
      setPhotoNotice('Saved on this device for next time.');
    } catch (error) {
      setStorageError(error.message || 'Could not save this photo on this device.');
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (file && !disabled) onScan(file, 'receipt');
  };

  return (
    <form className="upload-form" id="upload" onSubmit={handleSubmit}>
      <label
        className={`upload-dropzone${dragging ? ' is-dragging' : ''}${disabled ? ' is-disabled' : ''}`}
        htmlFor="grocery-image"
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
        }}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          id="grocery-image"
          type="file"
          onChange={handleFileChange}
          accept="image/*"
          capture="environment"
          disabled={disabled}
        />
        <span className="upload-symbol" aria-hidden="true">
          {file ? '↗' : '+'}
        </span>
        <span className="upload-copy">
          <strong>{file ? file.name : 'Add a grocery photo'}</strong>
          <small>{file ? 'Ready to scan' : 'Drop an image or choose from your device'}</small>
        </span>
        <span className="upload-browse">Choose photo</span>
      </label>

      {file && (
        <div className="photo-save-controls">
          <button
            className="save-photo-button"
            type="button"
            onClick={handleSavePhoto}
            disabled={disabled || savingPhoto || !!savedPhotoId}
          >
            {savedPhotoId
              ? 'Saved on this device'
              : savingPhoto
                ? 'Saving photo...'
                : 'Save photo for next time'}
          </button>
          <span>Private to this browser. Not uploaded until you scan.</span>
        </div>
      )}

      {photoNotice && <p className="photo-storage-notice" role="status">{photoNotice}</p>}
      {storageError && <p className="scan-error photo-storage-error" role="alert">{storageError}</p>}

      <button className="primary-button" type="submit" disabled={!file || disabled}>
        {disabled ? (
          <>
            <span className="button-spinner" aria-hidden="true" />
            Identifying items
          </>
        ) : (
          <>
            Build My Basket <span aria-hidden="true">↗</span>
          </>
        )}
      </button>
    </form>
  );
}
