import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import {
    Copy, Plus, CheckCircle, AlertTriangle, Play, ExternalLink,
    Camera, Menu, X, Bell, Bookmark, Settings as SettingsIcon,
    FileText, LayoutDashboard, Search, MapPin, Briefcase, Clock,
    ChevronRight, Info, Eye, Save, Star, Filter, Sliders, Zap, Mail, Clipboard, Send, Lock, Rocket, RefreshCw, CircleHelp
} from 'lucide-react';
import { jobsData } from './jobsData';

/* --- Scoring Engine --- */

const calculateMatchScore = (job, prefs) => {
    if (!prefs) return 0;
    let score = 0;
    try {
        if (prefs.roleKeywords) {
            const kws = prefs.roleKeywords.split(',').map(k => k.trim().toLowerCase()).filter(k => k);
            if (kws.some(kw => job.title.toLowerCase().includes(kw))) score += 25;
        }
        if (prefs.roleKeywords) {
            const kws = prefs.roleKeywords.split(',').map(k => k.trim().toLowerCase()).filter(k => k);
            if (kws.some(kw => job.description.toLowerCase().includes(kw))) score += 15;
        }
        if (prefs.preferredLocations && Array.isArray(prefs.preferredLocations)) {
            if (prefs.preferredLocations.includes(job.location)) score += 15;
        }
        if (prefs.preferredMode && Array.isArray(prefs.preferredMode)) {
            if (prefs.preferredMode.includes(job.mode)) score += 10;
        }
        if (prefs.experienceLevel && prefs.experienceLevel !== 'All' && job.experience === prefs.experienceLevel) score += 10;
        if (prefs.skills) {
            const userSkills = prefs.skills.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
            if (userSkills.some(s => job.skills.map(js => js.toLowerCase()).includes(s))) score += 15;
        }
        if (job.postedDaysAgo <= 2) score += 5;
        if (job.source === 'LinkedIn') score += 5;
    } catch (e) { console.error("Scoring error", e); }
    return Math.min(score, 100);
};

const getScoreClass = (score) => {
    if (score >= 80) return 'score-high';
    if (score >= 60) return 'score-medium';
    if (score >= 40) return 'score-low';
    return 'score-none';
};

const getStatusClass = (status) => {
    switch (status) {
        case 'Applied': return 'status-applied';
        case 'Rejected': return 'status-rejected';
        case 'Selected': return 'status-selected';
        default: return 'status-not-applied';
    }
};

const getTodayKey = () => `jobTrackerDigest_${new Date().toISOString().split('T')[0]}`;

const testCriteria = [
    { id: 0, text: "Preferences persist after refresh", hint: "Save settings and reload page." },
    { id: 1, text: "Match score calculates correctly", hint: "Ensure score follows the 100-point rule." },
    { id: 2, text: "\"Show only matches\" toggle works", hint: "Toggle on dashboard with min score set." },
    { id: 3, text: "Save job persists after refresh", hint: "Bookmark a job and reload /saved." },
    { id: 4, text: "Apply opens in new tab", hint: "Click Apply to verify external link behavior." },
    { id: 5, text: "Status update persists after refresh", hint: "Change status and reload page." },
    { id: 6, text: "Status filter works correctly", hint: "Filter by Applied/Rejected on dashboard." },
    { id: 7, text: "Digest generates top 10 by score", hint: "Verify digest items match high-score roles." },
    { id: 8, text: "Digest persists for the day", hint: "Verify digest doesn't clear on refresh." },
    { id: 9, text: "No console errors on main pages", hint: "Check DevTools console for red logs." }
];

/* --- Components --- */

const Toast = ({ message, onClear }) => {
    useEffect(() => {
        const timer = setTimeout(onClear, 3000);
        return () => clearTimeout(timer);
    }, [onClear]);
    return (
        <div className="toast">
            <CheckCircle size={18} style={{ color: 'var(--success-color)' }} />
            {message}
        </div>
    );
};

