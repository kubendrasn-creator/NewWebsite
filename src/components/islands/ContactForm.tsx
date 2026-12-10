/** @jsxImportSource preact */
// ContactForm — enquiry form island. Every label and message is passed in from
// src/content/ui.yaml → form, so copy is edited in content, not here.
// Sends via Web3Forms when PUBLIC_WEB3FORMS_KEY is set; otherwise opens the
// visitor's email app addressed to all enquiry inboxes (and says so honestly).
import { useState } from 'preact/hooks';

export interface FormLabels {
  name: string;
  email: string;
  subject: string;
  message: string;
  required: string;
  submit: string;
  submitting: string;
  successTitle: string;
  successText: string;
  mailtoTitle: string;
  mailtoText: string;
  again: string;
  errorMissing: string;
  errorFailed: string;
  errorNetwork: string;
  mailSubject: string;
}

interface Props {
  labels: FormLabels;
  recipients: string[];
}

type Status = 'idle' | 'submitting' | 'success' | 'mailto' | 'error';
const empty = { name: '', email: '', subject: '', message: '', botcheck: '' };

export default function ContactForm({ labels, recipients }: Props) {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const onInput = (e: Event) => {
    const t = e.target as HTMLInputElement | HTMLTextAreaElement;
    setForm((prev) => ({ ...prev, [t.name]: t.value }));
  };

  const onSubmit = async (e: Event) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error');
      setErrorMessage(labels.errorMissing);
      return;
    }
    if (form.botcheck) {
      setStatus('success');
      return;
    }

    const apiKey = (typeof import.meta !== 'undefined' && import.meta.env?.PUBLIC_WEB3FORMS_KEY) || '';
    const subject = form.subject.trim() || labels.mailSubject;

    if (!apiKey || apiKey === 'YOUR_ACCESS_KEY_HERE') {
      const body = `${labels.name}: ${form.name}\n${labels.email}: ${form.email}\n\n${form.message}`;
      window.location.href = `mailto:${recipients.join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      // Nothing has been sent yet: the visitor still has to press Send in their email app.
      setStatus('mailto');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: apiKey, name: form.name, email: form.email, subject, message: form.message }),
      });
      const result = await response.json();
      if (result.success) {
        setStatus('success');
        setForm(empty);
      } else {
        setStatus('error');
        setErrorMessage(labels.errorFailed);
      }
    } catch {
      setStatus('error');
      setErrorMessage(labels.errorNetwork);
    }
  };

  if (status === 'success' || status === 'mailto') {
    const sent = status === 'success';
    return (
      <div role="status" aria-live="polite" class="cf-done">
        <span class="cf-done-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
        <h3 class="cf-done-title">{sent ? labels.successTitle : labels.mailtoTitle}</h3>
        <p class="cf-done-text">{sent ? labels.successText : labels.mailtoText}</p>
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => setStatus('idle')}>{labels.again}</button>
      </div>
    );
  }

  const field = (id: keyof typeof empty, label: string, opts: { type?: 'text' | 'email'; required?: boolean; area?: boolean; autoComplete?: string } = {}) => (
    <div class="cf-field">
      <label for={`cf-${id}`} class="cf-label">
        {label}
        {opts.required && <span class="cf-req" aria-hidden="true"> *</span>}
        {opts.required && <span class="sr-only"> ({labels.required})</span>}
      </label>
      {opts.area ? (
        <textarea id={`cf-${id}`} name={id} rows={5} required={opts.required} value={form[id]} onInput={onInput} class="cf-input cf-area" />
      ) : (
        opts.type === 'email' ? (
          <input type="email" id={`cf-${id}`} name={id} required={opts.required} autoComplete={opts.autoComplete} value={form[id]} onInput={onInput} class="cf-input" />
        ) : (
          <input type="text" id={`cf-${id}`} name={id} required={opts.required} autoComplete={opts.autoComplete} value={form[id]} onInput={onInput} class="cf-input" />
        )
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} class="cf" noValidate>
      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" class="cf-hp" value={form.botcheck} onInput={onInput} />
      {status === 'error' && <div role="alert" class="cf-error">{errorMessage}</div>}
      <div class="cf-row">
        {field('name', labels.name, { required: true, autoComplete: 'name' })}
        {field('email', labels.email, { type: 'email', required: true, autoComplete: 'email' })}
      </div>
      {field('subject', labels.subject)}
      {field('message', labels.message, { required: true, area: true })}
      <button type="submit" class="btn btn-solid cf-submit" disabled={status === 'submitting'}>
        {status === 'submitting' ? labels.submitting : labels.submit}
        {status !== 'submitting' && <span class="btn-arrow" aria-hidden="true">→</span>}
      </button>
    </form>
  );
}
