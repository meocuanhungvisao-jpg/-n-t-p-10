import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';
import {getVoiceById, prepareTextForVietnameseSpeech} from './src/data/ttsVoices.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// Dedicated v1beta client required for Gemini 3.8 TTS models.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {'User-Agent': 'aistudio-build'},
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.post('/api/tts', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error:
            'Chưa tìm thấy GEMINI_API_KEY. Hãy kiểm tra khóa API trong phần Settings > Secrets của AI Studio.',
        });
        return;
      }

      const body = req.body as {
        text?: unknown;
        voiceId?: unknown;
      };

      if (typeof body?.text !== 'string' || !body.text.trim()) {
        res.status(400).json({error: 'Bạn hãy nhập hoặc chọn đoạn văn bản cần đọc nhé!'});
        return;
      }

      const normalizedText = prepareTextForVietnameseSpeech(body.text);
      if (!normalizedText) {
        res.status(400).json({error: 'Nội dung đọc đang trống.'});
        return;
      }

      const textToSpeak =
        normalizedText.length > 2800
          ? `${normalizedText.slice(0, 2790)}...`
          : normalizedText;

      const voiceId = typeof body?.voiceId === 'string' ? body.voiceId : undefined;
      const preset = getVoiceById(voiceId);

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: textToSpeak,
            annotations: [
              {
                type: 'speech_metadata',
                style: preset.style,
              },
            ],
          },
        ],
        response_format: {type: 'audio'},
        generation_config: {
          speech_config: [
            {
              language: 'vi-VN',
              voice: preset.apiVoice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'Không nhận được dữ liệu âm thanh từ AI. Bạn thử bấm đọc lại nhé!',
        });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        voiceId: preset.id,
        voiceName: preset.name,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      if (
        message.includes('403') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('API_KEY_INVALID')
      ) {
        const isFreeTierUnavailable = message.toLowerCase().includes('free tier is not available');
        res.status(403).json({
          error: isFreeTierUnavailable
            ? 'Dự án chưa bật gói Gemini API phù hợp (free tier không khả dụng). Hãy kiểm tra API key trong Settings > Secrets hoặc dùng Giọng thiết bị miễn phí.'
            : 'API key chưa hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra Settings > Secrets.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'Hệ thống đọc AI đang hơi bận, bạn đợi vài giây rồi bấm nghe lại nhé!',
        });
        return;
      }
      console.error('Gemini /api/tts error:', err);
      res.status(500).json({
        error: 'Không thể tạo giọng đọc AI lúc này. Bạn thử lại sau vài giây nhé!',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const safeCode = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled when running in middleware mode */',
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(safeCode);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
