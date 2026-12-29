'use client';
import { useState } from 'react';
import { company } from '@/lib/content';

export default function ContactForm() {
  const [note, setNote] = useState('');

  // No server yet: open the visitor's email app with the message filled in.
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Project enquiry from ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\nReply to: ${data.get('email')}`);
    window.location.href = `mailto:${company.email}?subject=${subject}&body=${body}`;
    setNote('Opening your email app to send the message.');
  }

  return (
    <form className="glass reveal" onSubmit={submit}>
      <label>Name<input name="name" autoComplete="name" required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Tell us about your project<textarea name="message" rows={4} required /></label>
      <button className="btn primary" type="submit">Send message →</button>
      <p className="note" role="status">{note}</p>
    </form>
  );
}
