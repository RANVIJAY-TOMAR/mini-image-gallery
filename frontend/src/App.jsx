import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import ImageCard from './components/ImageCard';

const MAX_FILE_SIZE_MB = 3;
const MIN_LOADER_TIME = 1800;

const formatError = (message) => ({
  type: 'error',
  message,
});

const formatSuccess = (message) => ({
  type: 'success',
  message,
});

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [images, setImages] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notification, setNotification] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [appReady, setAppReady] = useState(false);

  const resetNotification = () => {
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchImages = useCallback(async () => {
    try {
      const { data } = await axios.get('/images');
      setImages(data);
    } catch (error) {
      setNotification(formatError('Failed to load images.'));
      resetNotification();
    }
  }, []);

  useEffect(() => {
    let timer;
    const initialize = async () => {
      try {
        await fetchImages();
      } finally {
        timer = setTimeout(() => setAppReady(true), MIN_LOADER_TIME);
      }
    };
    initialize();
    return () => clearTimeout(timer);
  }, [fetchImages]);

  const onFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setNotification(formatError('Only JPEG and PNG files are allowed.'));
      resetNotification();
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setNotification(formatError(`File must be smaller than ${MAX_FILE_SIZE_MB}MB.`));
      resetNotification();
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setNotification(formatError('Please choose an image to upload.'));
      resetNotification();
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      await axios.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        },
      });

      setNotification(formatSuccess('Image uploaded successfully.'));
      setSelectedFile(null);
      setUploadProgress(0);
      await fetchImages();
    } catch (error) {
      const message = error.response?.data?.error ?? 'Upload failed. Please try again.';
      setNotification(formatError(message));
    } finally {
      setIsUploading(false);
      resetNotification();
    }
  };

  const handleDelete = async (imageId) => {
    try {
      await axios.delete(`/images/${imageId}`);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      setNotification(formatSuccess('Image deleted.'));
    } catch (error) {
      const message = error.response?.data?.error ?? 'Failed to delete image.';
      setNotification(formatError(message));
    } finally {
      resetNotification();
    }
  };

  const heroStats = [
    { label: 'Images stored', value: images.length },
    { label: 'Max file size', value: `${MAX_FILE_SIZE_MB} MB` },
    { label: 'Formats', value: 'JPEG · PNG' },
  ];

  const workflowSteps = [
    { id: 1, title: 'Pick a single gem', detail: 'Drag in your JPEG/PNG masterpiece (≤ 3MB).' },
    { id: 2, title: 'Watch live sync', detail: 'Progress pulses while the backend stores buffers.' },
    {
      id: 3,
      title: 'Curate instantly',
      detail: 'Grid animates new entries while keeping everything in memory.',
    },
  ];

  const heroBadges = ['Memory-only', 'Realtime', 'Zero setup'];

  const loaderPhrases = [
    'Booting memory core',
    'Priming gallery',
    'Painting aurora',
    'Acknowledging your presence',
  ];

  return (
    <div className="page">
      {!appReady && (
        <div className="loading-screen">
          <div className="loading-core glass-card">
            <div className="loading-orbit">
              <div className="loader-ring" />
              <div className="loader-ring ring-delay" />
              <div className="loading-logo">MG</div>
            </div>
            <p>Calibrating Mini Gallery…</p>
            <div className="loading-bar">
              <span />
            </div>
            <div className="loading-status">
              <span className="pulse-dot" />
              <small>Awaiting acknowledgement</small>
            </div>
            <div className="loading-hints">
              {loaderPhrases.map((phrase) => (
                <small key={phrase}>{phrase}</small>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <div className="glimmer glimmer-one" />
      <div className="glimmer glimmer-two" />

      <main className="app-shell">
        <header className="hero glass-card">
          <div>
            <p className="eyebrow">Memory-powered uploads</p>
            <h1>Mini Image Gallery</h1>
            <p className="subtitle">
              Drop a single image, watch it sync instantly, and manage your gallery without touching
              disk storage.
            </p>
            <div className="hero-badges">
              {heroBadges.map((badge) => (
                <span key={badge} className="badge neon">
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="hero__stats">
            {heroStats.map((stat) => (
              <article key={stat.label} className="stat-card">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </article>
            ))}
          </div>
        </header>

        <section className="panel upload-card glass-card">
          <div className="panel__header">
            <div>
              <p className="eyebrow">Upload center</p>
              <h2>Drop in a single masterpiece</h2>
            </div>
            <small>JPEG or PNG only · {MAX_FILE_SIZE_MB}MB max · one file per request</small>
          </div>

          <form onSubmit={handleUpload} className="upload-form advanced" noValidate>
            <input
              id="file-input"
              type="file"
              className="sr-only"
              accept="image/jpeg,image/png"
              onChange={onFileChange}
            />

            <label
              htmlFor="file-input"
              className={`dropzone ${selectedFile ? 'has-file' : ''}`}
              role="button"
              tabIndex={0}
            >
              <div className="icon-circle">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5v14m0-14 5 5m-5-5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="dropzone__copy">
                <p>Drag & drop or click to browse</p>
                <span>Instant preview, zero persistence</span>
              </div>
              <div className="badge subtle">Single image</div>
            </label>

            <div className="upload-actions">
              <button className="btn primary" type="submit" disabled={isUploading}>
                {isUploading ? 'Uploading…' : 'Upload now'}
              </button>
              <button
                className="btn ghost"
                type="button"
                onClick={() => setSelectedFile(null)}
                disabled={!selectedFile || isUploading}
              >
                Clear selection
              </button>
            </div>
          </form>

          {selectedFile && (
            <div className="file-chip">
              <div>
                <p>{selectedFile.name}</p>
                <span>{(selectedFile.size / 1024).toFixed(1)} KB</span>
              </div>
              <div className="pill">Ready</div>
            </div>
          )}

          {isUploading && (
            <div className="progress modern">
              <div className="progress-track">
                <div className="progress-bar" style={{ width: `${uploadProgress}%` }} />
              </div>
              <span>{uploadProgress}%</span>
            </div>
          )}
        </section>

        <section className="panel workflow glass-card">
          <p className="eyebrow">How it flows</p>
          <div className="workflow__steps">
            {workflowSteps.map((step) => (
              <article key={step.id} className="workflow-card">
                <div className="workflow-number">{String(step.id).padStart(2, '0')}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel gallery-section glass-card">
          <div className="section-header">
            <div>
              <p className="eyebrow">Live gallery</p>
              <h2>Recently uploaded</h2>
            </div>
            <span className="badge">{images.length} items</span>
          </div>

          {images.length === 0 ? (
            <p className="empty-state">
              No images yet. Upload one to watch it animate into the grid.
            </p>
          ) : (
            <div className="image-grid">
              {images.map((image, index) => (
                <ImageCard key={image.id} image={image} index={index} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </section>
      </main>

      {notification && (
        <div className={`toast ${notification.type}`}>
          <p>{notification.message}</p>
        </div>
      )}
    </div>
  );
}

export default App;

