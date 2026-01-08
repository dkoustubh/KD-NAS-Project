import React, { useState, useEffect } from 'react';
import CloudSync from './CloudSync';
import './App.css';

import {
  Activity,
  HardDrive,
  Cpu,
  Zap,
  Wifi,
  Server,
  LayoutDashboard,
  Image as ImageIcon,
  Folder,
  Settings,
  MapPin,
  Smartphone,
  CheckCircle,
  Database,
  ArrowDown,
  ArrowUp,
  UserPlus,
  Copy,
  Calendar,
  Clock,
  MoreHorizontal,
  FileText
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';



const INITIAL_STATS = {
  cpu: { load: 0, speed: 0, cores: 2 },
  memory: { used: 0, total: 8 * 1024 * 1024 * 1024, active: 0 },
  network: [{ iface: 'Top', rx_sec: 0, tx_sec: 0 }],
};

const COLORS = ['#4f46e5', '#e2e8f0'];

import SmartShare from './SmartShare';

function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(INITIAL_STATS);
  const [history, setHistory] = useState(new Array(20).fill({ cpu: 0, netRx: 0 }));
  const [localIP, setLocalIP] = useState(window.location.hostname);
  const [runtime, setRuntime] = useState(0);

  // Array of drives. Default to empty (none connected).
  const [storageData, setStorageData] = useState([]);

  // Sidebar State
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Geolocation State
  const [location, setLocation] = useState({ lat: 18.732475, lng: 73.834839, label: 'Pune, India (Default)' });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            label: 'Detected Location'
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
        }
      );
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);

        setHistory(prev => {
          const newPoint = {
            cpu: data.cpu.load,
            netRx: data.network[0]?.rx_sec / 1024 || 0
          };
          const newHistory = [...prev.slice(1), newPoint];
          return newHistory;
        });
      } catch (err) { }
    };

    const fetchStorage = async () => {
      try {
        const res = await fetch('/api/storage');
        const data = await res.json();

        // Filter strictly for External Drives (mounted at /Volumes/ on Mac)
        // Exclude system mounts like 'Recovery', 'VM', 'Preboot', 'Macintosh HD' (if mounted at /Volumes occasionally)
        // Usually plain /Volumes/NAME is what we want.
        const externalDrives = data.filter(d =>
          d.mount.startsWith('/Volumes/') &&
          !d.mount.includes('Recovery') &&
          !d.mount.includes('VM') &&
          !d.mount.includes('Preboot') &&
          !d.mount.includes('Update') &&
          !d.mount.includes('TimeMachine') &&
          !d.mount.includes('Macintosh') &&
          !d.mount.includes('Group') // Exclude 'Group' volumes often seen in APFS
        ).map((d) => {
          const sizeGB = d.size / (1024 * 1024 * 1024);
          const usedGB = d.used / (1024 * 1024 * 1024);
          const freeGB = (d.size - d.used) / (1024 * 1024 * 1024);

          // Use the folder name as Drive Name (e.g. "KD")
          let name = d.mount.split('/').pop();
          if (name === 'KD') name = 'Pendrive KD'; // Explicit naming for KD

          // Process breakdown if exists (convert to GB)
          let breakdown = null;
          if (d.breakdown) {
            const toGB = (b) => parseFloat((b / (1024 * 1024 * 1024)).toFixed(2));
            breakdown = {
              immich: toGB(d.breakdown.immich),
              fileshare: toGB(d.breakdown.fileshare)
            };
          }

          return {
            name: name,
            used: parseFloat(usedGB.toFixed(2)),
            free: parseFloat(freeGB.toFixed(2)),
            size: parseFloat(sizeGB.toFixed(2)),
            mount: d.mount,
            breakdown: breakdown,
            available: parseFloat(((d.available || (d.size - d.used)) / (1024 * 1024 * 1024)).toFixed(2))
          };
        });

        // Sort to ensure 'Pendrive KD' is first if it exists
        externalDrives.sort((a, b) => {
          if (a.name.includes('Pendrive KD')) return -1;
          if (b.name.includes('Pendrive KD')) return 1;
          return 0;
        });

        // Use array of drives found, or empty if none
        setStorageData(externalDrives);

      } catch (e) { }
    };

    fetchData();
    fetchStorage();
    const interval = setInterval(() => {
      fetchData();
      setRuntime(r => r + 2);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getUptime = () => {
    if (!stats || !stats.time || !stats.time.uptime) return '0h 0m';
    const uptimeSeconds = stats.time.uptime;
    const days = Math.floor(uptimeSeconds / (3600 * 24));
    const hrs = Math.floor((uptimeSeconds % (3600 * 24)) / 3600);
    const mins = Math.floor((uptimeSeconds % 3600) / 60);

    if (days > 0) return `${days}d ${hrs}h ${mins}m`;
    return `${hrs}h ${mins}m`;
  };

  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="layout">
      {/* PROFESSIONAL SIDEBAR */}
      <aside className="sidebar" style={{
        width: sidebarCollapsed ? 80 : 280,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        padding: sidebarCollapsed ? '2rem 1rem' : '2rem',
        overflow: 'hidden'
      }}>

        {/* Traffic Light Buttons */}
        <div style={{ display: 'flex', gap: 8, marginBottom: sidebarCollapsed ? 30 : 20, paddingLeft: 4 }}>
          <div className="traffic-btn" style={{ background: '#ff5f56' }} /> {/* Red */}
          <div
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="traffic-btn"
            style={{ background: '#ffbd2e', cursor: 'pointer' }}
            title="Minimize/Maximize Sidebar"
          /> {/* Yellow (Toggle) */}
          <div className="traffic-btn" style={{ background: '#27c93f' }} /> {/* Green */}
        </div>

        {/* Brand Logo - Hide on collapse */}
        <div className="brand" style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, width: '100%',
          opacity: sidebarCollapsed ? 0 : 1, transition: 'opacity 0.2s', height: sidebarCollapsed ? 0 : 'auto', overflow: 'hidden'
        }}>
          <img src="/KloudSyncLogo.png" alt="KloudSync+" style={{ width: 150, height: 'auto', objectFit: 'contain', marginBottom: 2 }} />
          <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, paddingLeft: 4 }}>by Koustubh Deodhar</div>
        </div>

        {/* Collapsed Logo Alternative */}
        {sidebarCollapsed && (
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <div style={{ width: 40, height: 40, background: '#4f46e5', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800 }}>K</div>
          </div>
        )}

        <nav style={{ marginTop: '2rem' }}>
          <NavItem active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<LayoutDashboard size={20} />} label="Overview" collapsed={sidebarCollapsed} />
          <NavItem active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={<Activity size={20} />} label="Analytics" collapsed={sidebarCollapsed} />
          <NavItem onClick={() => window.open('https://photos.koustubhdeodhar.in', '_blank')} icon={<ImageIcon size={20} />} label="Photos" collapsed={sidebarCollapsed} />
          <NavItem active={activeTab === 'apps'} onClick={() => setActiveTab('apps')} icon={<Server size={20} />} label="Services" collapsed={sidebarCollapsed} />
          <NavItem active={activeTab === 'files'} onClick={() => setActiveTab('files')} icon={<Folder size={20} />} label="DockSync Files" collapsed={sidebarCollapsed} />
          <NavItem active={activeTab === 'guest'} onClick={() => setActiveTab('guest')} icon={<UserPlus size={20} />} label="Guest Access" collapsed={sidebarCollapsed} />
        </nav>

        <div style={{ marginTop: 'auto', opacity: sidebarCollapsed ? 0 : 1, transition: 'opacity 0.2s', pointerEvents: sidebarCollapsed ? 'none' : 'auto' }}>
          <div style={{ padding: '1rem', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', borderRadius: '1rem', color: 'white', boxSizing: 'border-box', width: '100%' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ padding: 8, background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }}>
                <CheckCircle size={18} color="#4ade80" />
              </div>
              <div style={{ whiteSpace: 'nowrap' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>System Healthy</div>
                <div style={{ fontSize: '0.7rem', opacity: 0.7 }}>No Issues Found</div>
              </div>
            </div>
            <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>Uptime: {getUptime()}</div>
          </div>
        </div>
      </aside>


      {/* COMMAND CENTER MAIN CONTENT */}
      <main className="main">
        {/* TOP STATUS BAR */}
        <header className="header" style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          background: 'white',
          padding: '1rem 1.5rem',
          borderRadius: '1rem',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h1 className="title" style={{ fontSize: '1.5rem', margin: 0 }}>Command Center</h1>
            <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: 0, marginTop: '0.25rem' }}>
              Welcome, Admin
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>

            {/* DATE & TIME */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderRight: '1px solid #f1f5f9', paddingRight: '1rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>{formatTime(currentDate)}</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{formatDate(currentDate)}</div>
              </div>
              <div style={{ padding: 8, background: '#f8fafc', borderRadius: 10, color: '#6366f1' }}>
                <Calendar size={18} />
              </div>
            </div>

            {/* ONLINE STATUS */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ecfdf5', padding: '0.5rem 1rem', borderRadius: '2rem' }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 8, height: 8, background: '#10b981', borderRadius: '50%' }}></div>
                <div style={{ position: 'absolute', top: 0, left: 0, width: 8, height: 8, background: '#10b981', borderRadius: '50%', animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite' }}></div>
              </div>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#047857' }}>Online</span>
            </div>

            {/* STORAGE MINI WIDGET */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#fef3c7', padding: '0.5rem 1rem', borderRadius: '1rem', color: '#92400e' }}>
              <HardDrive size={18} />
              <div>
                {storageData.length > 0 ? (
                  <>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>{storageData[0].name}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                      {storageData[0].used.toFixed(1)}GB / {storageData[0].size.toFixed(1)}GB
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>NO DRIVES</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 500 }}>
                      Please Insert USB
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* SETTINGS */}
            <button className="btn-3d" style={{ padding: '0.5rem', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Settings size={20} />
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* 1. KEY METRICS ROW */}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
              {/* CPU */}
              <div className="card-3d" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ padding: 10, background: '#e0e7ff', borderRadius: 12, color: '#4f46e5' }}><Cpu size={20} /></div>
                  <MoreHorizontal size={20} color="#94a3b8" />
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{stats.cpu.load.toFixed(0)}%</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>CPU Load</div>
              </div>

              {/* RAM */}
              <div className="card-3d" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ padding: 10, background: '#f3e8ff', borderRadius: 12, color: '#9333ea' }}><Zap size={20} /></div>
                  <MoreHorizontal size={20} color="#94a3b8" />
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>{(stats.memory.active / 1024 ** 3).toFixed(1)} <span style={{ fontSize: '1rem' }}>GB</span></div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Memory Used</div>
              </div>

              {/* NETWORK DOWN */}
              <div className="card-3d" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ padding: 10, background: '#dcfce7', borderRadius: 12, color: '#16a34a' }}><ArrowDown size={20} /></div>

                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatBytes(stats.network[0]?.rx_sec)}/s</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Download Speed</div>
              </div>

              {/* NETWORK UP */}
              <div className="card-3d" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ padding: 10, background: '#dbeafe', borderRadius: 12, color: '#2563eb' }}><ArrowUp size={20} /></div>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatBytes(stats.network[0]?.tx_sec)}/s</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Upload Speed</div>
              </div>
            </div>

            {/* 2. MAIN SECTION: STORAGE & MAP */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: '2rem' }}>

              {/* DYNAMIC STORAGE CARDS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {storageData.length === 0 && (
                  <div className="card-3d" style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                    <HardDrive size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>No External Drives Found</div>
                    <p>Connect a USB Drive to verify storage.</p>
                  </div>
                )}

                {storageData.map((drive, idx) => (
                  <div key={idx} className="card-3d">
                    <div className="card-header">
                      <div className="stat-label">{drive.name.toUpperCase()}</div>
                      <div style={{ padding: '6px 12px', background: '#ecfdf5', borderRadius: 20, color: '#059669', fontSize: '0.8rem', fontWeight: 600 }}>
                        Status: Mounted
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: '1rem' }}>
                      <div style={{ width: 200, height: 200, position: 'relative' }}>
                        <div style={{
                          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 0
                        }}>
                          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>
                            {((drive.used / drive.size) * 100).toFixed(0)}%
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>Used</div>
                        </div>
                        <ResponsiveContainer>
                          <PieChart>
                            <Pie
                              data={drive.breakdown ? [
                                { name: 'Immich', value: drive.breakdown.immich, color: '#f97316' }, // Orange
                                { name: 'FileShare', value: drive.breakdown.fileshare, color: '#1e3a8a' }, // Dark Blue
                                { name: 'Other', value: Math.max(0, drive.used - (drive.breakdown ? (drive.breakdown.immich + drive.breakdown.fileshare) : 0)), color: '#fb923c' }, // Fallback Orange/Gray merge prevention
                                { name: 'Free', value: drive.available || drive.free || (drive.size - drive.used), color: '#4ade80' } // Green
                              ] : [
                                { name: 'Used', value: drive.used, color: '#4f46e5' },
                                { name: 'Free', value: drive.free || (drive.size - drive.used), color: '#e2e8f0' }
                              ]}
                              innerRadius={65}
                              outerRadius={80}
                              paddingAngle={2}
                              dataKey="value"
                              stroke="none"
                            >
                              {(drive.breakdown ? [
                                { color: '#f97316' },
                                { color: '#1e3a8a' },
                                { color: '#94a3b8' }, // Other
                                { color: '#4ade80' }
                              ] : [
                                { color: '#4f46e5' },
                                { color: '#e2e8f0' }
                              ]).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div style={{ flex: 1, minWidth: 200, paddingLeft: '2rem', borderLeft: '1px solid #f1f5f9' }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                          <div style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(45deg, #4f46e5, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            {drive.free} GB
                          </div>
                          <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Free Space Available</div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {(drive.breakdown ? [
                            { label: 'Immich', size: drive.breakdown.immich, color: '#f97316' },
                            { label: 'File Share', size: drive.breakdown.fileshare, color: '#1e3a8a' },
                            { label: 'Other', size: parseFloat(Math.max(0, drive.used - drive.breakdown.immich - drive.breakdown.fileshare).toFixed(2)), color: '#94a3b8' },
                            { label: 'Free', size: drive.available || drive.free, color: '#4ade80' }
                          ] : [
                            { label: 'Used', size: drive.used, color: '#4f46e5' },
                            { label: 'Free', size: drive.free, color: '#e2e8f0' }
                          ]).map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                              <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color }}></div>
                              <span style={{ color: '#64748b' }}>{item.label}</span>
                              <span style={{ fontWeight: 600, marginLeft: 'auto' }}>{item.size} GB</span>
                            </div>
                          ))}

                          {/* Stacked Bar Graph */}
                          <div style={{ marginTop: '0.5rem', width: '100%', height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                            {(drive.breakdown ? [
                              { size: drive.breakdown.immich, color: '#f97316' },
                              { size: drive.breakdown.fileshare, color: '#1e3a8a' },
                              { size: Math.max(0, drive.used - drive.breakdown.immich - drive.breakdown.fileshare), color: '#94a3b8' },
                              { size: drive.available || drive.free, color: '#4ade80' }
                            ] : [
                              { size: drive.used, color: '#4f46e5' },
                              { size: drive.free, color: '#e2e8f0' }
                            ]).map((item, i) => (
                              <div key={i} style={{ width: `${(Math.max(0, item.size) / drive.size) * 100}%`, background: item.color, height: '100%' }} />
                            ))}
                          </div>
                        </div>
                        <div style={{ marginTop: 10, fontSize: '0.8rem', color: '#94a3b8' }}>
                          Mount: {drive.mount}
                        </div>
                      </div>
                    </div>
                  </div>

                ))}
              </div>

              {/* MINI MAP WIDGET */}
              <div className="card-3d" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1.5rem 1.5rem 0.5rem 1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                  <div className="stat-label">SECURITY MAP</div>
                  <MapPin size={16} color="#64748b" />
                </div>
                <div style={{ flex: 1, minHeight: 200 }}>
                  <iframe
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=10&output=embed`}
                    allowFullScreen
                  ></iframe>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0', fontSize: '0.8rem', color: '#64748b' }}>
                  Last Login: {location.label}
                </div>
              </div>
            </div>

            {/* 3. QUICK SERVICES ROW */}
            <div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: '#334155' }}>Services Running</h3>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {/* IMMICH CARD */}
                <a href="http://localhost:2283" target="_blank" className="card-3d" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '4px solid #6366f1' }}>
                  <div style={{ width: 60, height: 60, background: '#e0e7ff', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
                    <ImageIcon size={30} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>Immich Photos</div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Google Photos Replacement</div>
                    <div style={{ marginTop: '0.5rem', display: 'inline-block', padding: '4px 8px', background: '#d1fae5', color: '#065f46', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700 }}>ACTIVE</div>
                  </div>
                </a>

                {/* FILES CARD */}
                <div onClick={() => setActiveTab('files')} className="card-3d" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ width: 60, height: 60, background: '#fef3c7', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                    <Folder size={30} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>KD CloudSync+</div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Explore /Volumes/KD</div>
                    <div style={{ marginTop: '0.5rem', display: 'inline-block', padding: '4px 8px', background: '#d1fae5', color: '#065f46', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700 }}>ACTIVE</div>
                  </div>
                </div>

                {/* PHONE CONNECT */}
                <div className="card-3d" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: '#f8fafc', border: '1px dashed #cbd5e1' }}>
                  <div style={{ width: 60, height: 60, background: 'white', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <Smartphone size={30} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Connect Mobile</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>URL: <b>http://{localIP}:2283</b></div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )
        }


        {
          activeTab === 'guest' && (
            <SmartShare />
          )
        }


        {
          activeTab === 'files' && (
            <CloudSync />
          )
        }

        {/* ANALYTICS TAB */}
        {
          activeTab === 'analytics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div className="grid">
                {/* CPU CHART */}
                <div className="card-3d">
                  <div className="card-header">
                    <div className="stat-label">CPU PERFORMANCE</div>
                    <Cpu size={20} color="#6366f1" />
                  </div>
                  <div style={{ height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={history}>
                        <defs>
                          <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                        <Area type="monotone" dataKey="cpu" stroke="#6366f1" fillOpacity={1} fill="url(#colorCpu)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* NETWORK CHART */}
                <div className="card-3d">
                  <div className="card-header">
                    <div className="stat-label">NETWORK TRAFFIC</div>
                    <Activity size={20} color="#10b981" />
                  </div>
                  <div style={{ height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={history}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis hide />
                        <YAxis hide />
                        <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
                        <Line type="monotone" dataKey="netRx" stroke="#10b981" strokeWidth={3} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* MEMORY & STORAGE */}
              <div className="grid">
                <div className="card-3d">
                  <div className="card-header">
                    <div className="stat-label">MEMORY USAGE</div>
                    <Zap size={20} color="#a855f7" />
                  </div>
                  <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[{ name: 'RAM', used: (stats.memory.active / 1024 ** 3).toFixed(1), total: 8 }]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip cursor={{ fill: 'transparent' }} />
                        <Bar dataKey="used" fill="#a855f7" radius={[4, 4, 0, 0]} name="Used (GB)" />
                        <Bar dataKey="total" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Total (GB)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )
        }

        {/* SERVICES TAB */}
        {
          activeTab === 'apps' && (
            <div className="grid">
              {/* IMMICH */}
              <div className="card-3d">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ width: 50, height: 50, background: '#e0e7ff', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ImageIcon size={24} color="#4f46e5" />
                  </div>
                  <div style={{ padding: '4px 8px', background: '#dcfce7', color: '#166534', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700 }}>RUNNING</div>
                </div>
                <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>Immich Photos</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>v1.94.0 • Port 2283</p>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-3d" style={{ background: '#4f46e5', color: 'white' }} onClick={() => window.open('https://photos.koustubhdeodhar.in', '_blank')}>Launch Gallery</button>
                  <button className="btn-3d" style={{ width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MoreHorizontal size={16} /></button>
                </div>
              </div>

              {/* FILE BROWSER */}
              <div className="card-3d">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ width: 50, height: 50, background: '#fef3c7', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Folder size={24} color="#d97706" />
                  </div>
                  <div style={{ padding: '4px 8px', background: '#dcfce7', color: '#166534', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700 }}>RUNNING</div>
                </div>
                <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>DockSync</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Professional File Manager</p>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-3d" style={{ flex: 1, fontSize: '0.85rem' }} onClick={() => setActiveTab('files')}>Launch</button>
                  <button className="btn-3d" style={{ width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MoreHorizontal size={16} /></button>
                </div>
              </div>

              {/* SYSTEM DASHBOARD */}
              <div className="card-3d">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ width: 50, height: 50, background: '#f3e8ff', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Server size={24} color="#9333ea" />
                  </div>
                  <div style={{ padding: '4px 8px', background: '#dcfce7', color: '#166534', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700 }}>ONLINE</div>
                </div>
                <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>System Core</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Uptime: {getUptime()}</p>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-3d" style={{ flex: 1, fontSize: '0.85rem' }}>Diagnostics</button>
                  <button className="btn-3d" style={{ width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MoreHorizontal size={16} /></button>
                </div>
              </div>


              {/* PAPERLESS-NGX */}
              <div className="card-3d">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ width: 50, height: 50, background: '#fee2e2', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={24} color="#dc2626" />
                  </div>
                  <div style={{ padding: '4px 8px', background: '#f1f5f9', color: '#64748b', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700 }}>AVAILABLE</div>
                </div>
                <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>Paperless-ngx</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Document Management System</p>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-3d" style={{ flex: 1, fontSize: '0.85rem' }} onClick={() => window.open('https://paperless.koustubhdeodhar.in', '_blank')}>Launch Docs</button>
                  <button className="btn-3d" style={{ width: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MoreHorizontal size={16} /></button>
                </div>
              </div>
            </div >
          )
        }

        {/* Placeholder for other tabs if clicked, but focus is on Overview */}
        {
          activeTab !== 'overview' && activeTab !== 'guest' && activeTab !== 'files' && activeTab !== 'analytics' && activeTab !== 'apps' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', color: '#94a3b8' }}>
              <Database size={64} style={{ marginBottom: '1rem', opacity: 0.2 }} />
              <h2>Module View</h2>
              <p>This section is simplified in the One-Page Overview.</p>
              <button className="btn-3d" onClick={() => setActiveTab('overview')} style={{ marginTop: '1rem', background: '#4f46e5', color: 'white' }}>Back to Dashboard</button>
            </div>
          )
        }

      </main >
    </div >
  );
}

const NavItem = ({ icon, label, active, onClick, collapsed }) => (
  <div
    onClick={onClick}
    className={`nav-item ${active ? 'active' : ''}`}
    style={{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '1rem 0' : '1rem' }}
    title={collapsed ? label : ''}
  >
    {icon}
    {!collapsed && <span>{label}</span>}
  </div>
);

export default App;
