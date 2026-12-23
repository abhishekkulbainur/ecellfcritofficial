import { useSiteData } from '../context/SiteDataContext';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import InitiativeCard from '../components/InitiativeCard';

export default function Initiatives() {
  const { initiatives } = useSiteData();
  return (
    <Section
      id="initiatives"
      tone="emerald"
      title="Initiatives"
      subtitle="Ongoing programmes to help you learn, build and connect."
    >
      <HorizontalSlider variant="card" desktopGrid="grid--two" label="All initiatives">
        {initiatives.map((i) => <InitiativeCard key={i.id} initiative={i} />)}
      </HorizontalSlider>
    </Section>
  );
}
