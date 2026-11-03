// In-memory and browser-session media vault for high-resolution grievance proofs (images, PDFs, audio, video)
// Prevents localStorage 5MB quota errors while ensuring 100% real-time fidelity across role switching

const memoryMediaVault = new Map<string, string>();

export function storeProofMedia(proofId: string, base64OrUrl: string): void {
  if (!proofId || !base64OrUrl) return;
  memoryMediaVault.set(proofId, base64OrUrl);

  if (typeof window !== 'undefined') {
    try {
      // Also cache in sessionStorage if small enough
      if (base64OrUrl.length < 2 * 1024 * 1024) {
        sessionStorage.setItem(`aegis_proof_${proofId}`, base64OrUrl);
      }
    } catch {
      // Ignore session storage quota errors; in-memory cache remains active
    }
  }
}

export function retrieveProofMedia(proofId: string): string | undefined {
  if (!proofId) return undefined;
  if (memoryMediaVault.has(proofId)) {
    return memoryMediaVault.get(proofId);
  }

  if (typeof window !== 'undefined') {
    try {
      const fromSession = sessionStorage.getItem(`aegis_proof_${proofId}`);
      if (fromSession) {
        memoryMediaVault.set(proofId, fromSession);
        return fromSession;
      }
    } catch {
      // Ignore
    }
  }

  return undefined;
}
