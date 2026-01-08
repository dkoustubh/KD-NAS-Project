import React, { useState, useEffect } from 'react';
import {
    Folder, File, Upload, Trash2, Clock, Star,
    Search, Grid, List as ListIcon, MoreVertical,
    ChevronDown, ChevronRight, HardDrive, Layout,
    Image as ImageIcon,
    Settings,
    Bell
} from 'lucide-react';
import './App.css';

// DockSync Theme
const THEME = {
    sidebarBg: '#1e1e2f',
    sidebarText: '#a0a0b0',
    sidebarActive: '#4f46e5',
    secondaryBg: '#ffffff',
    mainBg: '#f3f4f6',
    textMain: '#111827',
    textSec: '#6b7280',
    border: '#e5e7eb',
    accent: '#6366f1'
};

const CloudSync = () => {
    const [path, setPath] = useState('/');
    const [files, setFiles] = useState([]);
    const [viewMode, setViewMode] = useState('list'); // Default to list view for files
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [storage, setStorage] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchFiles();
        fetchStorage();
    }, [path]);

    const fetchStorage = async () => {
        try {
            const res = await fetch('/api/storage');
            const data = await res.json();
            if (data && data[0]) setStorage(data[0]);
        } catch (e) { console.error(e); }
    };

    const fetchFiles = async () => {
        try {
            const res = await fetch(`/api/files/list?path=${encodeURIComponent(path)}&t=${Date.now()}`);
            const data = await res.json();
            if (Array.isArray(data)) setFiles(data);
        } catch (e) { console.error(e); }
    };

    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', path);
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/files/upload', true);
        xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
            setUploading(false);
            fetchFiles();
            fetchStorage();
        };
        xhr.send(formData);
    };

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024, sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const filteredFiles = files.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()));

    // Separate folders and files for the layout
    const folders = filteredFiles.filter(f => f.type === 'folder');
    const justFiles = filteredFiles.filter(f => f.type !== 'folder');

    return (
        <div style={{ display: 'flex', flex: 1, width: '100%', boxSizing: 'border-box', height: '85vh', fontFamily: "'Inter', sans-serif", borderRadius: 24, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>

            {/* COLUMN 1: NAVIGATION RAIL (Dark) */}
            <div style={{ width: 80, background: THEME.sidebarBg, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', zIndex: 20 }}>
                <div style={{ marginBottom: 40, width: 40, height: 40, background: THEME.accent, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <HardDrive size={24} color="white" />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
                    <NavIcon icon={<Layout size={24} />} active />
                    <NavIcon icon={<Folder size={24} />} />
                    <NavIcon icon={<Star size={24} />} />
                    <NavIcon icon={<Clock size={24} />} />
                    <NavIcon icon={<Trash2 size={24} />} />
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <NavIcon icon={<Settings size={24} />} />
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#374151', overflow: 'hidden' }}>
                        {/* Avatar Placeholder */}
                        <img src={`https://ui-avatars.com/api/?name=Admin&background=random`} alt="User" style={{ width: '100%', height: '100%' }} />
                    </div>
                </div>
            </div>

            {/* COLUMN 2: SECONDARY SIDEBAR (Light, Folder Tree) */}
            <div style={{ width: 240, background: THEME.secondaryBg, borderRight: `1px solid ${THEME.border}`, padding: '24px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: THEME.textMain, marginBottom: 32, letterSpacing: '-0.02em' }}>DockSync</div>

                <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 16, letterSpacing: '0.05em' }}>Storage Locations</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <TreeItem label="My Cloud" active />
                        <TreeItem label="Shared Files" />
                        <TreeItem label="Downloads" />
                        <TreeItem label="Media Library" />
                    </div>
                </div>

                {/* Storage Meter */}
                {storage && (
                    <div style={{ marginTop: 'auto', background: '#f8fafc', padding: 16, borderRadius: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                            <div style={{ padding: 8, background: '#e0e7ff', borderRadius: 8, color: THEME.accent }}><HardDrive size={16} /></div>
                            <div>
                                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: THEME.textMain }}>{Math.round(storage.use)}% Used</div>
                                <div style={{ fontSize: '0.7rem', color: THEME.textSec }}>{formatSize(storage.used)} of {formatSize(storage.size)}</div>
                            </div>
                        </div>
                        <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                            <div style={{ width: `${storage.use}%`, height: '100%', background: THEME.accent }} />
                        </div>
                    </div>
                )}
            </div>

            {/* COLUMN 3: MAIN CONTENT */}
            <div style={{ flex: 1, background: THEME.mainBg, padding: '32px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                    <div style={{ position: 'relative', width: 400 }}>
                        <Search size={20} style={{ position: 'absolute', left: 16, top: 14, color: '#9ca3af' }} />
                        <input
                            placeholder="Search your files..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%', padding: '14px 16px 14px 48px', borderRadius: 16, border: 'none',
                                background: 'white', fontSize: '0.95rem', outline: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <button style={{ padding: 12, background: 'white', borderRadius: 12, border: 'none', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <Bell size={20} color={THEME.textSec} />
                        </button>
                        <label style={{
                            background: THEME.accent, color: 'white', padding: '12px 24px', borderRadius: 14,
                            fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
                            boxShadow: '0 10px 15px -3px rgba(99, 102, 241, 0.4)'
                        }}>
                            <Upload size={18} /> Upload New
                            <input type="file" hidden onChange={handleUpload} />
                        </label>
                    </div>
                </div>

                {uploading && (
                    <div style={{ background: '#3b82f6', color: 'white', padding: '12px 20px', borderRadius: 12, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 500 }}>Uploading... {progress}%</span>
                        <div style={{ width: 200, height: 6, background: 'rgba(255,255,255,0.3)', borderRadius: 3 }}>
                            <div style={{ width: `${progress}%`, height: '100%', background: 'white', borderRadius: 3 }} />
                        </div>
                    </div>
                )}

                {/* Content Scroll Area */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: 8 }}>

                    {/* Path / Breadcrumbs */}
                    <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.2rem', fontWeight: 700, color: THEME.textMain }}>
                        <span onClick={() => setPath('/')} style={{ cursor: 'pointer', opacity: path === '/' ? 1 : 0.5 }}>My Cloud</span>
                        {path !== '/' && path.split('/').filter(Boolean).map((p, i, arr) => (
                            <React.Fragment key={i}>
                                <ChevronRight size={20} color="#d1d5db" />
                                <span
                                    onClick={() => setPath('/' + arr.slice(0, i + 1).join('/'))}
                                    style={{ cursor: 'pointer', opacity: i === arr.length - 1 ? 1 : 0.5 }}
                                >
                                    {p}
                                </span>
                            </React.Fragment>
                        ))}
                    </div>

                    {/* FOLDERS GRID */}
                    {folders.length > 0 && (
                        <div style={{ marginBottom: 32 }}>
                            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: THEME.textSec, marginBottom: 16 }}>Folders</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 20 }}>
                                {folders.map(folder => (
                                    <div
                                        key={folder.name}
                                        onClick={() => setPath(path + (path === '/' ? '' : '/') + folder.name)}
                                        className="folder-card"
                                        style={{
                                            background: 'white', padding: 20, borderRadius: 20, cursor: 'pointer',
                                            display: 'flex', flexDirection: 'column', gap: 12, border: `1px solid transparent`,
                                            transition: 'all 0.2s', boxShadow: '0 4px 6px -2px rgba(0,0,0,0.03)'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Folder size={40} fill="#6366f1" color="#6366f1" />
                                            <MoreVertical size={16} color="#d1d5db" />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '1rem', color: THEME.textMain }}>{folder.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>12 items</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* FILES LIST */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: THEME.textSec }}>Recent Files</div>
                            <div style={{ display: 'flex', gap: 4, background: 'white', padding: 4, borderRadius: 8 }}>
                                <button onClick={() => setViewMode('list')} style={{ border: 'none', background: viewMode === 'list' ? '#f3f4f6' : 'white', padding: 6, borderRadius: 6, cursor: 'pointer' }}><ListIcon size={16} /></button>
                                <button onClick={() => setViewMode('grid')} style={{ border: 'none', background: viewMode === 'grid' ? '#f3f4f6' : 'white', padding: 6, borderRadius: 6, cursor: 'pointer' }}><Grid size={16} /></button>
                            </div>
                        </div>

                        <div style={{ background: 'white', borderRadius: 20, padding: 8, boxShadow: '0 4px 6px -2px rgba(0,0,0,0.03)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '50px 2fr 1fr 1fr 50px', padding: '16px 24px', fontSize: '0.85rem', fontWeight: 600, color: '#9ca3af', borderBottom: '1px solid #f3f4f6' }}>
                                <div>Type</div>
                                <div>Name</div>
                                <div>Size</div>
                                <div>Modified</div>
                                <div>Action</div>
                            </div>
                            {justFiles.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>No files found in this folder.</div>}
                            {justFiles.map(file => (
                                <div key={file.name} className="dock-file-row" style={{ display: 'grid', gridTemplateColumns: '50px 2fr 1fr 1fr 50px', padding: '16px 24px', alignItems: 'center', borderBottom: '1px solid #f9fafb', fontSize: '0.9rem' }}>
                                    <div style={{ width: 32, height: 32, background: '#f3f4f6', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <File size={16} color="#4b5563" />
                                    </div>
                                    <div style={{ fontWeight: 500, color: '#374151' }}>{file.name}</div>
                                    <div style={{ color: '#9ca3af' }}>{formatSize(file.size)}</div>
                                    <div style={{ color: '#9ca3af' }}>Today</div>
                                    <button style={{ border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'right' }}>
                                        <MoreVertical size={16} color="#d1d5db" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const NavIcon = ({ icon, active }) => (
    <div style={{
        width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', transition: 'all 0.2s',
        background: active ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
        color: active ? '#818cf8' : '#6b7280'
    }}>
        {icon}
    </div>
);

const TreeItem = ({ label, active }) => (
    <div style={{
        padding: '10px 16px', borderRadius: 10, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500,
        color: active ? THEME.textMain : '#6b7280', background: active ? '#f3f4f6' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
    }}>
        {label}
        {active && <div style={{ width: 6, height: 6, borderRadius: '50%', background: THEME.accent }} />}
    </div>
);

export default CloudSync;
