/** The cinematic backdrop: drifting aurora blobs + film grain. */
export default function AuroraBackground() {
  return (
    <>
      <div id="bg" aria-hidden="true">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
