import { useState } from 'react';
import { CheckCircle2, CircleAlert, Mail, Send } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { submitPublicEnquiry } from '../api/publicApi';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Checks one field and returns an error message (or "" when it is fine).
function validate(name, value) {
  const v = value.trim();
  if (name === 'name') return v.length < 2 ? 'Enter your full name.' : '';
  if (name === 'email') return !emailPattern.test(v) ? 'Enter a valid email address, like name@college.edu.' : '';
  if (name === 'subject') return !v ? 'Choose what your message is about.' : '';
  if (name === 'message') return v.length < 10 ? 'Write at least 10 characters so we can help.' : '';
  return '';
}

const empty = { name: '', email: '', subject: '', message: '' };

export default function ContactForm() {
  const { contact } = useSiteData();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: validate(name, value) }));
    if (submitError) setSubmitError('');
  };
  const onBlur = (e) => setErrors((er) => ({ ...er, [e.target.name]: validate(e.target.name, e.target.value) }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const next = Object.fromEntries(Object.keys(empty).map((k) => [k, validate(k, values[k])]));
    setErrors(next);
    if (!Object.values(next).every((m) => !m)) {
      const first = Object.keys(next).find((k) => next[k]);
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      };
      await submitPublicEnquiry(payload);
      setSubmittedInfo(payload);
      setValues(empty);
      setErrors({});
    } catch (err) {
      if (Array.isArray(err.details) && err.details.length > 0) {
        const fieldErrors = {};
        for (const d of err.details) {
          if (d.field && !fieldErrors[d.field]) fieldErrors[d.field] = d.message;
        }
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
      }
      setSubmitError(err.message || 'Could not send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedInfo) {
    return (
      <div className="form-done" role="status">
        <h3><CheckCircle2 size={20} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '0.4rem' }} aria-hidden="true" />Message received</h3>
        <p>
          Thank you, {submittedInfo.name}. Your enquiry has been saved and our team will reply to {submittedInfo.email} soon.
        </p>
        <div className="card-actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setSubmittedInfo(null);
              setSubmitError('');
            }}
          >
            Write another message
          </button>
        </div>
      </div>
    );
  }

  const mailtoFallback = `mailto:${contact.email}?subject=${encodeURIComponent(
    `${values.subject || 'Enquiry'}: ${values.name || ''}`.trim()
  )}&body=${encodeURIComponent(`${values.message}\n\n${values.name}\n${values.email}`)}`;

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange,
    onBlur,
    disabled: submitting,
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });
  const error = (name) => errors[name] && (
    <p className="field__error" id={`contact-${name}-error`}><CircleAlert size={14} aria-hidden="true" /> {errors[name]}</p>
  );

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-busy={submitting || undefined}>
      {submitError && (
        <div className="form__alert" role="alert">
          <p><CircleAlert size={16} aria-hidden="true" /> <span>{submitError}</span></p>
          <a className="btn btn--text btn--sm" href={mailtoFallback}>
            <Mail size={14} aria-hidden="true" /> Email us directly instead
          </a>
        </div>
      )}
      <div className="field">
        <label htmlFor="contact-name">Full name</label>
        <input type="text" autoComplete="name" {...field('name')} />
        {error('name')}
      </div>
      <div className="field">
        <label htmlFor="contact-email">Email address</label>
        <input type="email" autoComplete="email" {...field('email')} />
        {error('email')}
      </div>
      <div className="field">
        <label htmlFor="contact-subject">What is this about?</label>
        <select {...field('subject')}>
          <option value="">Select a topic</option>
          {contact.enquiryTypes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {error('subject')}
      </div>
      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea rows={5} {...field('message')} />
        {error('message')}
      </div>
      <button type="submit" className="btn btn--primary" disabled={submitting}>
        <Send size={18} aria-hidden="true" /> {submitting ? 'Sending...' : 'Send message'}
      </button>
    </form>
  );
}
