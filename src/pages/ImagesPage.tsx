import { Link } from 'react-router-dom';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { useEffect, useRef, useState } from 'react';
import { fetchTicketImages, MAX_IMAGES, uploadImageToDrive } from '../api/images';
import { useAppContext } from '../context/AppContext';
import type { UploadedImage } from '../types';

const IMAGE_SIDES = [
  'Image1',
  'Image2',
  'Image3',
  'Image4',
  'Image5',
  'Image6',
  'Image7',
  'Image8',
  'Image9',
  'Image10',
];

export function ImagesPage() {
  const { session, tokenResult, uploadedImages, addUploadedImage } = useAppContext();
  const [remoteImages, setRemoteImages] = useState<{ side: string; url: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!session || !tokenResult?.ticketId) {
      return;
    }

    fetchTicketImages({ ticketId: tokenResult.ticketId, session }).then(setRemoteImages);
  }, [session, tokenResult?.ticketId]);

  const remainingSlots = MAX_IMAGES - uploadedImages.length;

  async function handleFileSelection(files: FileList | null) {
    if (!files?.length || !session || !tokenResult?.ticketId) {
      setError('Generate a token before uploading images.');
      return;
    }

    if (uploadedImages.length >= MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const fileArray = Array.from(files).slice(0, remainingSlots);

      for (let index = 0; index < fileArray.length; index += 1) {
        const file = fileArray[index];
        const side = IMAGE_SIDES[uploadedImages.length + index] ?? `Image${uploadedImages.length + index + 1}`;

        const result = await uploadImageToDrive({
          file,
          ticketId: tokenResult.ticketId,
          session,
          side,
        });

        if (!result.success) {
          setError(result.message);
          break;
        }

        const previewUrl = URL.createObjectURL(file);
        const uploaded: UploadedImage = {
          id: `${Date.now()}-${index}`,
          side,
          fileName: result.fileName,
          previewUrl,
          uploadedAt: new Date().toISOString(),
        };
        addUploadedImage(uploaded);
      }

      setMessage('Upload complete.');
      const refreshed = await fetchTicketImages({
        ticketId: tokenResult.ticketId,
        session,
      });
      setRemoteImages(refreshed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  async function captureFromCamera() {
    if (!Capacitor.isNativePlatform()) {
      fileInputRef.current?.click();
      return;
    }

    try {
      const photo = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Prompt,
      });

      if (!photo.webPath) {
        return;
      }

      const response = await fetch(photo.webPath);
      const blob = await response.blob();
      const file = new File([blob], `capture-${Date.now()}.jpeg`, { type: 'image/jpeg' });
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      await handleFileSelection(dataTransfer.files);
    } catch (err) {
      if (err instanceof Error && !err.message.includes('User cancelled')) {
        setError(err.message);
      }
    }
  }

  if (!tokenResult?.ticketId) {
    return (
      <section className="card">
        <header className="card-header">
          <h1>Images</h1>
          <p>Complete the customer token flow before uploading images.</p>
        </header>
        <Link className="btn btn-primary" to="/customer">
          Go to Customer Flow
        </Link>
      </section>
    );
  }

  return (
    <section className="card">
      <header className="card-header">
        <h1>Image Upload</h1>
        <p>
          Ticket ID: <strong>{tokenResult.ticketId}</strong> · Token:{' '}
          <strong>{tokenResult.token}</strong>
        </p>
        <p className="hint">
          {uploadedImages.length} / {MAX_IMAGES} images uploaded
        </p>
      </header>

      <div className="button-row">
        <button
          className="btn btn-primary"
          type="button"
          onClick={captureFromCamera}
          disabled={loading || uploadedImages.length >= MAX_IMAGES}
        >
          {Capacitor.isNativePlatform() ? 'Camera / Gallery' : 'Choose Images'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => handleFileSelection(event.target.files)}
        />
      </div>

      {error ? <p className="alert alert-error">{error}</p> : null}
      {message ? <p className="alert alert-success">{message}</p> : null}

      <div className="gallery-section">
        <h2>Uploaded This Session</h2>
        {uploadedImages.length === 0 ? (
          <p className="hint">No images uploaded yet.</p>
        ) : (
          <div className="gallery-grid">
            {uploadedImages.map((image) => (
              <figure key={image.id} className="gallery-item">
                <img src={image.previewUrl} alt={image.side} />
                <figcaption>{image.side}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {remoteImages.length > 0 ? (
        <div className="gallery-section">
          <h2>Ticket Images</h2>
          <div className="gallery-grid">
            {remoteImages.map((image) => (
              <figure key={`${image.side}-${image.url}`} className="gallery-item">
                <img src={image.url} alt={image.side} />
                <figcaption>{image.side}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
