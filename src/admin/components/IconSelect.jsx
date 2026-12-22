const ICON_NAMES = [
  'Rocket',
  'Lightbulb',
  'Users',
  'Mic',
  'Handshake',
  'Megaphone',
  'Palette',
  'Code',
  'Camera',
  'Briefcase',
  'Target',
  'Compass',
  'TrendingUp',
  'GraduationCap',
  'BookOpen',
  'Award',
  'Network',
  'Sparkles',
  'CalendarDays',
  'Landmark',
  'Newspaper',
  'Trophy',
  'Layers',
  'Flag',
  'Heart',
  'PenTool',
  'Presentation',
];

export default function IconSelect({ value, onChange, id, allowEmpty = false }) {
  return (
    <select
      id={id}
      className="adm-select"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
    >
      {allowEmpty && <option value="">None</option>}
      {ICON_NAMES.map((name) => (
        <option key={name} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