const JobModal = ({ job, onClose, score, status }) => {
    if (!job) return null;
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}><X size={20} /></button>
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <div className="source-badge">{job.source}</div>
                            <div className={`source-badge ${getStatusClass(status)}`} style={{ textTransform: 'uppercase' }}>{status}</div>
                        </div>
                        {score !== undefined && (
                            <div className={`score-badge ${getScoreClass(score)}`}>
                                <Zap size={12} fill="currentColor" /> {score}% Match
                            </div>
                        )}
                    </div>
                    <h2 className="serif-font" style={{ fontSize: '32px', marginBottom: '4px' }}>{job.title}</h2>
                    <h3 style={{ fontSize: '20px', color: 'var(--accent-color)', fontWeight: 600 }}>{job.company}</h3>
                </div>
                <div className="job-meta" style={{ marginBottom: '24px' }}>
                    <div className="job-meta-item"><MapPin size={16} /> {job.location} ({job.mode})</div>
                    <div className="job-meta-item"><Briefcase size={16} /> {job.experience}</div>
                    <div className="job-meta-item"><Info size={16} /> {job.salaryRange}</div>
                </div>
                <div style={{ marginBottom: '24px' }}>
                    <h4 className="serif-font" style={{ fontSize: '18px', marginBottom: '8px' }}>Description</h4>
                    <p style={{ lineHeight: '1.6', color: 'rgba(17,17,17,0.8)', whiteSpace: 'pre-wrap' }}>{job.description}</p>
                </div>
                <div style={{ marginBottom: '32px' }}>
                    <h4 className="serif-font" style={{ fontSize: '18px', marginBottom: '8px' }}>Required Skills</h4>
                    <div className="skills-list">
                        {job.skills && job.skills.map(skill => (
                            <span key={skill} className="skill-tag">{skill}</span>
                        ))}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="primary" onClick={() => window.open(job.applyUrl, '_blank')} style={{ flex: 1 }}>
                        Apply on {job.source}
                    </button>
                    <button className="secondary" onClick={onClose}>Close</button>
                </div>
            </div>
        </div>
    );
};

