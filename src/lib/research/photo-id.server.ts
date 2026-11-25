import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { parseIdentification, type PhotoIdentification } from "./photo-id";

const PROMPT = `You identify second-hand products from a photo for a UK reseller.
Return JSON only. If the photo does not clearly show a product, set identified=false.
- productName: short human name, e.g. "Nike Air Max 90 trainers"
- brand / model: only if visible or clearly recognisable, else empty string
- searchPhrase: 2-6 words a buyer would type on eBay UK
- confidence: "high" only if brand and model are clearly identifiable, "medium" if fairly sure, else "low".`;

export async function identifyProductPhoto(imageDataUrl: string): Promise<PhotoIdentification> {
  try {
    const res = await generateResponse({
      model: "openai/gpt-6-astra",
      input: [{ role: "user", content: [
        { type: "input_text", text: PROMPT },
        { type: "input_image", image_url: imageDataUrl, detail: "low" },
      ] }],
      text: { format: { type: "json_schema", name: "identification", strict: true, schema: {
        type: "object", additionalProperties: false,
        required: ["identified", "productName", "brand", "model", "searchPhrase", "confidence"],
        properties: {
          identified: { type: "boolean" }, productName: { type: "string" }, brand: { type: "string" },
          model: { type: "string" }, searchPhrase: { type: "string" },
          confidence: { type: "string", enum: ["high", "medium", "low"] },
        },
      } } },
    });
    const text = res.output
      .flatMap((item) => (item.type === "message" ? item.content : []))
      .map((c) => (c.type === "output_text" ? c.text : ""))
      .join("");
    return parseIdentification(text);
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("photo-id gateway error", e.code, e.httpStatus);
      if (e.httpStatus === 402) throw new Error("Photo recognition is out of AI credits right now. Try again later.");
      if (e.httpStatus === 429) throw new Error("Too many photo checks at once. Wait a moment and try again.");
    } else console.error("photo-id error", e);
    throw new Error("Couldn't identify the photo. Try again, or search by name instead.");
  }
}
