import { createServerFn } from "@tanstack/react-start";
import { validateImageDataUrl } from "./photo-id";
import { identifyProductPhoto } from "./photo-id.server";

export const identifyPhoto = createServerFn({ method: "POST" })
  .validator((input: { image: string }) => ({ image: validateImageDataUrl(input?.image) }))
  .handler(({ data }) => identifyProductPhoto(data.image));
