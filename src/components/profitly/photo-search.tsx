import { Camera, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export function PhotoSearchButton() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="xl" className="w-full">
          <Camera /> Search by photo
          <Badge variant="muted" className="ml-1">Prototype</Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border bg-popover">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageOff className="size-5 text-muted-foreground" /> Photo search isn't connected yet
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Identifying products from a photo needs an image-recognition service, which hasn't been set up. Until then,
            scan the barcode or search by brand and model — that's also more accurate for resale pricing.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
