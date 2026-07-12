import React, { useState } from 'react';
import './InputForm.css';

const PLACEHOLDERS = {
  experience: `Example:
- Built a React dashboard consuming GitHub API (Chart.js, REST API)
- Freelance project: Landing page for local business using HTML/CSS/JS
- 6-month internship at XYZ as frontend dev`,
  education: `Example:
B.Tech XYZ Branch — XYZ institute of Engg And Tech, 202*–202*, CGPA *.*`,
  jobDescription: `Paste the full job description here...
The AI will tailor your resume to match the keywords and requirements.`
};

export default function InputForm({ onGenerate, isLoading }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', location: '',
    github: '', portfolio: '',
    jobTitle: '', jobDescription: '',
    skills: '', experience: '', education: ''
  });
  const [errors, setErrors] = useState({});
  const [activeSection, setActiveSection] = useState('personal');

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())           e.name = 'Required';
    if (!form.email.trim())          e.email = 'Required';
    if (!form.jobTitle.trim())       e.jobTitle = 'Required';
    if (!form.jobDescription.trim()) e.jobDescription = 'Required';
    if (!form.skills.trim())         e.skills = 'Required';
    if (!form.experience.trim())     e.experience = 'Required';
    if (!form.education.trim())      e.education = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) onGenerate(form);
  };

  const sections = [
    { id: 'personal', label: 'Personal info', icon: '○' },
    { id: 'target',   label: 'Target role',   icon: '◇' },
    { id: 'content',  label: 'Your content',  icon: '▽' }
  ];

  return (
    <div className="form-wrap">
      <div className="form-stepper no-print">
        {sections.map((s, i) => (
          <button
            key={s.id}
            className={`step-btn ${activeSection === s.id ? 'active' : ''}`}
            onClick={() => setActiveSection(s.id)}
          >
            <span className="step-icon">{s.icon}</span>
            <span className="step-label">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="form-body">
        {/* ── Personal Info ── */}
        <div className={`form-section ${activeSection === 'personal' ? 'visible' : 'hidden'}`}>
          <div className="field-grid two-col">
            <Field label="Full name *" error={errors.name}>
              <input value={form.name} onChange={set('name')} placeholder="Your Name" />
            </Field>
            <Field label="Email *" error={errors.email}>
              <input type="email" value={form.email} onChange={set('email')} placeholder="Example@.com" />
            </Field>
            <Field label="Phone">
              <input value={form.phone} onChange={set('phone')} placeholder="+91 9XXXXXXXXX" />
            </Field>
            <Field label="Location">
              <input value={form.location} onChange={set('location')} placeholder="Your city, India" />
            </Field>
            <Field label="GitHub URL">
              <input value={form.github} onChange={set('github')} placeholder="github.com/yourusername" />
            </Field>
            <Field label="Portfolio URL">
              <input value={form.portfolio} onChange={set('portfolio')} placeholder="yourname.dev" />
            </Field>
          </div>
          <div className="section-nav">
            <button className="btn-next" onClick={() => setActiveSection('target')}>
              Next: Target role →
            </button>
          </div>
        </div>

        {/* ── Target Role ── */}
        <div className={`form-section ${activeSection === 'target' ? 'visible' : 'hidden'}`}>
          <Field label="Job title *" error={errors.jobTitle} hint="What role are you applying for?">
            <input value={form.jobTitle} onChange={set('jobTitle')} placeholder="Frontend Developer" />
          </Field>
          <Field label="Job description *" error={errors.jobDescription} hint="Paste the full JD — AI matches your resume to its keywords">
            <textarea
              value={form.jobDescription}
              onChange={set('jobDescription')}
              placeholder={PLACEHOLDERS.jobDescription}
              rows={8}
            />
          </Field>
          <div className="section-nav">
            <button className="btn-back" onClick={() => setActiveSection('personal')}>← Back</button>
            <button className="btn-next" onClick={() => setActiveSection('content')}>Next: Your content →</button>
          </div>
        </div>

        {/* ── Content ── */}
        <div className={`form-section ${activeSection === 'content' ? 'visible' : 'hidden'}`}>
          <Field label="Skills *" error={errors.skills} hint="Comma-separated list of your technical skills">
            <input
              value={form.skills}
              onChange={set('skills')}
              placeholder="React, JavaScript, HTML, CSS, Git, REST APIs, Tailwind CSS"
            />
          </Field>
          <Field label="Experience & projects *" error={errors.experience} hint="Describe roles, internships, or notable projects in plain text">
            <textarea
              value={form.experience}
              onChange={set('experience')}
              placeholder={PLACEHOLDERS.experience}
              rows={6}
            />
          </Field>
          <Field label="Education *" error={errors.education} hint="Degree, institution, year, CGPA/grade">
            <textarea
              value={form.education}
              onChange={set('education')}
              placeholder={PLACEHOLDERS.education}
              rows={3}
            />
          </Field>
          <div className="section-nav">
            <button className="btn-back" onClick={() => setActiveSection('target')}>← Back</button>
            <button className="btn-generate" onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? (
                <><span className="spinner" aria-hidden="true" /> Generating…</>
              ) : (
                <><span>✦</span> Generate resume</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, error, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label className="field-label">{label}</label>
      {hint && <span className="field-hint">{hint}</span>}
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
