const items = [
  '₹0 → First Venture',
  'Pitch Decks & Demo Days',
  'Seed & Grant Mentorship',
  'Founder Fireside Chats',
  'Campus Startups',
  'Unit Economics & Growth',
  'Angel & Mentor Connects',
  'Built for Indian Founders',
];

// Subtle continuously-scrolling Indian Rupee themed ticker bar below Hero.
export default function RupeeTicker() {
  const track = [...items, ...items];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {track.map((label, idx) => (
          <span className="ticker__item" key={idx}>
            <span className="ticker__glyph">₹</span>
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
