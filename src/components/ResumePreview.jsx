import React, { useState, useRef } from 'react';
import { streamImprove, scoreResume } from '../utils/gemini';
import './ResumePreview.css';

export default function ResumePreview({ data, userInfo, jobTitle, jobDescription, onReset }) {
  const [resume, setResume]       = useState(data);
  const [scoring, setScoring]     = useState(false);
  const [scoreResult, setScore]   = useState(null);
  const [improving, setImproving] = useState(null);
  const printRef = useRef();

  /* ── Print / PDF ── */
  const handlePrint = () => window.print();

  /* ── Inline edit helpers ── */
  const editField = (path, value) => {
    setResume(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      const keys = path.split('.');
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cur = isNaN(keys[i]) ? cur[keys[i]] : cur[parseInt(keys[i])];
      }
      cur[keys[keys.length - 1]] = value;
      return next;
    });
  };

  const editBullet = (expIdx, bulletIdx, value) => {
    setResume(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      next.experience[expIdx].bullets[bulletIdx] = value;
      return next;
    });
  };

  /* ── Improve bullet with AI ── */
  const improveBullet = async (expIdx, bulletIdx) => {
    const key = `${expIdx}-${bulletIdx}`;
    setImproving(key);
    let result = '';
    try {
      await streamImprove({
        bullet: resume.experience[expIdx].bullets[bulletIdx],
        jobTitle,
        onChunk: (chunk) => {
          result += chunk;
          setResume(prev => {
            const next = JSON.parse(JSON.stringify(prev));
            next.experience[expIdx].bullets[bulletIdx] = result;
            return next;
          });
        },
        onDone: () => setImproving(null)
      });
    } catch {
      setImproving(null);
    }
  };

  /* ── ATS Score ── */
  const handleScore = async () => {
    setScoring(true);
    setScore(null);
    try {
      const resumeText = [
        resume.summary,
        resume.skills?.join(', '),
        resume.experience?.map(e => [e.title, e.company, ...e.bullets].join(' ')).join(' '),
        resume.education?.map(e => [e.degree, e.institution].join(' ')).join(' ')
      ].join('\n');
      const result = await scoreResume({ resumeText, jobDescription });
      setScore(result);
    } catch (e) {
      setScore({ error: 'Could not score. Check your API key.' });
    }
    setScoring(false);
  };

  return (
    <div className="preview-layout">

      {/* ── Sidebar actions ── */}
      <aside className="preview-sidebar no-print">
        <div className="sidebar-section">
          <p className="sidebar-label">Actions</p>
          <button className="action-btn primary" onClick={handlePrint}>
            <span>⬇</span> Download PDF
          </button>
          <button className="action-btn" onClick={handleScore} disabled={scoring}>
            {scoring ? <><span className="spinner-sm" /> Scoring…</> : <><span>◎</span> ATS score</>}
          </button>
          <button className="action-btn danger" onClick={onReset}>
            <span>↩</span> Start over
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">Tips</p>
          <ul className="tip-list">
            <li>Click any text to edit it inline</li>
            <li>Use ✦ to AI-improve a bullet</li>
            <li>Print → Save as PDF for best results</li>
            <li>Set margins to Minimum in print dialog</li>
          </ul>
        </div>

        {/* ATS Score panel */}
        {scoreResult && (
          <div className={`score-panel ${scoreResult.error ? 'error' : ''}`}>
            {scoreResult.error ? (
              <p className="score-error">{scoreResult.error}</p>
            ) : (
              <>
                <div className="score-ring-wrap">
                  <svg viewBox="0 0 80 80" className="score-ring">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border)" strokeWidth="6" />
                    <circle
                      cx="40" cy="40" r="34"
                      fill="none"
                      stroke={scoreResult.score >= 70 ? 'var(--success)' : scoreResult.score >= 45 ? 'var(--warn)' : 'var(--danger)'}
                      strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 34}`}
                      strokeDashoffset={`${2 * Math.PI * 34 * (1 - scoreResult.score / 100)}`}
                      strokeLinecap="round"
                      transform="rotate(-90 40 40)"
                    />
                    <text x="40" y="45" textAnchor="middle" fontSize="18" fontWeight="600"
                      fill={scoreResult.score >= 70 ? 'var(--success)' : scoreResult.score >= 45 ? 'var(--warn)' : 'var(--danger)'}>
                      {scoreResult.score}
                    </text>
                  </svg>
                  <span className="score-label">ATS match</span>
                </div>

                {scoreResult.missing_keywords?.length > 0 && (
                  <div className="score-block">
                    <p className="score-block-title">Missing keywords</p>
                    <div className="kw-tags">
                      {scoreResult.missing_keywords.map(k => (
                        <span key={k} className="kw-tag missing">{k}</span>
                      ))}
                    </div>
                  </div>
                )}

                {scoreResult.matched_keywords?.length > 0 && (
                  <div className="score-block">
                    <p className="score-block-title">Matched</p>
                    <div className="kw-tags">
                      {scoreResult.matched_keywords.slice(0, 6).map(k => (
                        <span key={k} className="kw-tag matched">{k}</span>
                      ))}
                    </div>
                  </div>
                )}

                {scoreResult.feedback?.length > 0 && (
                  <div className="score-block">
                    <p className="score-block-title">Feedback</p>
                    <ul className="score-feedback">
                      {scoreResult.feedback.map((f, i) => <li key={i}>{f}</li>)}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </aside>

      {/* ── Resume document ── */}
      <div className="resume-doc" ref={printRef}>
        {/* Header */}
        <header className="doc-header">
          <h1
            className="doc-name"
            contentEditable suppressContentEditableWarning
            onBlur={e => editField('name', e.currentTarget.textContent)}
          >{userInfo.name}</h1>
          <p
            className="doc-role"
            contentEditable suppressContentEditableWarning
          >{jobTitle}</p>
          <div className="doc-contacts">
            {userInfo.email    && <span>✉ {userInfo.email}</span>}
            {userInfo.phone    && <span>✆ {userInfo.phone}</span>}
            {userInfo.location && <span>⌖ {userInfo.location}</span>}
            {userInfo.github   && <a href={`https://${userInfo.github}`} target="_blank" rel="noreferrer">⎋ {userInfo.github}</a>}
            {userInfo.portfolio && <a href={`https://${userInfo.portfolio}`} target="_blank" rel="noreferrer">⊕ {userInfo.portfolio}</a>}
          </div>
        </header>

        {/* Summary */}
        {resume.summary && (
          <Section title="Summary">
            <p
              className="doc-summary"
              contentEditable suppressContentEditableWarning
              onBlur={e => editField('summary', e.currentTarget.textContent)}
            >{resume.summary}</p>
          </Section>
        )}

        {/* Skills */}
        {resume.skills?.length > 0 && (
          <Section title="Skills">
            <div className="doc-skills">
              {resume.skills.map((s, i) => (
                <span
                  key={i}
                  className="skill-chip"
                  contentEditable suppressContentEditableWarning
                  onBlur={e => {
                    const arr = [...resume.skills];
                    arr[i] = e.currentTarget.textContent;
                    editField('skills', arr);
                  }}
                >{s}</span>
              ))}
            </div>
          </Section>
        )}

        {/* Experience */}
        {resume.experience?.length > 0 && (
          <Section title="Experience & Projects">
            {resume.experience.map((exp, ei) => (
              <div key={ei} className="doc-exp-item">
                <div className="exp-header">
                  <div>
                    <p
                      className="exp-title"
                      contentEditable suppressContentEditableWarning
                      onBlur={e => editField(`experience.${ei}.title`, e.currentTarget.textContent)}
                    >{exp.title}</p>
                    <p
                      className="exp-company"
                      contentEditable suppressContentEditableWarning
                      onBlur={e => editField(`experience.${ei}.company`, e.currentTarget.textContent)}
                    >{exp.company}</p>
                  </div>
                  <div className="exp-right">
                    <p
                      className="exp-date"
                      contentEditable suppressContentEditableWarning
                      onBlur={e => editField(`experience.${ei}.duration`, e.currentTarget.textContent)}
                    >{exp.duration}</p>
                    {exp.location && (
                      <p
                        className="exp-location"
                        contentEditable suppressContentEditableWarning
                        onBlur={e => editField(`experience.${ei}.location`, e.currentTarget.textContent)}
                      >{exp.location}</p>
                    )}
                  </div>
                </div>
                <ul className="exp-bullets">
                  {exp.bullets?.map((b, bi) => (
                    <li key={bi} className="bullet-item">
                      <span
                        className="bullet-text"
                        contentEditable suppressContentEditableWarning
                        onBlur={e => editBullet(ei, bi, e.currentTarget.textContent)}
                      >{b}</span>
                      <button
                        className={`improve-btn no-print ${improving === `${ei}-${bi}` ? 'loading' : ''}`}
                        onClick={() => improveBullet(ei, bi)}
                        disabled={!!improving}
                        title="AI-improve this bullet"
                      >
                        {improving === `${ei}-${bi}` ? '…' : '✦'}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Section>
        )}

        {/* Education */}
        {resume.education?.length > 0 && (
          <Section title="Education">
            {resume.education.map((edu, i) => (
              <div key={i} className="doc-edu-item">
                <div className="exp-header">
                  <div>
                    <p
                      className="exp-title"
                      contentEditable suppressContentEditableWarning
                      onBlur={e => editField(`education.${i}.degree`, e.currentTarget.textContent)}
                    >{edu.degree}</p>
                    <p
                      className="exp-company"
                      contentEditable suppressContentEditableWarning
                      onBlur={e => editField(`education.${i}.institution`, e.currentTarget.textContent)}
                    >{edu.institution}</p>
                  </div>
                  <div className="exp-right">
                    <p
                      className="exp-date"
                      contentEditable suppressContentEditableWarning
                      onBlur={e => editField(`education.${i}.year`, e.currentTarget.textContent)}
                    >{edu.year}</p>
                    {edu.detail && (
                      <p className="exp-location">{edu.detail}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </Section>
        )}

        {/* Certifications */}
        {resume.certifications?.length > 0 && (
          <Section title="Certifications">
            <ul className="cert-list">
              {resume.certifications.map((c, i) => (
                <li
                  key={i}
                  contentEditable suppressContentEditableWarning
                  onBlur={e => {
                    const arr = [...resume.certifications];
                    arr[i] = e.currentTarget.textContent;
                    editField('certifications', arr);
                  }}
                >{c}</li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="doc-section">
      <h2 className="doc-section-title">{title}</h2>
      <div className="doc-section-body">{children}</div>
    </section>
  );
}
