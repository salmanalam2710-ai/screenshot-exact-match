/**
 * Browser-only barcode detection. Uses the native BarcodeDetector where available
 * (Chrome/Android), otherwise lazily loads the `barcode-detector` ponyfill (ZXing WASM).
 * Never import this from server code paths — it's loaded dynamically from the scan screen.
 */
export const RETAIL_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"] as const;

export interface Detector {
  detect(source: CanvasImageSource): Promise<{ rawValue: string; format: string }[]>;
}

export async function createDetector(): Promise<Detector> {
  const native = (globalThis as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
  if (native) {
    try {
      return new native({ formats: [...RETAIL_FORMATS] });
    } catch {
      // fall through to ponyfill
    }
  }
  const { BarcodeDetector } = await import("barcode-detector/ponyfill");
  return new BarcodeDetector({ formats: [...RETAIL_FORMATS] }) as unknown as Detector;
}

export function cameraSupported() {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}
