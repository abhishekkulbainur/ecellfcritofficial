import { useSiteData } from '../context/SiteDataContext';
import Section from '../components/Section';
import GalleryGrid from '../components/GalleryGrid';

export default function Gallery() {
  const { galleryItems } = useSiteData();
  return (
    <Section id="gallery" tone="raised" title="Gallery" subtitle="Moments from workshops, guest lectures, events and the team. Select any item to view it larger.">
      <GalleryGrid items={galleryItems} />
    </Section>
  );
}
