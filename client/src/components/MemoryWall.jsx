/** The signature element: a live-filling wall of everyone's memories. */
export default function MemoryWall({ media, columns = 5, emptyText, onHeart }) {
  return (
    <div className="wall-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {media.length === 0 && emptyText && (
        <div className="empty-wall" style={{ gridColumn: "1 / -1" }}>{emptyText}</div>
      )}
      {[...media].reverse().map((m) => (
        <div className="tile pop" key={m.id}>
          <img src={m.url || m.src} alt={`Shared by ${m.who}`} loading="lazy" />
          {m.who && <span className="who">{m.who}</span>}
          {onHeart ? (
            <button className="heart" onClick={() => onHeart(m)} aria-label="Love this moment">
              ♥ {m.hearts > 0 ? m.hearts : ""}
            </button>
          ) : m.hearts > 0 ? (
            <span className="heart still">♥ {m.hearts}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
