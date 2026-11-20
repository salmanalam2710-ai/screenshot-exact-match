import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, Camera, CameraOff, Keyboard, Loader2, ScanLine, Search, SearchX, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/profitly/bits";
import { cameraSupported, createDetector } from "@/lib/barcode";
import { research } from "@/lib/research";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Scan a barcode — Profitly" },
      { name: "description", content: "Scan a product barcode with your camera or type it in to research resale prices." },
      { property: "og:title", content: "Scan a barcode — Profitly" },
      { property: "og:description", content: "Scan a product barcode to research resale prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScanPage,
});

type Phase =
  | { kind: "idle" }
  | { kind: "starting" }
  | { kind: "scanning" }
  | { kind: "looking-up"; code: string }
  | { kind: "no-match"; code: string }
  | { kind: "error"; reason: "denied" | "unsupported" | "no-camera" | "failed" | "lookup"; code?: string };

function ScanPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const loopRef = useRef<number | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [manual, setManual] = useState("");

  const stopCamera = useCallback(() => {
    if (loopRef.current) cancelAnimationFrame(loopRef.current);
    loopRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const lookup = useCallback(
    async (code: string) => {
      setPhase({ kind: "looking-up", code });
      try {
        const results = await research.search(code);
        actions.recordScan();
        const exact = results.find((r) => r.quality === "exact");
        if (exact) {
          navigate({ to: "/product/$id", params: { id: exact.product.id }, search: { m: "exact" } });
        } else {
          setPhase({ kind: "no-match", code });
        }
      } catch {
        setPhase({ kind: "error", reason: "lookup", code });
      }
    },
    [navigate],
  );

  const startCamera = async () => {
    if (!cameraSupported()) return setPhase({ kind: "error", reason: "unsupported" });
    setPhase({ kind: "starting" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      const detector = await createDetector();
      setPhase({ kind: "scanning" });

      let busy = false;
      let last = 0;
      const tick = async (t: number) => {
        loopRef.current = requestAnimationFrame(tick);
        if (busy || t - last < 250 || video.readyState < 2) return;
        busy = true;
        last = t;
        try {
          const codes = await detector.detect(video);
          const hit = codes.find((c) => /^\d{8,14}$/.test(c.rawValue)) ?? codes[0];
          if (hit?.rawValue) {
            stopCamera();
            if (navigator.vibrate) navigator.vibrate(60);
            void lookup(hit.rawValue);
          }
        } catch {
          // transient decode errors are normal; keep scanning
        } finally {
          busy = false;
        }
      };
      loopRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopCamera();
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") setPhase({ kind: "error", reason: "denied" });
      else if (name === "NotFoundError" || name === "OverconstrainedError") setPhase({ kind: "error", reason: "no-camera" });
      else setPhase({ kind: "error", reason: "failed" });
    }
  };

  const submitManual = (e: FormEvent) => {
    e.preventDefault();
    const code = manual.replace(/[\s-]/g, "");
    if (!/^\d{8,14}$/.test(code)) return;
    stopCamera();
    void lookup(code);
  };

  const manualValid = /^\d{8,14}$/.test(manual.replace(/[\s-]/g, ""));
  const cameraLive = phase.kind === "scanning" || phase.kind === "starting";

  return (
    <div className="animate-fade-up mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Scan a barcode</h1>
        <DemoBadge label="Demo catalogue" />
      </div>

      {/* Camera viewport */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-surface">
        <video
          ref={videoRef}
          playsInline
          muted
          className={cameraLive ? "absolute inset-0 size-full object-cover" : "hidden"}
          aria-label="Camera preview"
        />

        {cameraLive && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-[42%] w-[78%] rounded-xl [--scan-travel:calc(100%-4px)]">
              {["left-0 top-0 border-l-4 border-t-4 rounded-tl-xl", "right-0 top-0 border-r-4 border-t-4 rounded-tr-xl", "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-xl"].map((c) => (
                <span key={c} className={`absolute size-8 border-primary ${c}`} />
              ))}
              {phase.kind === "scanning" && <span className="scan-beam absolute inset-x-2 top-0 h-1 animate-scan-line rounded-full" />}
            </div>
          </div>
        )}

        {phase.kind === "idle" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-profit-soft text-primary">
              <Camera className="size-7" />
            </div>
            <p className="font-semibold">Use your camera to scan</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              We'll ask your browser for camera access. Video stays on your device — nothing is recorded or uploaded.
            </p>
            <Button className="mt-5" size="lg" onClick={startCamera}>
              <ShieldCheck /> Allow camera & start
            </Button>
          </div>
        )}

        {phase.kind === "starting" && (
          <div className="absolute inset-0 flex items-center justify-center bg-surface/70">
            <Loader2 className="size-8 animate-spin text-primary" aria-label="Starting camera" />
          </div>
        )}

        {phase.kind === "looking-up" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center" role="status">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="mt-3 font-semibold">Barcode found</p>
            <p className="tabular font-mono text-sm text-muted-foreground">{phase.code}</p>
            <p className="mt-1 text-xs text-muted-foreground">Looking it up…</p>
          </div>
        )}

        {phase.kind === "no-match" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center" role="alert">
            <SearchX className="size-8 text-muted-foreground" />
            <p className="mt-3 font-semibold">No match for this barcode</p>
            <p className="tabular font-mono text-sm text-muted-foreground">{phase.code}</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Only the demo catalogue is searchable right now — real barcode lookup isn't connected yet.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={startCamera}><ScanLine /> Scan again</Button>
              <Button asChild><Link to="/search" search={{ q: undefined }}><Search /> Search by name</Link></Button>
            </div>
          </div>
        )}

        {phase.kind === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center" role="alert">
            {phase.reason === "denied" || phase.reason === "no-camera" || phase.reason === "unsupported" ? (
              <CameraOff className="size-8 text-loss" />
            ) : (
              <AlertCircle className="size-8 text-loss" />
            )}
            <p className="mt-3 font-semibold">
              {phase.reason === "denied" && "Camera access was blocked"}
              {phase.reason === "no-camera" && "No camera found"}
              {phase.reason === "unsupported" && "Camera scanning isn't supported here"}
              {phase.reason === "failed" && "Couldn't start the camera"}
              {phase.reason === "lookup" && "Lookup failed"}
            </p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              {phase.reason === "denied" && "Allow camera access in your browser's site settings, then try again — or type the barcode below."}
              {phase.reason === "no-camera" && "This device doesn't seem to have a usable camera. Type the barcode below instead."}
              {phase.reason === "unsupported" && "Your browser doesn't allow camera access on this page. Type the barcode below instead."}
              {phase.reason === "failed" && "Another app may be using the camera. Close it and try again."}
              {phase.reason === "lookup" && "Check your connection and try again."}
            </p>
            {phase.reason !== "unsupported" && phase.reason !== "no-camera" && (
              <Button className="mt-4" variant="secondary" onClick={() => (phase.reason === "lookup" && phase.code ? lookup(phase.code) : startCamera())}>
                Try again
              </Button>
            )}
          </div>
        )}
      </div>

      {phase.kind === "scanning" && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">Hold the barcode flat inside the frame, about 15 cm away, in good light.</p>
          <Button variant="secondary" size="sm" onClick={() => { stopCamera(); setPhase({ kind: "idle" }); }}>
            Stop
          </Button>
        </div>
      )}

      {/* Manual entry */}
      <form onSubmit={submitManual} className="card-surface space-y-3 p-4">
        <label htmlFor="manual-barcode" className="flex items-center gap-2 text-sm font-semibold">
          <Keyboard className="size-4 text-muted-foreground" /> Type the barcode
        </label>
        <div className="flex gap-2">
          <input
            id="manual-barcode"
            inputMode="numeric"
            autoComplete="off"
            value={manual}
            onChange={(e) => setManual(e.target.value.replace(/[^\d\s-]/g, ""))}
            placeholder="e.g. 2001234567893"
            className="tabular h-12 min-w-0 flex-1 rounded-lg border border-input bg-surface px-3 font-mono text-base outline-none focus:border-primary"
            aria-describedby="manual-help"
          />
          <Button type="submit" size="lg" className="h-12" disabled={!manualValid || phase.kind === "looking-up"}>
            Look up
          </Button>
        </div>
        <p id="manual-help" className="text-xs text-muted-foreground">
          8–14 digits under the barcode lines. Try a demo code: <button type="button" className="font-mono text-primary underline-offset-2 hover:underline" onClick={() => setManual("2004567890126")}>2004567890126</button>
        </p>
      </form>

      <Button asChild variant="ghost" className="w-full">
        <Link to="/search" search={{ q: undefined }}>
          <Search /> Search by product name instead
        </Link>
      </Button>
    </div>
  );
}
