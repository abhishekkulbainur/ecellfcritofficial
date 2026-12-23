import { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, RotateCcw, Save, Settings as SettingsIcon, Trash2 } from 'lucide-react';
import { settingsApi } from '../../api/adminApi';
import { MEDIA_FOLDERS } from '../../config/media';
import IconSelect from '../components/IconSelect';
import MediaUploader from '../components/MediaUploader';
import useFormDraft from '../hooks/useFormDraft';

const TABS = [
  { id: 'brand', label: 'Logos & Hero Banner' },
  { id: 'about', label: 'About, Vision & Numbers' },
  { id: 'recruitment', label: 'Join Us & College Info' },
  { id: 'contact', label: 'Contact & Social Media' },
];

const PLATFORMS = ['linkedin', 'instagram', 'x', 'youtube', 'facebook', 'github'];

export default function SettingsPage() {
  const [tab, setTab] = useState('brand');
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await settingsApi.get();
      const s = res.settings || {};
      setForm({
        showPlaceholderTags: Boolean(s.showPlaceholderTags),
        brandShortName: s.brandShortName || '',
        brandFullName: s.brandFullName || '',
        brandCollegeName: s.brandCollegeName || '',
        brandTagline: s.brandTagline || '',
        brandLogo: s.brandLogo || null,
        brandLogoPubId: s.brandLogoPubId || null,
        partnerLogo: s.partnerLogo || null,
        partnerLogoPubId: s.partnerLogoPubId || null,
        heroHeadline: s.heroHeadline || '',
        heroIntroduction: s.heroIntroduction || '',
        heroPrimaryLabel: s.heroPrimaryLabel || '',
        heroPrimaryTarget: s.heroPrimaryTarget || '',
        heroSecondaryLabel: s.heroSecondaryLabel || '',
        heroSecondaryTarget: s.heroSecondaryTarget || '',
        introTitle: s.introTitle || '',
        introText: s.introText || '',
        introPoints: Array.isArray(s.introPoints) ? s.introPoints : [],
        stats: Array.isArray(s.stats) ? s.stats : [],
        socials: Array.isArray(s.socials) ? s.socials : [],
        aboutFoundedYear: s.aboutFoundedYear || '',
        aboutStoryText: Array.isArray(s.aboutStory) ? s.aboutStory.join('\n\n') : '',
        aboutVision: s.aboutVision || '',
        aboutMission: s.aboutMission || '',
        aboutObjectives: Array.isArray(s.aboutObjectives) ? s.aboutObjectives : [],
        collegeName: s.collegeName || '',
        collegeDescription: s.collegeDescription || '',
        collegePointsText: Array.isArray(s.collegePoints) ? s.collegePoints.join('\n') : '',
        collegeWebsiteUrl: s.collegeWebsiteUrl || '',
        recruitmentIsOpen: Boolean(s.recruitmentIsOpen),
        recruitmentIntro: s.recruitmentIntro || '',
        recruitmentDeadline: s.recruitmentDeadline || '',
        applicationFormUrl: s.applicationFormUrl || '',
        recruitmentEligibilityText: Array.isArray(s.recruitmentEligibility)
          ? s.recruitmentEligibility.join('\n')
          : '',
        recruitmentSkillsText: Array.isArray(s.recruitmentSkills) ? s.recruitmentSkills.join('\n') : '',
        recruitmentProcess: Array.isArray(s.recruitmentProcess) ? s.recruitmentProcess : [],
        contactEmail: s.contactEmail || '',
        contactPhone: s.contactPhone || '',
        contactAddressText: Array.isArray(s.contactAddress) ? s.contactAddress.join('\n') : '',
        mapEmbedUrl: s.mapEmbedUrl || '',
        mapLink: s.mapLink || '',
        enquiryTypesText: Array.isArray(s.enquiryTypes) ? s.enquiryTypes.join('\n') : '',
      });
    } catch (err) {
      if (err.status === 403) {
        setError('Your role does not have permission to manage Site Settings (Admin or Super Admin required).');
      } else {
        setError(err.message || 'Failed to load site settings.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const { savedAt, restored, clearDraft } = useFormDraft(
    'site-settings',
    'singleton',
    form || {},
    setForm,
    Boolean(form)
  );

  const toLines = (text) =>
    String(text || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    setNotice('');
    setSaving(true);

    const payload = {
      showPlaceholderTags: Boolean(form.showPlaceholderTags),
      brandShortName: form.brandShortName.trim(),
      brandFullName: form.brandFullName.trim(),
      brandCollegeName: form.brandCollegeName.trim(),
      brandTagline: form.brandTagline.trim(),
      brandLogo: form.brandLogo || null,
      brandLogoPubId: form.brandLogo ? form.brandLogoPubId || null : null,
      partnerLogo: form.partnerLogo || null,
      partnerLogoPubId: form.partnerLogo ? form.partnerLogoPubId || null : null,
      heroHeadline: form.heroHeadline.trim(),
      heroIntroduction: form.heroIntroduction.trim(),
      heroPrimaryLabel: form.heroPrimaryLabel.trim(),
      heroPrimaryTarget: form.heroPrimaryTarget.trim(),
      heroSecondaryLabel: form.heroSecondaryLabel.trim(),
      heroSecondaryTarget: form.heroSecondaryTarget.trim(),
      introTitle: form.introTitle.trim(),
      introText: form.introText.trim(),
      introPoints: form.introPoints
        .map((p) => ({
          icon: p.icon || 'Sparkles',
          title: (p.title || '').trim(),
          text: (p.text || '').trim(),
        }))
        .filter((p) => p.title && p.text),
      stats: form.stats
        .map((st, idx) => ({
          id: (st.id || `stat-${idx + 1}`).trim(),
          value: Number(st.value) || 0,
          suffix: (st.suffix || '').trim(),
          label: (st.label || '').trim(),
          placeholder: Boolean(st.placeholder),
        }))
        .filter((st) => st.label),
      socials: form.socials.map((so) => ({
        platform: so.platform,
        label: (so.label || so.platform).trim(),
        url: (so.url || '').trim(),
      })),
      aboutFoundedYear: form.aboutFoundedYear.trim(),
      aboutStory: String(form.aboutStoryText || '')
        .split(/\n{2,}|\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean),
      aboutVision: form.aboutVision.trim(),
      aboutMission: form.aboutMission.trim(),
      aboutObjectives: form.aboutObjectives
        .map((o) => ({
          icon: o.icon || 'Target',
          title: (o.title || '').trim(),
          text: (o.text || '').trim(),
        }))
        .filter((o) => o.title && o.text),
      collegeName: form.collegeName.trim(),
      collegeDescription: form.collegeDescription.trim(),
      collegePoints: toLines(form.collegePointsText),
      collegeWebsiteUrl: form.collegeWebsiteUrl.trim(),
      recruitmentIsOpen: Boolean(form.recruitmentIsOpen),
      recruitmentIntro: form.recruitmentIntro.trim(),
      recruitmentDeadline: form.recruitmentDeadline.trim(),
      applicationFormUrl: form.applicationFormUrl.trim(),
      recruitmentEligibility: toLines(form.recruitmentEligibilityText),
      recruitmentSkills: toLines(form.recruitmentSkillsText),
      recruitmentProcess: form.recruitmentProcess
        .map((p) => ({
          title: (p.title || '').trim(),
          description: (p.description || '').trim(),
        }))
        .filter((p) => p.title && p.description),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim(),
      contactAddress: toLines(form.contactAddressText),
      mapEmbedUrl: form.mapEmbedUrl.trim(),
      mapLink: form.mapLink.trim(),
      enquiryTypes: toLines(form.enquiryTypesText),
    };

    try {
      await settingsApi.update(payload);
      clearDraft();
      setNotice('Website settings saved and published.');
      await loadSettings();
    } catch (err) {
      setError(err.message || 'Could not save site settings.');
    } finally {
      setSaving(false);
    }
  };

  const updateArrayItem = (key, idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const removeArrayItem = (key, idx) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  if (loading) {
    return <div className="adm-card">Loading site settings...</div>;
  }

  if (!form) {
    return (
      <div className="adm-alert adm-alert-error" role="alert">
        <span>{error || 'Site settings unavailable.'}</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave}>
      <div className="adm-page-header">
        <div>
          <h2 className="adm-page-title">Website Settings</h2>
          <p className="adm-page-desc">
            Update website logos, homepage banner text, statistics, about story, Join Us link, and contact details.
          </p>
        </div>
        <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
          <Save size={16} aria-hidden="true" />
          {saving ? 'Saving...' : 'Save & Publish Settings'}
        </button>
      </div>

      {error && (
        <div className="adm-alert adm-alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="adm-alert adm-alert-success" role="status">
          <span>{notice}</span>
        </div>
      )}

      {(restored || savedAt) && (
        <div className="adm-autosave-bar">
          <span>
            {restored
              ? 'Unsaved edits from your previous session were restored automatically.'
              : `Draft changes backed up locally at ${savedAt}. Click "Save & Publish Settings" when ready.`}
          </span>
          <button
            type="button"
            className="adm-btn adm-btn-outline adm-btn-sm"
            onClick={() => {
              clearDraft();
              loadSettings();
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset to Saved Website Data
          </button>
        </div>
      )}

      <div className="adm-toolbar">
        <div className="adm-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`adm-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'brand' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {/* Live Header Dual-Logo Preview */}
          <div className="adm-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.7rem' }}>
              <Eye size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1rem' }}>
                Live Navbar Header Preview
              </h3>
            </div>
            <div className="adm-preview-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                {form.brandLogo && (
                  <img
                    src={form.brandLogo}
                    alt="E-Cell FCRIT logo preview"
                    style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
                  />
                )}
                {form.partnerLogo && (
                  <img
                    src={form.partnerLogo}
                    alt="Partner logo preview"
                    style={{ height: '40px', width: 'auto', objectFit: 'contain' }}
                  />
                )}
                <div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                    {form.brandShortName || 'E-Cell FCRIT'}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                    {form.brandCollegeName || 'Fr. Conceicao Rodrigues Institute of Technology'}
                  </div>
                </div>
              </div>
              <span className="adm-badge adm-badge-green">E-Cell logo appears first on mobile &amp; desktop</span>
            </div>
          </div>

          <div className="adm-card adm-form-grid">
            <div className="adm-section-box adm-field-full">
              <h4 className="adm-section-title">1. Organisation Name &amp; Official Logos</h4>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-short">
                    Navbar Brand Short Name
                  </label>
                  <input
                    id="set-short"
                    className="adm-input"
                    value={form.brandShortName}
                    onChange={(e) => setForm({ ...form, brandShortName: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-full">
                    Full Organization Name
                  </label>
                  <input
                    id="set-full"
                    className="adm-input"
                    value={form.brandFullName}
                    onChange={(e) => setForm({ ...form, brandFullName: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-college">
                    College Subtitle
                  </label>
                  <input
                    id="set-college"
                    className="adm-input"
                    value={form.brandCollegeName}
                    onChange={(e) => setForm({ ...form, brandCollegeName: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-tagline">
                    Brand Tagline
                  </label>
                  <input
                    id="set-tagline"
                    className="adm-input"
                    value={form.brandTagline}
                    onChange={(e) => setForm({ ...form, brandTagline: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <MediaUploader
                    label="Official E-Cell FCRIT Logo (Appears First)"
                    folder={MEDIA_FOLDERS.BRAND}
                    url={form.brandLogo}
                    publicId={form.brandLogoPubId}
                    onChange={({ url, publicId }) =>
                      setForm({ ...form, brandLogo: url, brandLogoPubId: publicId })
                    }
                  />
                </div>
                <div className="adm-field">
                  <MediaUploader
                    label="Associated Organisation Logo (IIC / Partner)"
                    folder={MEDIA_FOLDERS.BRAND}
                    url={form.partnerLogo}
                    publicId={form.partnerLogoPubId}
                    onChange={({ url, publicId }) =>
                      setForm({ ...form, partnerLogo: url, partnerLogoPubId: publicId })
                    }
                  />
                </div>
                <div className="adm-field adm-field-full">
                  <label className="adm-checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.showPlaceholderTags}
                      onChange={(e) => setForm({ ...form, showPlaceholderTags: e.target.checked })}
                    />
                    Show &ldquo;Sample Data&rdquo; labels on entries marked as placeholder
                  </label>
                </div>
              </div>
            </div>

            <div className="adm-section-box adm-field-full">
              <h4 className="adm-section-title">2. Homepage Hero Banner</h4>
              <div className="adm-form-grid">
                <div className="adm-field adm-field-full">
                  <label className="adm-label" htmlFor="set-hero-h">
                    Main Homepage Headline
                  </label>
                  <input
                    id="set-hero-h"
                    className="adm-input"
                    value={form.heroHeadline}
                    onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field adm-field-full">
                  <label className="adm-label" htmlFor="set-hero-intro">
                    Hero Introduction Paragraph
                  </label>
                  <textarea
                    id="set-hero-intro"
                    className="adm-textarea"
                    value={form.heroIntroduction}
                    onChange={(e) => setForm({ ...form, heroIntroduction: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-p-label">
                    Main Button Text
                  </label>
                  <input
                    id="set-p-label"
                    className="adm-input"
                    value={form.heroPrimaryLabel}
                    onChange={(e) => setForm({ ...form, heroPrimaryLabel: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-p-target">
                    Main Button Section Target
                  </label>
                  <input
                    id="set-p-target"
                    className="adm-input"
                    value={form.heroPrimaryTarget}
                    onChange={(e) => setForm({ ...form, heroPrimaryTarget: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-s-label">
                    Secondary Button Text
                  </label>
                  <input
                    id="set-s-label"
                    className="adm-input"
                    value={form.heroSecondaryLabel}
                    onChange={(e) => setForm({ ...form, heroSecondaryLabel: e.target.value })}
                    required
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label" htmlFor="set-s-target">
                    Secondary Button Section Target
                  </label>
                  <input
                    id="set-s-target"
                    className="adm-input"
                    value={form.heroSecondaryTarget}
                    onChange={(e) => setForm({ ...form, heroSecondaryTarget: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'about' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="adm-card adm-form-grid">
            <div className="adm-field adm-field-full">
              <label className="adm-label" htmlFor="set-intro-t">
                Home Intro Title
              </label>
              <input
                id="set-intro-t"
                className="adm-input"
                value={form.introTitle}
                onChange={(e) => setForm({ ...form, introTitle: e.target.value })}
                required
              />
            </div>
            <div className="adm-field adm-field-full">
              <label className="adm-label" htmlFor="set-intro-txt">
                Home Intro Description
              </label>
              <textarea
                id="set-intro-txt"
                className="adm-textarea"
                value={form.introText}
                onChange={(e) => setForm({ ...form, introText: e.target.value })}
                required
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-year">
                Founded Year
              </label>
              <input
                id="set-year"
                className="adm-input"
                value={form.aboutFoundedYear}
                onChange={(e) => setForm({ ...form, aboutFoundedYear: e.target.value })}
                required
              />
            </div>
            <div className="adm-field adm-field-full">
              <label className="adm-label" htmlFor="set-story">
                About Story Paragraphs (one per line)
              </label>
              <textarea
                id="set-story"
                className="adm-textarea"
                value={form.aboutStoryText}
                onChange={(e) => setForm({ ...form, aboutStoryText: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-vision">
                Vision
              </label>
              <textarea
                id="set-vision"
                className="adm-textarea"
                value={form.aboutVision}
                onChange={(e) => setForm({ ...form, aboutVision: e.target.value })}
                required
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-mission">
                Mission
              </label>
              <textarea
                id="set-mission"
                className="adm-textarea"
                value={form.aboutMission}
                onChange={(e) => setForm({ ...form, aboutMission: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="adm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}>Impact Stats</h3>
              <button
                type="button"
                className="adm-btn adm-btn-outline adm-btn-sm"
                onClick={() =>
                  setForm({
                    ...form,
                    stats: [...form.stats, { id: `stat-${Date.now()}`, value: 0, suffix: '+', label: '', placeholder: false }],
                  })
                }
              >
                <Plus size={14} /> Add Stat
              </button>
            </div>
            <div className="adm-sublist-box">
              {form.stats.map((st, idx) => (
                <div key={idx} className="adm-sublist-row" style={{ flexWrap: 'wrap' }}>
                  <input
                    className="adm-input"
                    style={{ width: '95px' }}
                    type="number"
                    min={0}
                    value={st.value}
                    onChange={(e) => updateArrayItem('stats', idx, 'value', e.target.value)}
                    placeholder="Value"
                  />
                  <input
                    className="adm-input"
                    style={{ width: '70px' }}
                    value={st.suffix}
                    onChange={(e) => updateArrayItem('stats', idx, 'suffix', e.target.value)}
                    placeholder="+"
                  />
                  <input
                    className="adm-input"
                    style={{ flex: 1, minWidth: '180px' }}
                    value={st.label}
                    onChange={(e) => updateArrayItem('stats', idx, 'label', e.target.value)}
                    placeholder="Stat label"
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeArrayItem('stats', idx)}
                    aria-label="Remove stat"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="adm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}>About Objectives</h3>
              <button
                type="button"
                className="adm-btn adm-btn-outline adm-btn-sm"
                onClick={() =>
                  setForm({
                    ...form,
                    aboutObjectives: [...form.aboutObjectives, { icon: 'Target', title: '', text: '' }],
                  })
                }
              >
                <Plus size={14} /> Add Objective
              </button>
            </div>
            <div className="adm-sublist-box">
              {form.aboutObjectives.map((obj, idx) => (
                <div key={idx} className="adm-sublist-row" style={{ flexWrap: 'wrap' }}>
                  <div style={{ width: '140px' }}>
                    <IconSelect
                      value={obj.icon}
                      onChange={(icon) => updateArrayItem('aboutObjectives', idx, 'icon', icon)}
                    />
                  </div>
                  <input
                    className="adm-input"
                    style={{ flex: '1 1 160px' }}
                    value={obj.title}
                    onChange={(e) => updateArrayItem('aboutObjectives', idx, 'title', e.target.value)}
                    placeholder="Objective title"
                  />
                  <input
                    className="adm-input"
                    style={{ flex: '2 1 220px' }}
                    value={obj.text}
                    onChange={(e) => updateArrayItem('aboutObjectives', idx, 'text', e.target.value)}
                    placeholder="Description"
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeArrayItem('aboutObjectives', idx)}
                    aria-label="Remove objective"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'recruitment' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="adm-card adm-form-grid">
            <div className="adm-field adm-field-full">
              <label className="adm-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.recruitmentIsOpen}
                  onChange={(e) => setForm({ ...form, recruitmentIsOpen: e.target.checked })}
                />
                Recruitment drives are currently OPEN on the website
              </label>
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-rec-dl">
                Recruitment Deadline Text
              </label>
              <input
                id="set-rec-dl"
                className="adm-input"
                value={form.recruitmentDeadline}
                onChange={(e) => setForm({ ...form, recruitmentDeadline: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-rec-url">
                External Application Form URL
              </label>
              <input
                id="set-rec-url"
                className="adm-input"
                value={form.applicationFormUrl}
                onChange={(e) => setForm({ ...form, applicationFormUrl: e.target.value })}
                placeholder="https://forms.gle/..."
              />
            </div>
            <div className="adm-field adm-field-full">
              <label className="adm-label" htmlFor="set-rec-intro">
                Join Us Introduction
              </label>
              <textarea
                id="set-rec-intro"
                className="adm-textarea"
                value={form.recruitmentIntro}
                onChange={(e) => setForm({ ...form, recruitmentIntro: e.target.value })}
                required
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-rec-elig">
                Eligibility Points (one per line)
              </label>
              <textarea
                id="set-rec-elig"
                className="adm-textarea"
                value={form.recruitmentEligibilityText}
                onChange={(e) => setForm({ ...form, recruitmentEligibilityText: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-rec-skills">
                Desired Skills (one per line)
              </label>
              <textarea
                id="set-rec-skills"
                className="adm-textarea"
                value={form.recruitmentSkillsText}
                onChange={(e) => setForm({ ...form, recruitmentSkillsText: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-card adm-form-grid">
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-col-name">
                College Name
              </label>
              <input
                id="set-col-name"
                className="adm-input"
                value={form.collegeName}
                onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                required
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-col-url">
                College Website URL
              </label>
              <input
                id="set-col-url"
                className="adm-input"
                value={form.collegeWebsiteUrl}
                onChange={(e) => setForm({ ...form, collegeWebsiteUrl: e.target.value })}
              />
            </div>
            <div className="adm-field adm-field-full">
              <label className="adm-label" htmlFor="set-col-desc">
                College Description
              </label>
              <textarea
                id="set-col-desc"
                className="adm-textarea"
                value={form.collegeDescription}
                onChange={(e) => setForm({ ...form, collegeDescription: e.target.value })}
                required
              />
            </div>
            <div className="adm-field adm-field-full">
              <label className="adm-label" htmlFor="set-col-pts">
                College Highlights (one per line)
              </label>
              <textarea
                id="set-col-pts"
                className="adm-textarea"
                value={form.collegePointsText}
                onChange={(e) => setForm({ ...form, collegePointsText: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'contact' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="adm-card adm-form-grid">
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-email">
                Official Contact Email
              </label>
              <input
                id="set-email"
                type="email"
                className="adm-input"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                required
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-phone">
                Contact Phone
              </label>
              <input
                id="set-phone"
                className="adm-input"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-addr">
                Campus Address (one line per address line)
              </label>
              <textarea
                id="set-addr"
                className="adm-textarea"
                value={form.contactAddressText}
                onChange={(e) => setForm({ ...form, contactAddressText: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-enq-types">
                Contact Form Enquiry Subjects (one per line)
              </label>
              <textarea
                id="set-enq-types"
                className="adm-textarea"
                value={form.enquiryTypesText}
                onChange={(e) => setForm({ ...form, enquiryTypesText: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-map-embed">
                Google Maps Embed URL
              </label>
              <input
                id="set-map-embed"
                className="adm-input"
                value={form.mapEmbedUrl}
                onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label" htmlFor="set-map-link">
                Google Maps Directions Link
              </label>
              <input
                id="set-map-link"
                className="adm-input"
                value={form.mapLink}
                onChange={(e) => setForm({ ...form, mapLink: e.target.value })}
              />
            </div>
          </div>

          <div className="adm-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.02rem' }}>
                <SettingsIcon size={16} style={{ verticalAlign: 'text-bottom', marginRight: '0.35rem' }} />
                Social Links
              </h3>
              <button
                type="button"
                className="adm-btn adm-btn-outline adm-btn-sm"
                onClick={() =>
                  setForm({
                    ...form,
                    socials: [...form.socials, { platform: 'linkedin', label: 'LinkedIn', url: '' }],
                  })
                }
              >
                <Plus size={14} /> Add Social
              </button>
            </div>
            <div className="adm-sublist-box">
              {form.socials.map((so, idx) => (
                <div key={idx} className="adm-sublist-row" style={{ flexWrap: 'wrap' }}>
                  <select
                    className="adm-select"
                    style={{ width: '130px' }}
                    value={so.platform}
                    onChange={(e) => updateArrayItem('socials', idx, 'platform', e.target.value)}
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    className="adm-input"
                    style={{ width: '130px' }}
                    value={so.label}
                    onChange={(e) => updateArrayItem('socials', idx, 'label', e.target.value)}
                    placeholder="Label"
                  />
                  <input
                    className="adm-input"
                    style={{ flex: 1, minWidth: '200px' }}
                    value={so.url}
                    onChange={(e) => updateArrayItem('socials', idx, 'url', e.target.value)}
                    placeholder="https://..."
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeArrayItem('socials', idx)}
                    aria-label="Remove social"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
