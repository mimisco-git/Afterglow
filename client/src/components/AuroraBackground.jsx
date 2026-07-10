import AuroraShader from "./AuroraShader.jsx";

/** The cinematic stage: living shader gradient + film grain. */
export default function AuroraBackground({ colors }) {
  return (
    <>
      <AuroraShader colors={colors} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
