import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { useRef, useState } from 'react';
import { MAX_IMAGES, uploadImageToS3 } from '../api/images';
import { useAppContext } from '../context/AppContext';
import type { UploadedImage } from '../context/AppContext';

export function ImagesPage() {
  const { user, uploadedImages, addUploadedImage } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelection(files: FileList | null) {
    if (!files?.length || !user) return;

    if (uploadedImages.length >= MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const remaining = MAX_IMAGES - uploadedImages.length;
      const fileArray = Array.from(files).slice(0, remaining);

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const result = await uploadImageToS3({ 
          file, 
          email: user.email, 
          index: uploadedImages.length + i
        });

        if (!result.success) {
          setError(result.message);
          break;
        }

        const uploaded: UploadedImage = {
          id: `${Date.now()}-${i}`,
          fileName: result.fileName,
          previewUrl: result.url || URL.createObjectURL(file),
          uploadedAt: new Date().toISOString(),
        };
        addUploadedImage(uploaded);
      }

      setMessage('Upload complete.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function captureFromGallery() {
    try {
      const photo = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
      });

      if (!photo.webPath) return;

      const blob = await fetch(photo.webPath).then((r) => r.blob());
      const file = new File([blob], `gallery-${Date.now()}.jpeg`, { type: 'image/jpeg' });
      const dt = new DataTransfer();
      dt.items.add(file);
      await handleFileSelection(dt.files);
    } catch (err) {
      if (err instanceof Error && !err.message.includes('User cancelled')) {
        setError(err.message);
      }
    }
  }

  async function captureFromCamera() {
    if (!Capacitor.isNativePlatform()) {
      cameraInputRef.current?.click();
      return;
    }

    try {
      const photo = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });

      if (!photo.webPath) return;

      const blob = await fetch(photo.webPath).then((r) => r.blob());
      const file = new File([blob], `capture-${Date.now()}.jpeg`, { type: 'image/jpeg' });
      const dt = new DataTransfer();
      dt.items.add(file);
      await handleFileSelection(dt.files);
    } catch (err) {
      if (err instanceof Error && !err.message.includes('User cancelled')) {
        setError(err.message);
      }
    }
  }

  return (
    <section className="card">
      <header className="card-header">
        <h1>My Images</h1>
        <p>
          {user?.name} · {user?.email} · {user?.place}
        </p>
        <p className="hint">{uploadedImages.length} / {MAX_IMAGES} uploaded this session</p>
      </header>

      <div className="button-row" style={{ marginTop: '1.5rem' }}>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => Capacitor.isNativePlatform() ? captureFromGallery() : fileInputRef.current?.click()}
          disabled={loading || uploadedImages.length >= MAX_IMAGES}
        >
          📁 Choose from Gallery
        </button>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={captureFromCamera}
          disabled={loading || uploadedImages.length >= MAX_IMAGES}
        >
          📷 Capture Photo
        </button>
        {/* gallery picker */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => handleFileSelection(e.target.files)}
        />
        {/* camera capture — opens camera directly on web too */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => handleFileSelection(e.target.files)}
        />
      </div>

      {error ? <p className="alert alert-error" style={{ marginTop: '1rem' }}>{error}</p> : null}
      {message ? <p className="alert alert-success" style={{ marginTop: '1rem' }}>{message}</p> : null}

      {uploadedImages.length > 0 ? (
        <div className="gallery-section">
          <h2>Uploaded Images</h2>
          <div className="gallery-grid">
            {uploadedImages.map((img) => (
              <figure key={img.id} className="gallery-item">
                <img src={img.previewUrl} alt={img.fileName} />
                <figcaption>{img.fileName}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
