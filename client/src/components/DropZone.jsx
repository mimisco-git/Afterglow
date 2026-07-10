import { useRef, useState } from "react";

export default function DropZone({ onFiles, disabled }) {
  const fileRef = useRef();
  const [over, setOver] = useState(false);

  const handle = (files) => {
    const imgs = [...files].filter((f) => f.type.startsWith("image/"));
    if (imgs.length) onFiles(imgs);
  };

  return (
    <div
      className={`drop ${over ? "over" : ""} ${disabled ? "disabled" : ""}`}
      onClick={() => !disabled && fileRef.current.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); !disabled && handle(e.dataTransfer.files); }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && !disabled && fileRef.current.click()}
      aria-label="Add your photos"
    >
      <span className="big">✦</span>
      <p><strong>Add your photos</strong></p>
      <p className="caption">Tap to choose, or drop them here</p>
      <input
        ref={fileRef} type="file" accept="image/*" multiple hidden
        onChange={(e) => { handle(e.target.files); e.target.value = ""; }}
      />
    </div>
  );
}
