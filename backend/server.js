const express = require('express');
const cors = require('cors');
const si = require('systeminformation');
const FastSpeedtest = require('fast-speedtest-api');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

// Initialize Speedtest (requires token usually, or free via fast.com wrapper logic)
// fast-speedtest-api usually needs a token from Netflix Fast.com. 
// If that's too complex, we might just use systeminformation's network interfaces for throughput.
// Systeminformation has `inetSpeed`.
// For now, let's use `si.inetChecksite` or just measure throughput.
// Actually, `si` doesn't do a full bandwidth test easily without external calls.
// We'll focus on *Throughput* (current usage) which is requested ("Internet consuption").
// For "Speed upload and download" (capacity), we can simulate or just show throughput.

// Route: General System Stats
app.get('/api/stats', async (req, res) => {
    try {
        const [cpu, mem, networkStats, currentLoad, time] = await Promise.all([
            si.cpu(),
            si.mem(),
            si.networkStats(),
            si.currentLoad(),
            si.time()
        ]);

        res.json({
            cpu: {
                manufacturer: cpu.manufacturer,
                brand: cpu.brand,
                cores: cpu.cores,
                speed: cpu.speed,
                load: currentLoad.currentLoad // Percentage
            },
            memory: {
                total: mem.total,
                free: mem.free,
                used: mem.used,
                active: mem.active,
                available: mem.available
            },
            time: time,

            network: networkStats.map(iface => ({
                iface: iface.iface,
                rx_bytes: iface.rx_bytes,
                tx_bytes: iface.tx_bytes,
                rx_sec: iface.rx_sec, // Bytes per second receive
                tx_sec: iface.tx_sec  // Bytes per second transmit
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// Route: Storage Stats
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

app.get('/api/storage', async (req, res) => {
    try {
        const fsSize = await si.fsSize();
        // Priority: Find '/Volumes/KD' specifically
        let relevantDrive = fsSize.find(d => d.mount === '/Volumes/KD');

        // Fallback: If not found, find the largest drive (usually system)
        if (!relevantDrive) {
            relevantDrive = fsSize.sort((a, b) => b.size - a.size)[0];
        }

        // Calculate breakdown for KD drive
        if (relevantDrive && relevantDrive.mount === '/Volumes/KD') {
            try {
                const getFolderSize = async (p) => {
                    try {
                        const { stdout } = await execPromise(`du -sk "${p}"`);
                        const kbytes = parseInt(stdout.split(/\s+/)[0]);
                        return kbytes * 1024;
                    } catch (e) { return 0; }
                };

                const immichSize = await getFolderSize('/Volumes/KD/KD_NAS/Immich');
                // Assume FileShare is KloudSync folder usage + actual FileShare folder
                const kloudSyncSize = await getFolderSize('/Volumes/KD/KD_NAS/KloudSync');
                const fileShareSize = await getFolderSize('/Volumes/KD/KD_NAS/FileShare');

                relevantDrive.breakdown = {
                    immich: immichSize,
                    fileshare: kloudSyncSize + fileShareSize
                };
            } catch (e) { }
        }

        // Return as an array to maintain compatibility but with the focused drive first
        res.json(relevantDrive ? [relevantDrive] : []);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch storage' });
    }
});

// Route: Docker Containers (Simulating "Apps" analytics)
app.get('/api/apps', async (req, res) => {
    try {
        const containers = await si.dockerContainers();
        // If docker not running/avail, this might return empty or error
        res.json(containers);
    } catch (error) {
        // Return empty if docker check fails (maybe not permissions)
        res.json([]);
    }
});

// Route: Trigger Speed Test (Simulated or Real)
// Using a mock function for safety/speed unless user configures API key
app.get('/api/speedtest', async (req, res) => {
    // Real speed test implementation can hang the server if not careful.
    // We will return a placeholder or lightweight check.
    // Use `si.inetLatency` for ping. 
    const latency = await si.inetLatency();
    res.json({
        ping: latency,
        note: "Full bandwidth test requires specific setup. Showing latency only."
    });
});

// --- SMART LINK SYSTEM (Guest Access) ---
const LINKS_FILE = 'smart_links.json';
const fs = require('fs');

// Helper: Load/Save Links
const getLinks = () => {
    if (!fs.existsSync(LINKS_FILE)) return [];
    try {
        return JSON.parse(fs.readFileSync(LINKS_FILE, 'utf8'));
    } catch (e) { return []; }
};
const saveLinks = (links) => fs.writeFileSync(LINKS_FILE, JSON.stringify(links, null, 2));

// 1. CREATE LINK
app.post('/api/links/create', (req, res) => {
    const { targetUrl, label, expiryMinutes, maxViews } = req.body;
    const links = getLinks();

    // Generate simple ID
    const id = Math.random().toString(36).substr(2, 6);

    const newLink = {
        id,
        targetUrl,
        label: label || 'Untitled Link',
        created: new Date().toISOString(),
        expires: expiryMinutes ? new Date(Date.now() + expiryMinutes * 60000).toISOString() : null,
        maxViews: parseInt(maxViews) || 0, // 0 = infinite
        views: 0,
        active: true
    };

    links.push(newLink);
    saveLinks(links);

    res.json({ success: true, link: newLink });
});

// 2. LIST LINKS
app.get('/api/links/list', (req, res) => {
    const links = getLinks();
    // Filter out old/expired for cleanup? Or just show them as expired.
    // Let's sort by newest
    res.json(links.sort((a, b) => new Date(b.created) - new Date(a.created)));
});

// 2.5 TOGGLE/DEACTIVATE LINK
app.post('/api/links/toggle', (req, res) => {
    const { id, active } = req.body;
    const links = getLinks();
    const link = links.find(l => l.id === id);
    if (link) {
        link.active = active;
        saveLinks(links);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Link not found' });
    }
});

// 3. ACCESS LINK (The Public Route)
app.get('/s/:id', (req, res) => {
    const { id } = req.params;
    const links = getLinks();
    const linkIndex = links.findIndex(l => l.id === id);

    if (linkIndex === -1) return res.status(404).send('<h1>Link Not Found</h1><p>Check the URL and try again.</p>');

    const link = links[linkIndex];

    // Check if Active
    if (!link.active) return res.status(403).send('<h1>Link Disabled</h1><p>This link has been deactivated by the admin.</p>');

    // Check Expiry
    if (link.expires && new Date() > new Date(link.expires)) {
        return res.status(410).send('<h1>Link Expired</h1><p>This share link is no longer valid.</p>');
    }

    // Check Max Views
    if (link.maxViews > 0 && link.views >= link.maxViews) {
        return res.status(410).send('<h1>Limit Reached</h1><p>This link has reached its maximum number of views.</p>');
    }

    // Log View
    link.views++;
    links[linkIndex] = link;
    saveLinks(links);

    // Log Analytics
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    console.log(`[SMART SHARE] ID: ${id} | IP: ${ip} | Target: ${link.targetUrl}`);

    res.redirect(link.targetUrl);
});

// 4. DELETE/TOGGLE LINK
app.post('/api/links/toggle', (req, res) => {
    const { id, active } = req.body;
    const links = getLinks();
    const idx = links.findIndex(l => l.id === id);
    if (idx >= 0) {
        links[idx].active = active;
        saveLinks(links);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Link not found' });
    }
});

// --- FILE MANAGER APIS (KD CloudSync+) ---
const multer = require('multer');
const path = require('path');
const upload = multer({ dest: 'temp_uploads/' }); // Temporary storage before moving

// Base path for files - CAUTION: Running locally on Mac, this accesses the actual Volume
const BASE_PATH = '/Volumes/KD/KD_NAS/FileShare';

// Helper to get safe path
const getSafePath = (reqPath) => {
    const safeSuffix = path.normalize(reqPath || '').replace(/^(\.\.[\/\\])+/, '');
    return path.join(BASE_PATH, safeSuffix);
};

// 1. LIST FILES
app.get('/api/files/list', (req, res) => {
    const dirPath = getSafePath(req.query.path);
    const fs = require('fs');

    try {
        if (!fs.existsSync(dirPath)) {
            return res.status(404).json({ error: 'Directory not found' });
        }

        const items = fs.readdirSync(dirPath, { withFileTypes: true });
        const files = items.map(item => {
            const stats = fs.statSync(path.join(dirPath, item.name));
            return {
                name: item.name,
                type: item.isDirectory() ? 'folder' : 'file',
                size: stats.size,
                modified: stats.mtime,
                path: path.join(req.query.path || '', item.name)
            };
        });

        // Sort: Folders first, then files
        files.sort((a, b) => {
            if (a.type === b.type) return a.name.localeCompare(b.name);
            return a.type === 'folder' ? -1 : 1;
        });

        res.json(files);
    } catch (err) {
        console.error("File List Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// 2. UPLOAD FILE
app.post('/api/files/upload', upload.single('file'), (req, res) => {
    const fs = require('fs');
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }

    const targetDir = getSafePath(req.body.path);
    const targetPath = path.join(targetDir, req.file.originalname);

    try {
        // fs.renameSync fails across volumes (EXDEV). Use copy+unlink.
        fs.copyFileSync(req.file.path, targetPath);
        fs.unlinkSync(req.file.path);
        res.json({ success: true, message: 'File uploaded successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. CREATE FOLDER
app.post('/api/files/mkdir', (req, res) => {
    const fs = require('fs');
    const { path: folderPath, name } = req.body;
    const targetDir = path.join(getSafePath(folderPath), name);

    try {
        if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir);
            res.json({ success: true });
        } else {
            res.status(400).json({ error: 'Folder already exists' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. DOWNLOAD FILE
app.get('/api/files/download', (req, res) => {
    const targetPath = getSafePath(req.query.path);
    res.download(targetPath);
});


app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
