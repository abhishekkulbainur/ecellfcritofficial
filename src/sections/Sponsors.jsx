import { useSiteData } from '../context/SiteDataContext';
import { getIcon } from '../components/icons';
import Section from '../components/Section';
import HorizontalSlider from '../components/HorizontalSlider';
import SponsorCard from '../components/SponsorCard';
import CTASection from '../components/CTASection';

export default function Sponsors() {
  const { sponsorTiers, partnerGroups } = useSiteData();
  return (
    <Section
      id="sponsors"
      tone="emerald"
      title="Sponsors & partners"
      subtitle="Organisations that support our events and programmes."
    >
      {sponsorTiers.map((tier) => (
        <div className="tier" key={tier.tier}>
          <h3 className="tier__name">{tier.tier}</h3>
          <HorizontalSlider
            variant="sponsor"
            desktopGrid={`sponsor-grid sponsor-grid--${tier.size}`}
            staticDesktop={tier.size === 'lg' || tier.size === 'md'}
            label={tier.tier}
            showDots={tier.items.length > 2}
          >
            {tier.items.map((item) => <SponsorCard key={item.name} item={item} size={tier.size} />)}
          </HorizontalSlider>
        </div>
      ))}

      <h3 className="subhead">Partners</h3>
      <div className="grid grid--partners">
        {partnerGroups.map((group) => {
          const Icon = getIcon(group.icon);
          return (
            <section className="partner-group" key={group.type} aria-label={group.type}>
              <h4 className="partner-group__title"><Icon size={17} aria-hidden="true" /> {group.type}</h4>
              <HorizontalSlider
                variant="sponsor"
                desktopGrid="sponsor-grid sponsor-grid--sm"
                staticDesktop
                label={group.type}
                showDots={false}
              >
                {group.items.map((item) => <SponsorCard key={item.name} item={item} size="sm" />)}
              </HorizontalSlider>
            </section>
          );
        })}
      </div>

      <div className="section__after">
        <CTASection
          title="Partner with us"
          text="Sponsor an event, host a talk or mentor student teams."
          primary={{ label: 'Get in touch', href: '#contact' }}
        />
      </div>
    </Section>
  );
}
