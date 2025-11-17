const ImageCard = ({ image, onDelete, index }) => {
  const dataUrl = `data:${image.mimetype};base64,${image.data}`;

  return (
    <article className="image-card" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="image-card__media">
        <img src={dataUrl} alt={image.filename} loading="lazy" />
        <div className="image-card__overlay">
          <button type="button" className="btn danger" onClick={() => onDelete(image.id)}>
            Delete
          </button>
        </div>
      </div>

      <div className="image-card__meta">
        <div>
          <p className="title" title={image.filename}>
            {image.filename}
          </p>
          <small>{image.mimetype}</small>
        </div>
        <span className="pill pill-live">Live</span>
      </div>
    </article>
  );
};

export default ImageCard;

