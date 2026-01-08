import React, { useState, useEffect } from 'react';
import { Link, Clock, Copy, Plus, Trash2, ExternalLink, Activity, Tag, Globe, Check } from 'lucide-react';
import './App.css';

// Enterprise-grade styling updates
const THEME = {
    bg: '#f4f5f7',
    white: '#ffffff',
    primary: '#4f46e5', // Indigo-600
    primaryDark: '#4338ca',
    textMain: '#0f172a', // Slate-900
    textSec: '#64748b', // Slate-500
    border: '#e2e8f0',
    danger: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b'
};

const SmartShare = () => {
    const [links, setLinks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ targetUrl: '', label: '', expiryMinutes: '60' });
    const [copied, setCopied] = useState(null);

    useEffect(() => {
        fetchLinks();
    }, []);

    const fetchLinks = async () => {
        try {
            const res = await fetch('/api/links/list');
            const data = await res.json();
            if (Array.isArray(data)) setLinks(data);
        } catch (e) {
            console.error(e);
        }
    };

    const createLink = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/links/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    targetUrl: form.targetUrl,
                    label: form.label,
                    expiryMinutes: form.expiryMinutes === 'never' ? null : parseInt(form.expiryMinutes)
                })
            });
            await res.json();
            setForm({ targetUrl: '', label: '', expiryMinutes: '60' });
            fetchLinks();
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    const deleteLink = async (id) => {
        if (!confirm('Are you sure you want to deactivate this link?')) return;
        try {
            await fetch('/api/links/toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, active: false })
            });
            fetchLinks();
        } catch (e) { console.error(e); }
    };

    const copyToClipboard = (id) => {
        const fullUrl = `${window.location.origin}/s/${id}`;
        navigator.clipboard.writeText(fullUrl);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    const formatExpiry = (expires, active) => {
        if (!active) return { text: 'Deactivated', color: THEME.textSec };
        if (!expires) return { text: 'Never Expires', color: THEME.success };

        const date = new Date(expires);
        const now = new Date();
        const isExpired = date < now;

        return {
            text: isExpired ? 'Expired' : `Expires ${date.toLocaleString()}`,
            color: isExpired ? THEME.danger : THEME.textSec,
            isExpired
        };
    };

    const activeCount = links.filter(l => {
        const status = formatExpiry(l.expires, l.active);
        return l.active && !status.isExpired;
    }).length;

    return (
        <div className="smart-share-container" style={{ display: 'flex', flexDirection: 'column', height: '90vh', gap: 24, fontFamily: "'Inter', sans-serif" }}>

            {/* Professional Header - Dark Slate */}
            <div style={{ background: '#1e293b', borderRadius: 16, padding: '2rem 2.5rem', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 14, letterSpacing: '-0.025em' }}>
                        <Link size={28} strokeWidth={2.5} color="#818cf8" /> Smart Share Protocol
                    </h1>
                    <p style={{ margin: '8px 0 0 0', opacity: 0.7, fontSize: '0.95rem', maxWidth: 600, fontWeight: 400 }}>
                        Enterprise-grade secure file sharing with automated expiration and access tracking.
                    </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <div style={{ fontSize: '3rem', fontWeight: 800, lineHeight: 1, color: '#818cf8' }}>{activeCount}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.5, marginTop: 4 }}>Active Links</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: 24, flex: 1, minHeight: 0 }}>

                {/* Create Form - Clean & Minimal */}
                <div style={{ background: THEME.white, borderRadius: 16, padding: '2rem', border: `1px solid ${THEME.border}`, height: 'fit-content', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: 10, color: THEME.textMain, fontWeight: 700 }}>
                        <Plus size={20} color={THEME.primary} /> Create New Link
                    </h2>
                    <form onSubmit={createLink} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <InputGroup icon={<Tag size={16} />} label="Label">
                            <input
                                placeholder="Project X Assets"
                                value={form.label}
                                onChange={e => setForm({ ...form, label: e.target.value })}
                                style={inputStyle}
                                required
                            />
                        </InputGroup>

                        <InputGroup icon={<Globe size={16} />} label="Destination URL">
                            <input
                                placeholder="https://photos.koustubhdeodhar.in/explore"
                                value={form.targetUrl}
                                onChange={e => setForm({ ...form, targetUrl: e.target.value })}
                                style={inputStyle}
                                required
                            />
                        </InputGroup>

                        <InputGroup icon={<Clock size={16} />} label="Expiration Policy">
                            <div style={{ position: 'relative', width: '100%' }}>
                                <select
                                    value={form.expiryMinutes}
                                    onChange={e => setForm({ ...form, expiryMinutes: e.target.value })}
                                    style={{ ...inputStyle, appearance: 'none', cursor: 'pointer' }}
                                >
                                    <option value="10">10 Minutes</option>
                                    <option value="60">1 Hour</option>
                                    <option value="1440">1 Day</option>
                                    <option value="10080">1 Week</option>
                                    <option value="never">Never</option>
                                </select>
                            </div>
                        </InputGroup>

                        <button type="submit" disabled={loading} style={{
                            marginTop: 10, padding: '14px', background: THEME.textMain, color: 'white', border: 'none', borderRadius: 8,
                            fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            opacity: loading ? 0.7 : 1, transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}>
                            {loading ? <Activity className="animate-spin" /> : 'Generate Link'}
                        </button>
                    </form>
                </div>

                {/* Link List - Data Table Style */}
                <div style={{ background: THEME.white, borderRadius: 16, border: `1px solid ${THEME.border}`, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                    <div style={{ padding: '1.25rem 2rem', borderBottom: `1px solid ${THEME.border}`, background: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '1rem', margin: 0, color: THEME.textMain, fontWeight: 700 }}>Generated Links</h2>
                        <div style={{ fontSize: '0.8rem', color: THEME.textSec, background: '#f1f5f9', padding: '4px 10px', borderRadius: 20 }}>{links.length} Records</div>
                    </div>
                    <div style={{ overflowY: 'auto', padding: '0', flex: 1, background: '#f8fafc' }}>
                        {links.length === 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: THEME.textSec, gap: 16 }}>
                                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Link size={32} color="#94a3b8" />
                                </div>
                                <div style={{ fontSize: '1rem', fontWeight: 500 }}>No active shares</div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {links.map((link, idx) => {
                                    const status = formatExpiry(link.expires, link.active);
                                    return (
                                        <div key={link.id} style={{
                                            padding: '1.5rem 2rem', borderBottom: `1px solid ${THEME.border}`,
                                            background: 'white',
                                            opacity: link.active ? 1 : 0.6,
                                            display: 'flex', flexDirection: 'column', gap: 12,
                                            transition: 'background 0.2s'
                                        }} className="list-item-hover">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <div style={{ fontWeight: 600, fontSize: '1rem', color: THEME.textMain }}>{link.label}</div>
                                                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: status.isExpired || !link.active ? THEME.danger : THEME.success, background: status.isExpired || !link.active ? '#fef2f2' : '#f0fdf4', padding: '4px 8px', borderRadius: 6 }}>
                                                    {status.text}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: THEME.textSec }}>
                                                <div style={{ display: 'flex', gap: 16 }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Activity size={14} /> {link.views} views</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Clock size={14} /> {formatExpiry(link.expires, true).text}</div>
                                                </div>
                                                <div style={{ fontFamily: 'monospace', color: THEME.textMain }}>/s/{link.id}</div>
                                            </div>

                                            <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                                                <button onClick={() => copyToClipboard(link.id)} style={actionBtnStyle}>
                                                    {copied === link.id ? <Check size={14} color={THEME.success} /> : <Copy size={14} />} Copy Link
                                                </button>
                                                <a href={link.targetUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                                                    <button style={actionBtnStyle}>
                                                        <ExternalLink size={14} /> Visit
                                                    </button>
                                                </a>
                                                <div style={{ flex: 1 }}></div>
                                                <button onClick={() => deleteLink(link.id)} style={{ ...actionBtnStyle, color: THEME.danger, border: '1px solid #fee2e2', background: '#fef2f2' }}>
                                                    <Trash2 size={14} /> Deactivate
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const InputGroup = ({ icon, label, children }) => (
    <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8, color: THEME.textSec, display: 'flex', alignItems: 'center', gap: 8 }}>
            {icon} {label}
        </label>
        {children}
    </div>
);

const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 8, border: `1px solid ${THEME.border}`,
    fontSize: '0.95rem', outline: 'none', transition: 'all 0.2s',
    background: 'white', color: THEME.textMain,
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
};

const actionBtnStyle = {
    padding: '8px 12px', background: 'white', border: `1px solid ${THEME.border}`, borderRadius: 6,
    fontSize: '0.8rem', fontWeight: 500, color: THEME.textMain, cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 6, transition: 'all 0.1s'
};

export default SmartShare;
