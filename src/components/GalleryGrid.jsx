import { useMemo, useState } from 'react';
import { Film, Image as ImageIcon, Play } from 'lucide-react';
import Media from './Media';
import Lightbox from './Lightbox';
import HorizontalSlider from './HorizontalSlider';
import SampleTag from './SampleTag';

// Filter chips + auto-sliding strip on mobile, masonry grid on tablet/desktop.
export default function GalleryGrid({ items }) {
  const categories = useMemo(() => ['All', ...new Set(items.map((i) => i.category))], [items]);
  const [filter, setFilter] = useState('All');
  const [openIndex, setOpenIndex] = useState(null);
  const visible = filter === 'All' ? items : items.filter((i) => i.category === filter);

  return (
    <>
      <div className="filter-bar" role="group" aria-label="Filter gallery">
        {categories.map((c) => (
          <button key={c} type="button" className={`filter-btn${filter === c ? ' is-active' : ''}`} aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>

      <HorizontalSlider
        key={filter}
        variant="gallery"
        desktopGrid="gallery-masonry"
        label="Gallery items"
        showDots={false}
        autoInterval={3300}
      >
        {visible.map((item, idx) => {
          const video = item.type === 'video';
          return (
            <button
              key={item.id}
              type="button"
              className="gallery__btn"
              onClick={() => setOpenIndex(idx)}
              aria-label={`Open ${video ? 'video' : 'photo'}: ${item.caption}`}
            >
              <Media src={item.src} alt={item.caption} label={video ? 'Video' : 'Photo'} ratio={item.ratio} icon={video ? Film : ImageIcon} />
              {video && <span className="gallery__play" aria-hidden="true"><Play size={16} fill="currentColor" /></span>}
              <span className="gallery__caption">
                <strong>{item.caption}</strong>
                <span>{item.event}</span>
              </span>
              <SampleTag show={item.placeholder} floating />
            </button>
          );
        })}
      </HorizontalSlider>

      {openIndex !== null && (
        <Lightbox items={visible} index={openIndex} onClose={() => setOpenIndex(null)} onNavigate={setOpenIndex} />
      )}
    </>
  );
}
