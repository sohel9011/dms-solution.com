import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase project ID safely without hardcoding credentials
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
if (fs.existsSync(firebaseConfigPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
    if (raw?.projectId && raw.projectId !== 'remixed-project-id') {
      firebaseProjectId = raw.projectId;
    }
  } catch {
    // Fallback to env if config cannot be parsed
  }
}

const adminApp = getApps().length
  ? getApp()
  : initializeApp(firebaseProjectId ? { projectId: firebaseProjectId } : undefined);
const adminAuth = getAuth(adminApp);

const ALLOWED_ADMIN_EMAILS = new Set(
  (process.env.ADMIN_EMAILS || 'sohel901190@gmail.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// speechMetadata and speechConfig require v1beta on @google/genai >= 2.29.1
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_TTS_VOICES = new Set(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']);
const voiceAudioCache = new Map<string, { wav: Buffer; createdAt: number }>();
const voiceInFlight = new Map<string, Promise<Buffer>>();

function cleanVoiceInput(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.replace(/\s+/g, ' ').trim().slice(0, maxLen) : '';
}

function buildWelcomeSpeechScript(params: {
  brandName?: string;
  ownerName?: string;
  tagline?: string;
  aboutText?: string;
  customScript?: string;
}): string {
  const custom = cleanVoiceInput(params.customScript, 1500);
  if (custom) return custom;

  const rawBrand = cleanVoiceInput(params.brandName, 80) || 'DMS Solution';
  const spokenBrand = rawBrand.toLowerCase() === 'dms solution' ? 'ডিএমএস সলিউশন' : rawBrand;
  const owner = cleanVoiceInput(params.ownerName, 100) || 'দিল মোহাম্মদ সোহেল';

  return `আসসালামু আলাইকুম ও স্বাগতম ${spokenBrand}-এ! আমাদের ডিজিটাল আইটি প্ল্যাটফর্মে আপনাকে আন্তরিক শুভেচ্ছা। আপনারা যারা নিজের ব্যবসার বা প্রতিষ্ঠানের জন্য ভালো মানের আধুনিক ওয়েবসাইট, অ্যান্ড্রয়েড ও আইওএস মোবাইল অ্যাপস, আকর্ষণীয় গেমস, ই-কমার্স প্ল্যাটফর্ম কিংবা যেকোনো ধরনের আইটি ও সফটওয়্যার সলিউশন তৈরি করতে চাচ্ছেন, তাদের জন্য আমরাই সেরা ও বিশ্বস্ত সমাধান। আমরা সম্পূর্ণ গ্যারান্টিসহ শতভাগ মানসম্মত, নিরাপদ ও প্রিমিয়াম সার্ভিস প্রদান করি এবং প্রজেক্ট ডেলিভারির পরও দীর্ঘমেয়াদী টেকনিক্যাল সাপোর্ট নিশ্চিত করি। সারা বাংলাদেশের বিভিন্ন প্রতিষ্ঠানের সাথে আমরা সুনামের সাথে কাজ করছি। আজই আপনার প্রজেক্ট শুরু করতে সরাসরি কল অথবা হোয়াটসঅ্যাপ করুন আমাদের নম্বরে: শূন্য এক সাত আট নয়, ছয় তিন সাত, শূন্য দুই নয়। সবশেষে আমাদের প্রতিষ্ঠানের কর্ণধারের পরিচয় দিচ্ছি—এই প্রতিষ্ঠানের কর্ণধার হলেন ${owner}। তিনি একজন অত্যন্ত দক্ষ ও খুব অভিজ্ঞ ফুল-স্ট্যাক ডেভেলপার এবং সফটওয়্যার ইঞ্জিনিয়ার, যিনি ওয়েবসাইট, মোবাইল অ্যাপস, গেমস ও পূর্ণাঙ্গ বিজনেস সফটওয়্যার তৈরিতে দীর্ঘদিনের অভিজ্ঞতাসম্পন্ন। তাঁর সরাসরি তত্ত্বাবধানে প্রতিটি প্রজেক্ট যত্ন ও দায়িত্বের সাথে সম্পন্ন করা হয়। যোগাযোগের নম্বরটি আবারও বলছি: শূন্য এক সাত আট নয়, ছয় তিন সাত, শূন্য দুই নয়। ধন্যবাদ!`;
}

const naturalBnAudioCache = new Map<string, Buffer>();
const naturalBnInFlight = new Map<string, Promise<Buffer>>();

function splitBengaliSpeechChunks(text: string, maxLen = 175): string[] {
  const sentences = text
    .split(/(?<=[।!?.,:])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence);
      continue;
    }
    const words = sentence.split(/\s+/);
    let current = '';
    for (const word of words) {
      if ((current + ' ' + word).trim().length > maxLen) {
        if (current) chunks.push(current);
        current = word;
      } else {
        current = (current + ' ' + word).trim();
      }
    }
    if (current) chunks.push(current);
  }
  return chunks.length ? chunks : [text.slice(0, maxLen)];
}

async function synthesizeNaturalBengaliMp3(scriptText: string): Promise<Buffer> {
  const key = crypto.createHash('sha256').update(scriptText).digest('hex');
  const cached = naturalBnAudioCache.get(key);
  if (cached) return cached;
  const pending = naturalBnInFlight.get(key);
  if (pending) return pending;

  const task = (async () => {
    const parts = splitBengaliSpeechChunks(scriptText);
    const buffers: Buffer[] = [];
    for (const part of parts) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=bn&client=tw-ob&q=${encodeURIComponent(part)}`;
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!resp.ok) {
        throw new Error(`Bengali TTS upstream returned HTTP ${resp.status}`);
      }
      buffers.push(Buffer.from(await resp.arrayBuffer()));
    }
    const full = Buffer.concat(buffers);
    if (naturalBnAudioCache.size >= 25) {
      const oldest = naturalBnAudioCache.keys().next().value;
      if (oldest) naturalBnAudioCache.delete(oldest);
    }
    naturalBnAudioCache.set(key, full);
    return full;
  })();

  naturalBnInFlight.set(key, task);
  try {
    return await task;
  } finally {
    naturalBnInFlight.delete(key);
  }
}

async function generateGeminiWelcomeWav(scriptText: string, voiceName: string): Promise<Buffer> {
  const cacheKey = crypto.createHash('sha256').update(`${voiceName}::${scriptText}`).digest('hex');
  const cached = voiceAudioCache.get(cacheKey);
  if (cached) {
    return cached.wav;
  }

  const pending = voiceInFlight.get(cacheKey);
  if (pending) {
    return pending;
  }

  const task = (async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: scriptText,
                  speechMetadata: {
                    style: 'Warm, clear, pleasant Bangladeshi female presenter speaking naturally and distinctly in Bengali',
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
          throw new Error('Gemini TTS returned an empty audio payload.');
        }

        const wavBuffer = Buffer.from(base64Audio, 'base64');
        if (voiceAudioCache.size >= 25) {
          const oldestKey = voiceAudioCache.keys().next().value;
          if (oldestKey) voiceAudioCache.delete(oldestKey);
        }
        voiceAudioCache.set(cacheKey, { wav: wavBuffer, createdAt: Date.now() });
        return wavBuffer;
      } catch (err) {
        lastError = err;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Failed to generate AI welcome speech.');
  })();

  voiceInFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    voiceInFlight.delete(cacheKey);
  }
}

const uploadsDir = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
  'image/bmp': '.bmp',
  'image/avif': '.avif',
  'image/heic': '.heic',
  'image/heif': '.heif',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
};

const SAFE_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.bmp', '.avif', '.heic', '.heif', '.ico']);

function resolveUploadExtension(file: Express.Multer.File): string {
  const byMime = MIME_EXTENSIONS[String(file.mimetype || '').toLowerCase()];
  if (byMime) return byMime;
  const origExt = path.extname(file.originalname || '').toLowerCase();
  if (SAFE_IMAGE_EXTENSIONS.has(origExt)) return origExt === '.jpeg' ? '.jpg' : origExt;
  return '';
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = resolveUploadExtension(file) || '.png';
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
  fileFilter: (_req, file, cb) => {
    if (!resolveUploadExtension(file)) {
      cb(new Error('Unsupported image format. Allowed: PNG, JPG, WEBP, GIF, SVG, ICO.'));
      return;
    }
    cb(null, true);
  },
});

interface AuthenticatedRequest extends Request {
  adminUser?: {
    uid: string;
    email: string;
  };
}

async function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      res.status(401).json({ error: 'Authentication token required.' });
      return;
    }

    const decoded = await adminAuth.verifyIdToken(match[1]);
    const email = (decoded.email || '').toLowerCase();
    if (!decoded.email_verified || !ALLOWED_ADMIN_EMAILS.has(email)) {
      res.status(403).json({ error: 'Administrator verification failed.' });
      return;
    }

    req.adminUser = { uid: decoded.uid, email };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Serve uploaded media files safely
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      maxAge: '7d',
      setHeaders: (res, filePath) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (path.extname(filePath).toLowerCase() === '.svg') {
          // Prevent active script execution inside standalone SVG loads
          res.setHeader(
            'Content-Security-Policy',
            "default-src 'none'; style-src 'unsafe-inline'; sandbox"
          );
        }
      },
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'dms-solution' });
  });

  app.post(
    '/api/media/upload',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      upload.single('file')(req, res, (err) => {
        if (err) {
          res.status(400).json({ error: err.message || 'Upload failed.' });
          return;
        }
        next();
      });
    },
    (req: AuthenticatedRequest, res: Response) => {
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided.' });
        return;
      }

      const folderRaw = typeof req.body?.folder === 'string' ? req.body.folder : 'general';
      const folder = folderRaw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'general';

      res.status(201).json({
        filename: req.file.filename,
        originalName: req.file.originalname.slice(0, 250),
        url: `/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
        folder,
        uploadedBy: req.adminUser?.uid || '',
      });
    }
  );

  app.delete(
    '/api/media/:filename',
    requireAdminAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const filename = String(req.params.filename || '');
      if (!/^[a-zA-Z0-9_.-]+$/.test(filename)) {
        res.status(400).json({ error: 'Invalid filename.' });
        return;
      }

      const resolvedPath = path.resolve(uploadsDir, filename);
      if (!resolvedPath.startsWith(uploadsDir + path.sep)) {
        res.status(403).json({ error: 'Access denied.' });
        return;
      }

      if (fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }

      res.json({ deleted: true, filename });
    }
  );

  app.get('/firebase-applet-config.json', (_req, res) => {
    if (fs.existsSync(firebaseConfigPath)) {
      res.sendFile(firebaseConfigPath);
      return;
    }
    res.status(404).json({ error: 'Firebase configuration not found.' });
  });

  // Server-side AI Welcome Speech (Gemini TTS)
  app.post('/api/voice/welcome', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const requestedVoice = cleanVoiceInput(body.voiceName, 30);
      const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';
      const scriptText = buildWelcomeSpeechScript({
        brandName: body.brandName,
        ownerName: body.ownerName,
        tagline: body.tagline,
        aboutText: body.aboutText,
        customScript: body.customScript,
      });

      const wavBuffer = await generateGeminiWelcomeWav(scriptText, voiceName);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.status(200).send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to generate AI welcome audio.';
      console.error('Gemini TTS error:', message);
      res.status(502).json({ error: message });
    }
  });

  // Natural Bengali female voice endpoint (works cleanly even when GEMINI_API_KEY is unset)
  app.post('/api/voice/bengali-tts', async (req: Request, res: Response) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const scriptText = buildWelcomeSpeechScript({
        brandName: body.brandName,
        ownerName: body.ownerName,
        tagline: body.tagline,
        aboutText: body.aboutText,
        customScript: body.customScript,
      });
      const mp3Buffer = await synthesizeNaturalBengaliMp3(scriptText);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(mp3Buffer.length));
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.status(200).send(mp3Buffer);
    } catch (err) {
      const staticFallback = path.resolve(__dirname, 'public/assets/audio/dms-welcome-bn.mp3');
      if (fs.existsSync(staticFallback)) {
        res.sendFile(staticFallback);
        return;
      }
      const message = err instanceof Error ? err.message : 'Unable to generate Bengali voice audio.';
      res.status(502).json({ error: message });
    }
  });

  // Admin-only AI script writer for custom welcome speech
  app.post('/api/voice/draft-script', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
      return;
    }

    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const brandName = cleanVoiceInput(body.brandName, 80) || 'DMS Solution';
      const ownerName = cleanVoiceInput(body.ownerName, 100) || 'দিল মোহাম্মদ সোহেল';
      const tagline = cleanVoiceInput(body.tagline, 180) || 'Turning Ideas Into Digital Solutions';
      const aboutText = cleanVoiceInput(body.aboutText, 500);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Write a warm, energetic, clear Bengali female presenter welcome speech (about 6-7 crisp sentences, ~110-130 words total, plain text without markdown or emojis) for visitors entering "${brandName}". First cover that we build high-quality custom websites, mobile apps, games, e-commerce platforms, business software, and all kinds of IT solutions across Bangladesh with full quality guarantee and reliable after-sales support, mention tagline "${tagline}", and invite visitors to call or WhatsApp on শূন্য এক সাত আট নয়, ছয় তিন সাত, শূন্য দুই নয় (01789637029). Then AT THE END, introduce the founder/owner "${ownerName}" and highlight that he is a very experienced, highly skilled full-stack developer and software engineer overseeing every project carefully. ${aboutText ? `Additional context: ${aboutText}` : ''}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a warm, clear Bangladeshi female voice-over scriptwriter. Output ONLY natural spoken Bengali text suitable for text-to-speech, with no stage directions, quotes, bullet points, or markdown.',
        },
      });

      const script = (response.text || '').trim();
      if (!script) {
        res.status(502).json({ error: 'Empty script returned by AI model.' });
        return;
      }

      res.json({ script });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI welcome script.';
      console.error('Gemini script generation error:', message);
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`DMS Solution server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
