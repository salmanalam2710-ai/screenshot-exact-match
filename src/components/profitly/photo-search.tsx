import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, Camera, ImageIcon, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { identifyPhoto } from "@/lib/research/photo-id.functions";
import type { PhotoIdentification } from "@/lib/research/photo-id";

type Phase =
  | { kind: "pick" }
  | { kind: "identifying"; preview: string }
  | { kind: "result"; preview: string; result: PhotoIdentification }
  | { kind: "error"; preview?: string | undefined; message: string };

/** Shrink a photo to a small JPEG before sending it for identification. */
async function shrink(file: File, max = 768): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = () => rej(new Error("That file isn't a photo we can read."));
      el.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const confidenceLabel = { high: "High confidence", medium: "Medium confidence", low: "Low confidence" } as const;

export function PhotoSearchButton() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "pick" });
  const [phrase, setPhrase] = useState("");
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const identify = useServerFn(identifyPhoto);
  const navigate = useNavigate();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    let preview: string | undefined;
    try {
      preview = await shrink(file);
      setPhase({ kind: "identifying", preview });
      const result = await identify({ data: { image: preview } });
      setPhrase(result.searchPhrase);
      setPhase({ kind: "result", preview, result });
    } catch (e) {
      setPhase({ kind: "error", preview, message: e instanceof Error ? e.message : "Couldn't identify the photo." });
    }
  };

  const reset = () => setPhase({ kind: "pick" });
  const search = () => {
    const q = phrase.trim();
    if (!q) return;
    setOpen(false);
    navigate({ to: "/search", search: { q } });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="xl" className="w-full">
          <Camera /> Search by photo
          <Badge variant="muted" className="ml-1">AI guess</Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border bg-popover">
        <DialogHeader>
          <DialogTitle>Search by photo</DialogTitle>
          <DialogDescription>
            AI guesses the product from your photo. Check the guess before searching — barcodes are more accurate.
          </DialogDescription>
        </DialogHeader>

        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden"
          onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
        <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
          onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />

        {"preview" in phase && phase.preview && (
          <img src={phase.preview} alt="Your photo" className="mx-auto max-h-48 rounded-lg object-contain" />
        )}

        {phase.kind === "pick" && (
          <div className="grid gap-2 sm:grid-cols-2">
            <Button size="lg" onClick={() => cameraRef.current?.click()}><Camera /> Take photo</Button>
            <Button size="lg" variant="secondary" onClick={() => galleryRef.current?.click()}><ImageIcon /> Choose from gallery</Button>
          </div>
        )}

        {phase.kind === "identifying" && (
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" /> Identifying…
          </p>
        )}

        {phase.kind === "result" && (phase.result.identified ? (
          <div className="space-y-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{phase.result.productName}</p>
                <Badge variant="muted">{confidenceLabel[phase.result.confidence]}</Badge>
              </div>
              {(phase.result.brand || phase.result.model) && (
                <p className="text-sm text-muted-foreground">
                  {[phase.result.brand, phase.result.model].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
            <label className="block text-sm font-medium" htmlFor="photo-phrase">Search for</label>
            <Input id="photo-phrase" value={phrase} onChange={(e) => setPhrase(e.target.value)} />
            <div className="grid gap-2 sm:grid-cols-2">
              <Button onClick={search} disabled={!phrase.trim()}><Search /> Search eBay</Button>
              <Button variant="secondary" onClick={reset}>Try another photo</Button>
            </div>
          </div>
        ) : (
          <Fallback message="We couldn't tell what this is. Try a clearer photo of the item or its label, or type what you're looking for."
            phrase={phrase} setPhrase={setPhrase} onSearch={search} onRetry={reset} />
        ))}

        {phase.kind === "error" && (
          <Fallback message={phase.message} phrase={phrase} setPhrase={setPhrase} onSearch={search} onRetry={reset} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Fallback(props: { message: string; phrase: string; setPhrase: (v: string) => void; onSearch: () => void; onRetry: () => void }) {
  return (
    <div className="space-y-3">
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-loss" /> {props.message}
      </p>
      <Input aria-label="Search by name" placeholder="e.g. Nintendo Switch Lite" value={props.phrase}
        onChange={(e) => props.setPhrase(e.target.value)} />
      <div className="grid gap-2 sm:grid-cols-2">
        <Button onClick={props.onSearch} disabled={!props.phrase.trim()}><Search /> Search eBay</Button>
        <Button variant="secondary" onClick={props.onRetry}>Try another photo</Button>
      </div>
    </div>
  );
}
