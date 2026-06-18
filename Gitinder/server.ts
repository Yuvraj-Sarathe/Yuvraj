import dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'gitinder-secret-key-do-not-use-in-prod';

app.use(express.json());

// API Middlewares
const requireAuth = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// --- Mock API endpoints ---

app.post('/api/login', (req, res) => {
  // Auto-login for standard mock flow
  const { role } = req.body;
  const token = jwt.sign({ id: 'u_123', name: 'Priya Nair', role: role || 'contributor' }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: 'u_123', name: 'Priya Nair', handle: '@priya-codes', role: role || 'contributor' } });
});

app.get('/api/me', requireAuth, (req: any, res) => {
  res.json({ user: req.user });
});

// --- GitHub OAuth Integration ---

app.get('/api/auth/github/url', (req, res) => {
  const redirectUri = req.query.redirectUri as string;
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID || '',
    redirect_uri: redirectUri || '',
    scope: 'read:user user:email repo',
  });
  // state can be added for security but omitting for simplicity in this demo
  res.json({ url: `https://github.com/login/oauth/authorize?${params}` });
});

app.get(['/api/auth/github/callback', '/api/auth/github/callback/'], async (req, res) => {
  const { code } = req.query;

  try {
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    
    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    if (!accessToken) {
      throw new Error('No access token received');
    }

    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });
    const userData = await userResponse.json();

    const payload = {
      id: userData.id.toString(),
      name: userData.name || userData.login,
      handle: '@' + userData.login,
      avatar: userData.avatar_url,
      bio: userData.bio,
      githubToken: accessToken,
      role: 'contributor' // default, can be toggled in UI
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', token: '${token}', user: ${JSON.stringify(payload)} }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication successful. This window should close automatically.</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('GitHub OAuth Error:', error);
    res.status(500).send('Authentication failed');
  }
});

// Admin endpoint to fetch their repos
app.get('/api/github/repos', requireAuth, async (req: any, res) => {
  try {
    const { githubToken } = req.user;
    if (!githubToken) {
      return res.status(401).json({ error: 'No GitHub token available' });
    }

    const reposResponse = await fetch('https://api.github.com/user/repos?sort=updated&per_page=50', {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });
    
    if (!reposResponse.ok) {
        return res.status(reposResponse.status).json({ error: 'Failed to fetch repos' });
    }

    const repos = await reposResponse.json();
    res.json({ repos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Vite middleware for dev or static serving for prod
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { clientPort: 443 } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
