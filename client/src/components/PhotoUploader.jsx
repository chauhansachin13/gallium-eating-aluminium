import { useRef, useState } from 'react';

export default function PhotoUploader({ files, onChange }) {
  const inputRef = useRef();
  const [dragOver, setDragOver] = useState(false);

  const addFiles = (incoming) => {
    const merged = [...files];
    for (const f of incoming) {
      if (merged.length >= 5) break;
      if (f.type.startsWith('image/')) merged.push(f);
    }
    onChange(merged);
  };

  const remove = (i) => onChange(files.filter((_, idx) => idx !== i));

  const onDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    addFiles([...e.dataTransfer.files]);
  };

  return (
    <div className="photo-uploader">
      {files.length < 5 && (
        <div
          className={`upload-zone${dragOver ? ' drag-over' : ''}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <div className="upload-zone-icon">📷</div>
          <p><span>Click to upload</span> or drag & drop</p>
          <p style={{ fontSize: '0.78rem', marginTop: '0.25rem', color: 'var(--text-muted)' }}>
            PNG, JPG, WEBP · Max 10MB · Up to 5 photos
          </p>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => addFiles([...e.target.files])}
      />
      {files.length > 0 && (
        <div className="upload-previews">
          {files.map((f, i) => (
            <div key={i} className="upload-preview">
              <img src={URL.createObjectURL(f)} alt={f.name} />
              <button className="upload-preview-remove" onClick={() => remove(i)} type="button">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
