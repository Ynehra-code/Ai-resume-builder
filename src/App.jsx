import React, { useState } from 'react';
import InputForm from './components/InputForm';
import ResumePreview from './components/ResumePreview';
import { generateResume } from './utils/gemini';
import './styles/App.css';

const VIEWS = { FORM: 'form', LOADING: 'loading', PREVIEW: 'preview', ERROR: 'error' };

export default function App() {
  const [view, setView]       = useState(VIEWS.FORM);
  const [resumeData, setData] = useState(null);
  const [userInfo, setUser]   = useState(null);
  const [jobTitle, setTitle]  = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [error, setError]     = useState('');

  const handleGenerate = async (formData) => {
    if (!process.env.REACT_APP_GEMINI_KEY) {
      setError('No API key found. Create a .env file with REACT_APP_GEMINI_KEY=your_key_here');
      setView(VIEWS.ERROR);
      return;
    }
    setView(VIEWS.LOADING);
    setUser({ name: formData.name, email: formData.email, phone: formData.phone, location: formData.location, github: formData.github, portfolio: formData.portfolio });
    setTitle(formData.jobTitle);
    setJobDesc(formData.jobDescription);
    try {
      const data = await generateResume(formData);
      setData(data);
      setView(VIEWS.PREVIEW);
    } catch (e) {
      setError(e.message || 'Something went wrong. Check your API key and try again.');
      setView(VIEWS.ERROR);
    }
  };

  const reset = () => { setView(VIEWS.FORM); setData(null); setError(''); };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header no-print">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-mark">✦</span>
            <span className="logo-text">ResumeAI</span>
          </div>
          {view === VIEWS.PREVIEW && (
            <div className="header-badges">
              <span className="badge success">Resume generated</span>
              <span className="badge muted">Powered by Gemini</span>
            </div>
          )}
        </div>
      </header>

      <main className="app-main">
        {/* ── Hero (form view) ── */}
        {view === VIEWS.FORM && (
          <div className="hero-layout">
            <div className="hero-text no-print">
              <h1 className="hero-headline">
                Build resumes that<br />
                <span className="headline-accent">actually get interviews</span>
              </h1>
              <p className="hero-sub">
                Paste a job description. Drop in your experience. <br />
                AI tailors a sharp, ATS-optimized resume in seconds.
              </p>
              <div className="hero-features">
                <Feature icon="◎" text="ATS keyword matching" />
                <Feature icon="✦" text="AI bullet improvements" />
                <Feature icon="⬇" text="One-click PDF export" />
                <Feature icon="✎" text="Fully editable output" />
              </div>
            </div>
            <div className="form-container">
              <InputForm onGenerate={handleGenerate} isLoading={false} />
            </div>
          </div>
        )}

        {/* ── Loading ── */}
        {view === VIEWS.LOADING && (
          <div className="loading-view no-print">
            <div className="loading-inner">
              <div className="loading-orb" aria-hidden="true" />
              <h2 className="loading-title">Building your resume…</h2>
              <p className="loading-sub">Matching keywords · Sharpening bullets · Optimizing structure</p>
              <div className="loading-steps">
                {['Reading job description', 'Matching your skills', 'Writing bullets', 'Formatting'].map((s, i) => (
                  <div key={i} className="loading-step" style={{ animationDelay: `${i * 0.4}s` }}>{s}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Preview ── */}
        {view === VIEWS.PREVIEW && resumeData && (
          <ResumePreview
            data={resumeData}
            userInfo={userInfo}
            jobTitle={jobTitle}
            jobDescription={jobDesc}
            onReset={reset}
          />
        )}

        {/* ── Error ── */}
        {view === VIEWS.ERROR && (
          <div className="error-view no-print">
            <div className="error-card">
              <span className="error-icon">⚠</span>
              <h2>Something went wrong</h2>
              <p className="error-msg">{error}</p>
              {error.includes('.env') && (
                <div className="error-code">
                  <p>Create a file named <code>.env</code> in the project root:</p>
                  <pre>REACT_APP_GEMINI_KEY=your_gemini_api_key_here</pre>
                  <p>Get your key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">aistudio.google.com</a></p>
                </div>
              )}
              <button className="btn-retry" onClick={reset}>← Try again</button>
            </div>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer no-print">
        <p>Built by Yogesh · <a href="https://github.com/Ynehra-code" target="_blank" rel="noreferrer">GitHub</a></p>
      </footer>
    </div>
  );
}

function Feature({ icon, text }) {
  return (
    <div className="feature-item">
      <span className="feature-icon">{icon}</span>
      <span>{text}</span>
    </div>
  );
}