const JobCard = ({ job, onView, onSave, isSaved, score, status, onStatusChange }) => (
    <div className="card job-card">
        <div>
            <div className="job-card-header">
                <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <div className="source-badge">{job.source}</div>
                        {status !== 'Not Applied' && (
                            <div className={`source-badge ${getStatusClass(status)}`} style={{ fontSize: '10px' }}>{status}</div>
                        )}
                        {score !== undefined && (
                            <div className={`score-badge ${getScoreClass(score)}`}>
                                {score}%
                            </div>
                        )}
                    </div>
                    <h3 className="serif-font" style={{ fontSize: '19px', margin: '6px 0 2px' }}>{job.title}</h3>
                    <div style={{ fontWeight: 600, color: 'var(--accent-color)', fontSize: '15px' }}>{job.company}</div>
                </div>
                <div className="posted-date">{job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo}d ago`}</div>
            </div>
            <div className="job-meta" style={{ marginTop: '12px' }}>
                <div className="job-meta-item"><MapPin size={14} /> {job.location}</div>
                <div className="job-meta-item"><Clock size={14} /> {job.mode}</div>
                <div className="job-meta-item"><Briefcase size={14} /> {job.experience}</div>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'rgba(17,17,17,0.7)', marginTop: '8px' }}>
                {job.salaryRange}
            </div>
            <div className="status-selector">
                {['Not Applied', 'Applied', 'Rejected', 'Selected'].map(s => (
                    <button
                        key={s}
                        className={`status-btn ${status === s ? `active ${s.toLowerCase().replace(' ', '-')}` : ''}`}
                        onClick={() => onStatusChange(job, s)}
                    >
                        {s}
                    </button>
                ))}
            </div>
        </div>
        <div className="job-footer">
            <button className="secondary" style={{ flex: 1, padding: '6px 0', fontSize: '13px' }} onClick={() => onView(job)}>
                <Eye size={14} /> View
            </button>
            <button className="secondary" style={{ flex: 1, padding: '6px 0', fontSize: '13px' }} onClick={() => onSave(job)}>
                <Bookmark size={14} fill={isSaved ? 'var(--accent-color)' : 'none'} style={{ color: isSaved ? 'var(--accent-color)' : 'currentColor' }} />
                {isSaved ? 'Saved' : 'Save'}
            </button>
            <button className="primary" style={{ flex: 1, padding: '6px 0', fontSize: '13px' }} onClick={() => window.open(job.applyUrl, '_blank')}>
                Apply
            </button>
        </div>
    </div>
);

const FilterBar = ({ filters, setFilters, showOnlyMatches, setShowOnlyMatches, hasPrefs }) => (
    <div className="filter-bar">
        {hasPrefs && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: '12px', borderRight: '1px solid rgba(0,0,0,0.05)', marginRight: '4px' }}>
                <label className="toggle-switch">
                    <input type="checkbox" checked={showOnlyMatches} onChange={e => setShowOnlyMatches(e.target.checked)} />
                    <span className="toggle-slider"></span>
                </label>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Show Matches</span>
            </div>
        )}
        <div className="filter-group" style={{ flex: '1 1 180px' }}>
            <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'rgba(0,0,0,0.3)' }} />
                <input
                    type="text"
                    placeholder="Search title..."
                    className="filter-input"
                    style={{ paddingLeft: '32px', width: '100%' }}
                    value={filters.search}
                    onChange={e => setFilters({ ...filters, search: e.target.value })}
                />
            </div>
        </div>
        <select className="filter-select" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="All">All Status</option>
            <option value="Not Applied">Not Applied</option>
            <option value="Applied">Applied</option>
            <option value="Rejected">Rejected</option>
            <option value="Selected">Selected</option>
        </select>
        <select className="filter-select" value={filters.location} onChange={e => setFilters({ ...filters, location: e.target.value })}>
            <option value="All">All Locations</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Pune">Pune</option>
            <option value="Chennai">Chennai</option>
            <option value="Remote">Remote</option>
        </select>
        <select className="filter-select" value={filters.experience} onChange={e => setFilters({ ...filters, experience: e.target.value })}>
            <option value="All">Experience</option>
            <option value="Fresher">Fresher</option>
            <option value="1-3">1-3 Years</option>
        </select>
        <select className="filter-select" value={filters.sort} onChange={e => setFilters({ ...filters, sort: e.target.value })} style={{ backgroundColor: 'rgba(139, 0, 0, 0.03)', fontWeight: 600 }}>
            <option value="Latest">Sort: Latest</option>
            <option value="Score">Sort: Score</option>
            <option value="Salary">Sort: Salary</option>
        </select>
    </div>
);

/* --- Pages --- */

const Dashboard = ({ jobs = [], savedJobs = [], preferences, jobStatuses = {}, onSave, onView, onStatusChange }) => {
    const [filters, setFilters] = useState({ search: '', location: 'All', mode: 'All', experience: 'All', status: 'All', sort: 'Latest' });
    const [showOnlyMatches, setShowOnlyMatches] = useState(false);
    const navigate = useNavigate();

    const filteredJobs = useMemo(() => {
        let result = jobs.map(job => ({
            ...job,
            matchScore: calculateMatchScore(job, preferences),
            currentStatus: jobStatuses[job.id] || 'Not Applied'
        }));
        result = result.filter(j => {
            const matchesSearch = j.title.toLowerCase().includes(filters.search.toLowerCase()) || j.company.toLowerCase().includes(filters.search.toLowerCase());
            const matchesLoc = filters.location === 'All' || j.location.includes(filters.location);
            const matchesThreshold = !showOnlyMatches || j.matchScore >= (preferences?.minMatchScore || 40);
            const matchesStatus = filters.status === 'All' || j.currentStatus === filters.status;
            return matchesSearch && matchesLoc && matchesThreshold && matchesStatus;
        });
        if (filters.sort === 'Latest') result.sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
        else if (filters.sort === 'Score') result.sort((a, b) => b.matchScore - a.matchScore);
        else if (filters.sort === 'Salary') {
            const getS = (s) => (s ? (parseInt(s.match(/(\d+)/)?.[1] || 0)) : 0);
            result.sort((a, b) => getS(b.salaryRange) - getS(a.salaryRange));
        }
        return result;
    }, [jobs, filters, preferences, showOnlyMatches, jobStatuses]);

    return (
        <div style={{ width: '100%' }}>
            {!preferences && (
                <div className="banner">
                    <div><strong>Personalization Ready</strong><br /><span style={{ fontSize: '14px', opacity: 0.7 }}>Set preferences for matching.</span></div>
                    <button className="primary" onClick={() => navigate('/settings')}>Settings</button>
                </div>
            )}
            <FilterBar filters={filters} setFilters={setFilters} showOnlyMatches={showOnlyMatches} setShowOnlyMatches={setShowOnlyMatches} hasPrefs={!!preferences} />
            <div className="job-grid">
                {filteredJobs.map(job => (
                    <JobCard
                        key={job.id}
                        job={job}
                        onView={(j) => onView({ ...j, matchScore: j.matchScore, status: j.currentStatus })}
                        onSave={onSave}
                        isSaved={savedJobs.some(s => s.id === job.id)}
                        score={preferences ? job.matchScore : undefined}
                        status={job.currentStatus}
                        onStatusChange={onStatusChange}
                    />
                ))}
            </div>
        </div>
    );
};

const Saved = ({ savedJobs = [], preferences, jobStatuses = {}, onSave, onView, onStatusChange }) => (
    <div className="job-grid">
        {savedJobs.map(job => (
            <JobCard
                key={job.id} job={job}
                onView={(j) => onView({ ...j, matchScore: calculateMatchScore(j, preferences), status: jobStatuses[j.id] || 'Not Applied' })}
                onSave={onSave} isSaved={true}
                score={preferences ? calculateMatchScore(job, preferences) : undefined}
                status={jobStatuses[job.id] || 'Not Applied'}
                onStatusChange={onStatusChange}
            />
        ))}
        {savedJobs.length === 0 && <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px' }}>No saved jobs.</div>}
    </div>
);

const Settings = ({ preferences, onSavePrefs }) => {
    const locations = ["Bangalore", "Pune", "Chennai", "Gurgaon", "Mumbai", "Noida", "Remote", "Hyderabad"];
    const [form, setForm] = useState(preferences || { roleKeywords: '', preferredLocations: [], preferredMode: ['Remote', 'Hybrid', 'Onsite'], experienceLevel: 'All', skills: '', minMatchScore: 40 });

    const handleLocToggle = (loc) => {
        setForm(prev => ({ ...prev, preferredLocations: prev.preferredLocations.includes(loc) ? prev.preferredLocations.filter(l => l !== loc) : [...prev.preferredLocations, loc] }));
    };

    return (
        <div className="primary-workspace">
            <div className="card">
                <h2 className="serif-font" style={{ marginBottom: '32px' }}>Profile</h2>
                <div className="input-group">
                    <label>Target Roles</label>
                    <input type="text" value={form.roleKeywords} onChange={e => setForm({ ...form, roleKeywords: e.target.value })} placeholder="SDE, Frontend" />
                </div>
                <div className="input-group">
                    <label>Min Match Score: {form.minMatchScore}%</label>
                    <input type="range" min="0" max="100" value={form.minMatchScore} onChange={e => setForm({ ...form, minMatchScore: parseInt(e.target.value) })} />
                </div>
                <div className="input-group">
                    <label>Locations</label>
                    <div className="multi-select">
                        {locations.map(loc => (
                            <label key={loc} className="checkbox-item">
                                <input type="checkbox" checked={form.preferredLocations.includes(loc)} onChange={() => handleLocToggle(loc)} /> {loc}
                            </label>
                        ))}
                    </div>
                </div>
                <button className="primary" onClick={() => onSavePrefs(form)} style={{ marginTop: '24px' }}>Save Profile</button>
            </div>
        </div>
    );
};

const Digest = ({ jobs = [], preferences, statusUpdates = [] }) => {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const digestKey = getTodayKey();
    const [digest, setDigest] = useState(() => {
        try {
            const local = localStorage.getItem(digestKey);
            return local ? JSON.parse(local) : null;
        } catch (e) { return null; }
    });

    const generateDigest = () => {
        if (!preferences) return;
        const scored = jobs.map(job => ({ ...job, matchScore: calculateMatchScore(job, preferences) })).filter(j => j.matchScore > 0);
        scored.sort((a, b) => b.matchScore - a.matchScore || a.postedDaysAgo - b.postedDaysAgo);
        const top10 = scored.slice(0, 10);
        setDigest(top10);
        localStorage.setItem(digestKey, JSON.stringify(top10));
    };

    if (!preferences) return <div className="card" style={{ textAlign: 'center', padding: '100px' }}>Set preferences first.</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {!digest ? (
                <div className="card" style={{ textAlign: 'center', padding: '100px' }}>
                    <button className="primary" onClick={generateDigest}>Generate 9AM Digest</button>
                </div>
            ) : (
                <div className="digest-newsletter">
                    <div className="digest-header">
                        <Zap size={32} style={{ color: 'var(--accent-color)' }} />
                        <h2 className="serif-font">Top 10 For You</h2>
                        <p>{today}</p>
                    </div>
                    {digest.map((job, idx) => (
                        <div key={job.id} className="digest-item">
                            <h3 className="serif-font">{idx + 1}. {job.title}</h3>
                            <div style={{ color: 'var(--accent-color)' }}>{job.company}</div>
                            <div className={`score-badge ${getScoreClass(job.matchScore)}`}>{job.matchScore}% Match</div>
                        </div>
                    ))}
                </div>
            )}
            <div className="card">
                <h2 className="serif-font">Updates</h2>
                {statusUpdates.slice(-10).reverse().map((u, i) => (
                    <div key={i} className="update-log-item">
                        <div><strong>{u.title}</strong><br />{u.company}</div>
                        <div className={`source-badge ${getStatusClass(u.status)}`}>{u.status}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TestPage = ({ checklist = [], setChecklist }) => {
    const passed = (checklist || []).filter(t => t).length;
    const toggle = (id) => {
        const next = [...(checklist || Array(10).fill(false))];
        next[id] = !next[id];
        setChecklist(next);
    };
    return (
        <div style={{ width: '100%', maxWidth: '800px', margin: '0 auto' }}>
            <div className="test-summary">
                <div>
                    <h2 className="serif-font" style={{ fontSize: '24px', marginBottom: '4px' }}>Tests Passed: {passed} / 10</h2>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>
                        {passed === 10 ? "Validation complete. Proceed to shipping." : "Resolve all issues before shipping."}
                    </p>
                </div>
                {passed === 10 ? <CheckCircle size={32} style={{ color: 'var(--success-color)' }} /> : <AlertTriangle size={32} style={{ color: '#D4A373' }} />}
            </div>

            <div className="test-checklist">
                {testCriteria.map(item => (
                    <div key={item.id} className={`test-item ${checklist[item.id] ? 'checked' : ''}`} onClick={() => toggle(item.id)}>
                        <input type="checkbox" checked={!!checklist[item.id]} readOnly style={{ width: '20px', height: '20px' }} />
                        <label>
                            {item.text}
                            <span className="test-tooltip" title={item.hint}><CircleHelp size={14} /></span>
                        </label>
                    </div>
                ))}
            </div>
            <div style={{ marginTop: '40px', textAlign: 'center' }}>
                <button className="secondary" onClick={() => setChecklist(Array(10).fill(false))}>
                    <RefreshCw size={16} /> Reset Test Status
                </button>
            </div>
        </div>
    );
};

const ProofPage = ({ links, setLinks, steps, checklistPassed }) => {
    const handleCopy = () => {
        const text = `Job Notification Tracker — Final Submission\n\nLovable Project:\n${links.lovable}\n\nGitHub Repository:\n${links.github}\n\nLive Deployment:\n${links.deployment}\n\nCore Features:\n- Intelligent match scoring\n- Daily digest simulation\n- Status tracking\n- Test checklist enforced`;
        navigator.clipboard.writeText(text);
        alert("Submission copied to clipboard.");
    };

    const isValid = (url) => {
        try { new URL(url); return true; } catch (e) { return false; }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="card">
                <h2 className="serif-font" style={{ marginBottom: '24px' }}>Project 1 — Job Notification Tracker</h2>
                <div style={{ marginBottom: '40px' }}>
                    <h3 style={{ fontSize: '18px', marginBottom: '16px', opacity: 0.6 }}>A) Step Completion Summary</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {steps.map((s, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                                {s.done ? <CheckCircle size={14} style={{ color: 'var(--success-color)' }} /> : <div style={{ width: '14px', height: '14px', border: '1px solid rgba(0,0,0,0.2)', borderRadius: '50%' }} />}
                                <span style={{ opacity: s.done ? 1 : 0.5 }}>{s.name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ marginBottom: '40px' }}>
                    <h3 style={{ fontSize: '18px', marginBottom: '16px', opacity: 0.6 }}>B) Artifact Collection</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="input-group">
                            <label style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lovable Project Link</label>
                            <input type="text" value={links.lovable} onChange={e => setLinks({ ...links, lovable: e.target.value })} placeholder="https://lovable.dev/..." />
                            {links.lovable && !isValid(links.lovable) && <small style={{ color: 'var(--accent-color)' }}>Invalid URL</small>}
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>GitHub Repository Link</label>
                            <input type="text" value={links.github} onChange={e => setLinks({ ...links, github: e.target.value })} placeholder="https://github.com/..." />
                            {links.github && !isValid(links.github) && <small style={{ color: 'var(--accent-color)' }}>Invalid URL</small>}
                        </div>
                        <div className="input-group">
                            <label style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Deployed URL</label>
                            <input type="text" value={links.deployment} onChange={e => setLinks({ ...links, deployment: e.target.value })} placeholder="https://...vercel.app" />
                            {links.deployment && !isValid(links.deployment) && <small style={{ color: 'var(--accent-color)' }}>Invalid URL</small>}
                        </div>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '24px', textAlign: 'right' }}>
                    <button className="primary" onClick={handleCopy} disabled={!links.lovable || !links.github || !links.deployment}>
                        <Copy size={16} /> Copy Final Submission
                    </button>
                </div>
            </div>
        </div>
    );
};

const ShipPage = ({ allPassed, linksProvided, isShipped, onShip }) => {
    if (isShipped) {
        return (
            <div className="card ship-success">
                <CheckCircle size={80} style={{ color: 'var(--success-color)', marginBottom: '32px' }} />
                <h1 className="serif-font" style={{ fontSize: '48px', marginBottom: '16px' }}>Project 1 Shipped Successfully.</h1>
                <p style={{ fontSize: '18px', color: 'rgba(17,17,17,0.6)' }}>Your precision job tracker is now marked as deployed.</p>
            </div>
        );
    }

    if (!allPassed || !linksProvided) {
        return (
            <div className="card locked-container">
                <Lock size={64} style={{ color: 'rgba(0,0,0,0.1)', marginBottom: '24px' }} />
                <h2 className="serif-font" style={{ fontSize: '32px', marginBottom: '12px' }}>Shipment Locked</h2>
                <p style={{ color: 'rgba(17,17,17,0.6)', maxWidth: '400px', margin: '0 auto 32px' }}>
                    You must pass all 10 validation tests and provide all 3 artifact links before you can ship this project.
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                    <NavLink to="/jt/07-test" className="secondary" style={{ textDecoration: 'none' }}>Verify Tests</NavLink>
                    <NavLink to="/jt/proof" className="secondary" style={{ textDecoration: 'none' }}>Add Artifacts</NavLink>
                </div>
            </div>
        );
    }

    return (
        <div className="card ship-success">
            <Rocket size={80} style={{ color: 'var(--accent-color)', marginBottom: '32px' }} />
            <h1 className="serif-font" style={{ fontSize: '48px', marginBottom: '16px' }}>Ready for Launch.</h1>
            <p style={{ fontSize: '18px', color: 'rgba(17,17,17,0.6)', marginBottom: '48px' }}>
                All systems validated. Your precision job tracker is ready for deployment.
            </p>
            <button className="primary" style={{ padding: '16px 64px', fontSize: '18px' }} onClick={onShip}>
                Launch System
            </button>
        </div>
    );
};

const Layout = ({ children, title, subtitle, stepNum = 6, status = 'Not Started' }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const getStatusColor = () => {
        if (status === 'Shipped') return 'var(--success-color)';
        if (status === 'In Progress') return 'var(--warning-color)';
        return 'rgba(0,0,0,0.4)';
    };

    return (
        <div className="app-container">
            <header className="top-bar">
                <div className="serif-font" style={{ fontWeight: 700 }}>KodNest Premium</div>
                <button className="mobile-nav-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}><Menu /></button>
                <nav className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
                    <NavLink to="/dashboard" className="nav-link">Dashboard</NavLink>
                    <NavLink to="/saved" className="nav-link">Saved</NavLink>
                    <NavLink to="/digest" className="nav-link">Digest</NavLink>
                    <NavLink to="/settings" className="nav-link">Settings</NavLink>
                    <NavLink to="/jt/proof" className="nav-link">Proof</NavLink>
                    <NavLink to="/jt/07-test" className="nav-link">Test</NavLink>
                    <NavLink to="/jt/08-ship" className="nav-link">Ship</NavLink>
                </nav>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="badge" style={{ backgroundColor: getStatusColor(), color: '#FFF' }}>{status}</div>
                    <div className="status-badge-container">Step {stepNum}/8</div>
                </div>
            </header>
            <main className="main-layout" style={{ padding: '40px' }}>
                {title && <div style={{ marginBottom: '32px' }}><h1 className="serif-font">{title}</h1><p>{subtitle}</p></div>}
                {children}
            </main>
        </div>
    );
};

const App = () => {
    const getL = (key, def) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
    const [savedJobs, setSavedJobs] = useState(() => getL('saved_jobs', []));
    const [preferences, setPreferences] = useState(() => getL('jobTrackerPreferences', null));
    const [jobStatuses, setJobStatuses] = useState(() => getL('jobTrackerStatus', {}));
    const [statusUpdates, setStatusUpdates] = useState(() => getL('jobTrackerStatusUpdates', []));
    const [testChecklist, setTestChecklist] = useState(() => {
        const v = getL('jobTrackerTestChecklist', Array(10).fill(false));
        return Array.isArray(v) && v.length === 10 ? v : Array(10).fill(false);
    });
    const [selectedJob, setSelectedJob] = useState(null);

    const [proofLinks, setProofLinks] = useState(() => getL('jt_final_submission', { lovable: '', github: '', deployment: '' }));
    const [isShipped, setIsShipped] = useState(() => getL('jt_project_shipped', false));

    useEffect(() => localStorage.setItem('saved_jobs', JSON.stringify(savedJobs)), [savedJobs]);
    useEffect(() => localStorage.setItem('jobTrackerStatus', JSON.stringify(jobStatuses)), [jobStatuses]);
    useEffect(() => localStorage.setItem('jobTrackerStatusUpdates', JSON.stringify(statusUpdates)), [statusUpdates]);
    useEffect(() => localStorage.setItem('jobTrackerTestChecklist', JSON.stringify(testChecklist)), [testChecklist]);
    useEffect(() => localStorage.setItem('jt_final_submission', JSON.stringify(proofLinks)), [proofLinks]);
    useEffect(() => localStorage.setItem('jt_project_shipped', JSON.stringify(isShipped)), [isShipped]);

    const handleStatusChange = (job, status) => {
        setJobStatuses(p => ({ ...p, [job.id]: status }));
        setStatusUpdates(p => [...p, { title: job.title, company: job.company, status }]);
    };

    const allTestsPassed = testChecklist.every(t => t);
    const linksProvided = proofLinks.lovable && proofLinks.github && proofLinks.deployment;

    const steps = [
        { name: 'Landing Page', done: true },
        { name: 'Pulse Dashboard', done: true },
        { name: 'Curated Roles', done: savedJobs.length > 0 },
        { name: '9AM Digest', done: !!getL(getTodayKey(), null) },
        { name: 'Engine Settings', done: !!preferences },
        { name: 'Artifact Collection', done: linksProvided },
        { name: 'Validation Checklist', done: allTestsPassed },
        { name: 'Shipment Ready', done: isShipped }
    ];

    const projectStatus = isShipped ? 'Shipped' : (allTestsPassed && linksProvided ? 'In Progress' : 'In Progress');
    // Actually let's be more specific:
    const getOverallStatus = () => {
        if (isShipped) return 'Shipped';
        if (allTestsPassed || linksProvided || preferences || savedJobs.length > 0) return 'In Progress';
        return 'Not Started';
    };
    const currentStatus = getOverallStatus();

    return (
        <Router>
            <Routes>
                <Route path="/" element={<Layout title="Welcome" stepNum={1} status={currentStatus}><div className="card">Precision Job Discovery.</div></Layout>} />
                <Route path="/dashboard" element={<Layout title="Pulse" stepNum={2} status={currentStatus}><Dashboard jobs={jobsData} savedJobs={savedJobs} preferences={preferences} jobStatuses={jobStatuses} onSave={j => setSavedJobs(p => p.find(s => s.id === j.id) ? p.filter(s => s.id !== j.id) : [...p, j])} onView={setSelectedJob} onStatusChange={handleStatusChange} /></Layout>} />
                <Route path="/saved" element={<Layout title="Curated" stepNum={3} status={currentStatus}><Saved savedJobs={savedJobs} preferences={preferences} jobStatuses={jobStatuses} onSave={j => setSavedJobs(p => p.filter(s => s.id !== j.id))} onView={setSelectedJob} onStatusChange={handleStatusChange} /></Layout>} />
                <Route path="/digest" element={<Layout title="Digest" stepNum={4} status={currentStatus}><Digest jobs={jobsData} preferences={preferences} statusUpdates={statusUpdates} /></Layout>} />
                <Route path="/settings" element={<Layout title="Engine" stepNum={5} status={currentStatus}><Settings preferences={preferences} onSavePrefs={p => { setPreferences(p); localStorage.setItem('jobTrackerPreferences', JSON.stringify(p)); }} /></Layout>} />
                <Route path="/jt/proof" element={<Layout title="Proof" stepNum={6} status={currentStatus}><ProofPage links={proofLinks} setLinks={setProofLinks} steps={steps} checklistPassed={allTestsPassed} /></Layout>} />
                <Route path="/jt/07-test" element={<Layout title="Test" stepNum={7} status={currentStatus}><TestPage checklist={testChecklist} setChecklist={setTestChecklist} /></Layout>} />
                <Route path="/jt/08-ship" element={<Layout title="Ship" stepNum={8} status={currentStatus}><ShipPage allPassed={allTestsPassed} linksProvided={linksProvided} isShipped={isShipped} onShip={() => setIsShipped(true)} /></Layout>} />
                <Route path="/proof" element={<Layout title="Proof" stepNum={6} status={currentStatus}><ProofPage links={proofLinks} setLinks={setProofLinks} steps={steps} checklistPassed={allTestsPassed} /></Layout>} />
            </Routes>
            <JobModal job={selectedJob} score={selectedJob?.matchScore} status={selectedJob ? (jobStatuses[selectedJob.id] || 'Not Applied') : 'Not Applied'} onClose={() => setSelectedJob(null)} />
        </Router>
    );
};

export default App;
