import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export const runtime = 'nodejs';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MIME_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'video/mp4', 'video/quicktime', 'video/mov', 'video/webm', 'video/x-msvideo', 'video/x-matroska', 'video/x-ms-wmv',
  'audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/mp4', 'audio/m4a', 'audio/webm',
]);

type ScanStatus = 'clear' | 'flagged' | 'inconclusive';

function result(status: ScanStatus, hash: string, probability: number | null, summary: string, reasons: string[] = []) {
  return {
    status,
    acceptedForSubmission: status !== 'flagged',
    isAuthentic: status === 'clear',
    aiGeneratedProbability: probability,
    c2paStatus: 'unverified' as const,
    sha256Hash: hash,
    auditSummary: summary,
    flaggedReasons: reasons,
    detectionEngine: 'Sightengine AI-Generated Content Detection',
    scanTimestamp: new Date().toISOString(),
  };
}

function invalid(message: string, status = 400) {
  return NextResponse.json(
    { ...result('inconclusive', '', null, message), acceptedForSubmission: false, rejectionMessage: message },
    { status }
  );
}

function hasValidSignature(bytes: Buffer, type: string) {
  if (type === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (type === 'image/webp') return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if (type === 'image/gif') return ['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6));
  if (type === 'application/pdf') return bytes.toString('ascii', 0, 5) === '%PDF-';
  if (['video/mp4', 'video/quicktime', 'video/mov', 'audio/mp4', 'audio/m4a'].includes(type)) return bytes.toString('ascii', 4, 8) === 'ftyp';
  if (type === 'video/webm' || type === 'video/x-matroska' || type === 'audio/webm') return bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  if (type === 'video/x-msvideo') return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'AVI ';
  if (type === 'video/x-ms-wmv') return bytes.subarray(0, 16).equals(Buffer.from([0x30,0x26,0xb2,0x75,0x8e,0x66,0xcf,0x11,0xa6,0xd9,0x00,0xaa,0x00,0x62,0xce,0x6c]));
  if (type === 'audio/wav') return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE';
  if (type === 'audio/ogg') return bytes.toString('ascii', 0, 4) === 'OggS';
  if (type === 'audio/flac') return bytes.toString('ascii', 0, 4) === 'fLaC';
  if (type === 'audio/mp3' || type === 'audio/mpeg') return bytes.toString('ascii', 0, 3) === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
  if (type === 'audio/aac') return bytes.toString('ascii', 0, 4) === 'ADIF' || (bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0);
  return false;
}

export async function POST(req: NextRequest) {
  let hash = '';

  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
      return invalid('Choose an evidence file to scan.');
    }
    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return invalid('Evidence files must be between 1 byte and 10 MB.');
    }

    const mimeType = file.type.toLowerCase();
    if (!MIME_TYPES.has(mimeType)) {
      return invalid('Scanning supports JPEG, PNG, GIF, WebP, PDF, MP4, MOV, WebM, AVI, MKV, WMV, WAV, MP3, OGG, FLAC, and M4A.');
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!hasValidSignature(bytes, mimeType)) {
      return invalid('The file contents do not match the declared file type.');
    }
    hash = crypto.createHash('sha256').update(bytes).digest('hex');

    const apiUser = process.env.SIGHTENGINE_API_USER?.trim();
    const apiSecret = process.env.SIGHTENGINE_API_SECRET?.trim();

    if (!apiUser || !apiSecret) {
      return NextResponse.json(
        { ...result('inconclusive', hash, null, 'Sightengine is not configured. Add SIGHTENGINE_API_USER and SIGHTENGINE_API_SECRET to the server environment.'), acceptedForSubmission: false, rejectionMessage: 'AI proof scanning is not configured yet. Add Sightengine credentials to the server environment, then retry.' },
        { status: 503 }
      );
    }

    if (mimeType === 'application/pdf') {
      return NextResponse.json(result('inconclusive', hash, null, 'PDF accepted for human review; AI-generated text detection requires extracted text and is not run on this file.'));
    }

    const sightengineForm = new FormData();
    sightengineForm.set('media', file, file.name || 'evidence');
    // Sightengine names its AI-generated media detector `genai`.
    // `ai-generated` is not a valid model name and causes the API to reject the call.
    sightengineForm.set('models', 'genai');
    sightengineForm.set('api_user', apiUser);
    sightengineForm.set('api_secret', apiSecret);

    const response = await fetch('https://api.sightengine.com/1.0/check.json', {
      method: 'POST',
      body: sightengineForm,
      signal: AbortSignal.timeout(30_000),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok || payload.status !== 'success') {
      // Return the provider's actionable error without logging or echoing credentials.
      const providerError = typeof payload?.error?.message === 'string'
        ? payload.error.message
        : typeof payload?.message === 'string'
          ? payload.message
          : typeof payload?.error === 'string'
            ? payload.error
            : undefined;
      console.error('Sightengine API request rejected:', response.status, payload?.error?.code || payload?.error || 'unknown error');
      const reason = providerError ? ` Sightengine says: ${providerError}` : '';
      return NextResponse.json(
        {
          ...result('inconclusive', hash, null, 'Sightengine rejected the scan request. Check your API credentials.'),
          acceptedForSubmission: false,
          rejectionMessage: `Sightengine rejected the request (HTTP ${response.status}).${reason}`,
        },
        { status: 502 }
      );
    }

    const rawAiScore = Number(payload.type?.ai_generated);
    if (!Number.isFinite(rawAiScore)) {
      return NextResponse.json(
        { ...result('inconclusive', hash, null, 'Sightengine returned no AI-generated score. Please retry or send this proof for human review.'), acceptedForSubmission: false },
        { status: 502 }
      );
    }
    const aiScore = rawAiScore;
    const status: ScanStatus = aiScore >= 0.5 ? 'flagged' : 'clear';
    const probabilityPercent = Math.round(aiScore * 1000) / 10;

    return NextResponse.json(result(
      status,
      hash,
      probabilityPercent,
      status === 'flagged'
        ? 'Sightengine found strong indicators that this media was AI-generated.'
        : 'Sightengine did not find a high-confidence AI-generated classification.',
      status === 'flagged' ? [`AI-Generated Probability Score: ${probabilityPercent}%`] : []
    ));
  } catch (error) {
    console.error('Sightengine proof scan failed:', error);
    return NextResponse.json(
      { ...result('inconclusive', hash, null, 'Sightengine could not complete the scan. Please retry; this file was not cleared.'), acceptedForSubmission: false },
      { status: 502 }
    );
  }
}
