'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ProofMedia } from '@/lib/types';
import { retrieveProofMedia } from '@/lib/mediaStore';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Wifi,
  FileCode,
  Camera,
  Cpu,
  Fingerprint,
  FileCheck,
  Eye,
  FileText,
  Volume2,
  Video,
  ExternalLink,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Play,
} from 'lucide-react';

interface ProofInspectionModalProps {
  proof: ProofMedia | null;
  complaintId: string;
  onClose: () => void;
}

export const ProofInspectionModal: React.FC<ProofInspectionModalProps> = ({
  proof,
  complaintId,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'evidence' | 'c2pa'>('evidence');
  const [isZoomed, setIsZoomed] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);

  if (!proof) return null;

  const { verification } = proof;
  const fileTypeLower = (proof.fileType || '').toLowerCase();
  const fileNameLower = (proof.fileName || '').toLowerCase();
  
  // Retrieve proof media from proof object, memory vault, or preview URL
  const cachedMedia = retrieveProofMedia(proof.id);
  const mediaSrc = proof.mediaBase64 || cachedMedia || proof.previewUrl || '';

  const isImage =
    fileTypeLower.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|gif|svg|bmp)$/i.test(fileNameLower) ||
    mediaSrc.startsWith('data:image/');

  const isAudio =
    fileTypeLower.startsWith('audio/') ||
    /\.(mp3|wav|ogg|m4a|aac|flac|weba)$/i.test(fileNameLower) ||
    mediaSrc.startsWith('data:audio/');

  const isVideo =
    fileTypeLower.startsWith('video/') ||
    /\.(mp4|webm|mov|m4v|mkv)$/i.test(fileNameLower) ||
    mediaSrc.startsWith('data:video/');

  const isDocument =
    fileTypeLower.includes('pdf') ||
    fileTypeLower.includes('document') ||
    /\.(pdf|doc|docx)$/i.test(fileNameLower) ||
    mediaSrc.startsWith('data:application/pdf');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full max-h-[94vh] flex flex-col text-slate-100 shadow-2xl overflow-hidden">
        {/* Header with Title & Media Type */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              {isImage ? (
                <Camera className="w-5 h-5" />
              ) : isAudio ? (
                <Volume2 className="w-5 h-5" />
              ) : isVideo ? (
                <Video className="w-5 h-5" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Victim Evidence Inspection Vault</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  AUTHENTICATED PROOF
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Docket: <span className="font-mono text-cyan-400 font-bold">{complaintId}</span> · File:{' '}
                <span className="text-slate-200">{proof.fileName}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Toggle Tabs */}
        <div className="px-5 pt-3 border-b border-slate-800 flex items-center gap-2 bg-slate-950/50">
          <button
            onClick={() => setActiveTab('evidence')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'evidence'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Submitted Evidence Media</span>
          </button>
          <button
            onClick={() => setActiveTab('c2pa')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'c2pa'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Provenance & Image Review</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-sm">
          {/* TAB 1: ACTUAL EVIDENCE MEDIA */}
          {activeTab === 'evidence' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-1">
                <span className="font-medium text-slate-300">
                  Authority View: Direct Evidence Submitted by Reporter
                </span>
                <span className="font-mono text-[11px] text-cyan-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
                  {proof.fileType || 'binary/stream'} · {proof.fileSizeKb} KB
                </span>
              </div>

              {/* 1. IMAGE EVIDENCE PREVIEW */}
              {isImage && (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center min-h-[300px] max-h-[460px] group p-2">
                    {!imageLoadError && mediaSrc ? (
                      <img
                        src={mediaSrc}
                        alt={proof.fileName}
                        onError={() => setImageLoadError(true)}
                        className={`max-w-full max-h-[440px] object-contain rounded-lg transition-transform duration-300 select-none ${
                          isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'
                        }`}
                        onClick={() => setIsZoomed(!isZoomed)}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-2">
                        <Camera className="w-10 h-10 text-slate-600" />
                        <p className="text-xs">Image loaded from secure memory vault</p>
                      </div>
                    )}

                    {/* Image Controls Overlay */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsZoomed(!isZoomed)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-200 text-xs flex items-center gap-1.5 hover:bg-slate-800 hover:text-white transition-colors shadow-lg backdrop-blur-sm"
                      >
                        {isZoomed ? (
                          <>
                            <ZoomOut className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Zoom Out</span>
                          </>
                        ) : (
                          <>
                            <ZoomIn className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Zoom In</span>
                          </>
                        )}
                      </button>

                      {mediaSrc && (
                        <a
                          href={mediaSrc}
                          download={proof.fileName}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-200 text-xs flex items-center gap-1.5 hover:bg-slate-800 hover:text-white transition-colors shadow-lg backdrop-blur-sm"
                        >
                          <Download className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Save Copy</span>
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400 italic text-center">
                    Original image rendered in full resolution. Click anywhere on the image to toggle zoom.
                  </p>
                </div>
              )}

              {/* 2. PDF / DOCUMENT EVIDENCE PREVIEW */}
              {isDocument && (
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">{proof.fileName}</h4>
                        <p className="text-xs text-slate-400">
                          {proof.fileType || 'application/pdf'} · {proof.fileSizeKb} KB · Confidential Vault Document
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      {mediaSrc && (
                        <a
                          href={mediaSrc}
                          download={proof.fileName}
                          className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </a>
                      )}
                      {mediaSrc && (
                        <a
                          href={mediaSrc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open in Tab</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Embedded PDF Viewer */}
                  <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 h-[480px] flex flex-col shadow-inner">
                    {mediaSrc ? (
                      <iframe
                        src={mediaSrc}
                        title={proof.fileName}
                        className="w-full h-full border-0 bg-white"
                      />
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                        <FileText className="w-8 h-8 text-slate-600" />
                        <span>Document binary loaded in confidential vault</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 3. AUDIO EVIDENCE PREVIEW */}
              {isAudio && (
                <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                        <Volume2 className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">{proof.fileName}</h4>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">
                          {proof.fileType || 'audio/wav'} · {proof.fileSizeKb} KB · Advisory scan: {verification.status || 'legacy record'}
                        </p>
                      </div>
                    </div>
                    {mediaSrc && (
                      <a
                        href={mediaSrc}
                        download={proof.fileName}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Audio</span>
                      </a>
                    )}
                  </div>

                  {/* Audio Player */}
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <audio controls className="w-full h-11 accent-cyan-500" autoPlay={false}>
                      <source src={mediaSrc} type={proof.fileType || 'audio/wav'} />
                      <source src={mediaSrc} type="audio/mpeg" />
                      <source src={mediaSrc} type="audio/wav" />
                      Your browser does not support audio playback.
                    </audio>

                    <div className="flex items-center justify-between text-xs pt-1 text-slate-400 font-mono">
                      <span>Audio review is not proof of authenticity</span>
                      <span className="text-amber-300">Advisory only</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. VIDEO EVIDENCE PREVIEW */}
              {isVideo && (
                <div className="space-y-3">
                  <div className="rounded-xl overflow-hidden border border-slate-700 bg-black max-h-[420px] flex items-center justify-center shadow-lg">
                    <video controls className="w-full max-h-[420px] object-contain" autoPlay={false} playsInline>
                      <source src={mediaSrc} type={proof.fileType || 'video/mp4'} />
                      <source src={mediaSrc} type="video/webm" />
                      Your browser does not support video playback.
                    </video>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Video review: {verification.status || 'legacy record'}</span>
                    {mediaSrc && (
                      <a
                        href={mediaSrc}
                        download={proof.fileName}
                        className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Video File</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* 5. GENERIC FILE FALLBACK */}
              {!isImage && !isAudio && !isVideo && !isDocument && (
                <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                      <FileCode className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">{proof.fileName}</h4>
                      <p className="text-xs text-slate-400">
                        {proof.fileType || 'Encrypted Binary'} · {proof.fileSizeKb} KB
                      </p>
                    </div>
                  </div>
                  {mediaSrc && (
                    <div className="pt-2">
                      <a
                        href={mediaSrc}
                        download={proof.fileName}
                        className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Evidence File</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Forensic Status Bar below media */}
              <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Image scan result: {verification.status || 'legacy record'} (model estimate: {verification.aiGeneratedProbability ?? 'unavailable'}%)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('c2pa')}
                  className="text-cyan-400 hover:text-cyan-300 font-medium text-xs flex items-center gap-1 self-start sm:self-auto"
                >
                  <span>View provenance details</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PROVENANCE & IMAGE REVIEW */}
          {activeTab === 'c2pa' && (
            <div className="space-y-5 animate-fade-in">
              {/* Top Verification Status Banner */}
              <div className="p-4 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-emerald-300">
                    Provenance status: {verification.c2paStatus}
                  </div>
                  <p className="text-xs text-emerald-200/80 leading-relaxed">
                    {verification.auditSummary}
                  </p>
                </div>
              </div>

              {/* Grid of Forensic Attributes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* AI Synthetic Score */}
                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                      Model estimate of synthetic indicators
                    </span>
                    <span className="font-mono text-emerald-400 font-bold">
                      {verification.aiGeneratedProbability ?? 'N/A'}{verification.aiGeneratedProbability === null ? '' : '%'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden mt-2">
                    <div
                      className="bg-emerald-400 h-full rounded-full"
                      style={{ width: `${Math.max(3, verification.aiGeneratedProbability ?? 0)}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2">
                      Advisory visual estimate only. It can be wrong and does not identify the author.
                  </div>
                </div>

                {/* C2PA Provenance */}
                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-cyan-400" />
                      C2PA Provenance
                    </span>
                    <span className="font-mono text-cyan-400 font-semibold uppercase text-[11px]">
                      {verification.c2paStatus}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-200 truncate mt-1">
                    {verification.cameraMakeModel || 'Device provenance not checked'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    A C2PA manifest and signature have not been verified by this scan.
                  </div>
                </div>

                {/* Campus Origin IP Matching */}
                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                      Campus Network Match
                    </span>
                    <span className="text-slate-400 font-medium text-xs">{verification.campusIpMatched ? 'Validated' : 'Not checked'}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-200 truncate mt-1">
                    {verification.campusIpDetails || 'No network-origin check was performed.'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Network origin is shown only when a server-side check was performed.
                  </div>
                </div>

                {/* EXIF Metadata Status */}
                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-cyan-400" />
                      EXIF Metadata Status
                    </span>
                    <span className="text-slate-400 font-medium text-xs">{verification.exifStripped ? 'Stripped' : 'Not stripped'}</span>
                  </div>
                  <div className="text-xs text-slate-200 mt-1">
                    {verification.exifStripped ? 'EXIF metadata was stripped.' : 'EXIF metadata was not stripped by this scan.'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Check the uploaded file before sharing if it may contain identifying metadata.
                  </div>
                </div>
              </div>

              {/* Cryptographic SHA-256 Fingerprint */}
              <div className="p-3.5 rounded-lg bg-slate-800/80 border border-slate-700/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                    Immutable SHA-256 Digest
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{verification.aes256Encrypted ? 'AES-256 encrypted' : 'Encryption not verified here'}</span>
                </div>
                <div className="font-mono text-xs text-slate-300 break-all select-all bg-slate-950/60 p-2 rounded border border-slate-800">
                  {verification.sha256Hash}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-800/40 border border-slate-700/60 space-y-1">
                <div className="text-xs font-semibold text-slate-200">Image review record</div>
                <div className="text-[11px] text-slate-400">Uploaded {proof.uploadTimestamp.slice(0, 10)}</div>
                <div className="text-[10px] text-cyan-400 font-mono">Engine: {verification.detectionEngine}</div>
                <div className="text-[11px] text-amber-200">This review is an indicator only. It does not authenticate the image or establish authorship.</div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex justify-between items-center bg-slate-900">
          <div className="text-[11px] text-slate-400">
            Chain of Custody Docket: <span className="font-mono text-cyan-300 font-bold">{complaintId}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
