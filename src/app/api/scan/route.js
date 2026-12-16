import { NextResponse } from "next/server";
import crypto from "crypto";
import { query } from "@/lib/db";
import { client, isConfigured, RECEIPT_SYSTEM_PROMPT } from "@/lib/ai/client";
import { validateAIExtraction } from "@/lib/validators/schemas";
import { matchProduct } from "@/lib/utils/matching";

export async function POST(request) {
  const startTime = Date.now();
  
  try {
    const formData = await request.formData();
    const file = formData.get("image");
    const inputType = formData.get("inputType") || "receipt";

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // 1. Calculate SHA-256 hash for caching
    const buffer = Buffer.from(await file.arrayBuffer());
    const imageHash = crypto.createHash("sha256").update(buffer).digest("hex");

    // 2. Check cache
    const cachedScan = await query(
      "SELECT extracted_json FROM scans WHERE image_hash = $1",
      [imageHash]
    );

    if (cachedScan.rows.length > 0) {
      const cachedItems =
        typeof cachedScan.rows[0].extracted_json === "string"
          ? JSON.parse(cachedScan.rows[0].extracted_json)
          : cachedScan.rows[0].extracted_json;
      if (!Array.isArray(cachedItems)) {
        throw new Error("Cached scan extraction is invalid");
      }

      const refreshedResults = await Promise.all(
        cachedItems.map(async (item) => ({
          ...item,
          match: await matchProduct(item.item_text),
        }))
      );

      return NextResponse.json({ cached: true, results: refreshedResults });
    }

    // 3. Check if Groq is configured
    if (!isConfigured) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is not set or invalid. Add a key starting with 'gsk_' to .env.local" },
        { status: 503 }
      );
    }

    // 4. Call Groq Vision API
    console.log("🚀 Sending image to Groq Llama 3.2 Vision...");
    
    const base64Image = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";

    // Using the exact pattern from your demo code, but with a Vision model
    const completion = await client.chat.completions.create({
      // model: "llama-3.2-11b-vision-preview",
      //  // MUST use a vision model for images
        //  model: "llama-3.2-90b-vision",
         model: "qwen/qwen3.8-27b",
      messages: [
        {
          role: "system",
          content: RECEIPT_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Extract the grocery items from this image." },
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${base64Image}` },
            },
          ],
        },
      ],
      temperature: 0.1,
      response_format: { type: "json_object" },
    });

    const responseText = completion.choices[0]?.message?.content || "[]";
    
    // Clean markdown if the model accidentally adds it
    const cleanJson = responseText.replace(/```json|```/g, "").trim();
    
    // Find the JSON array in the response
    const start = cleanJson.indexOf("[");
    const end = cleanJson.lastIndexOf("]");
    const jsonString = start !== -1 && end !== -1 ? cleanJson.slice(start, end + 1) : "[]";
    
    const parsedData = JSON.parse(jsonString);
    
    // 5. Zod Runtime Validation
    const extractedItems = validateAIExtraction(parsedData);

    // 6. Run Matching Pipeline
    const matchedResults = await Promise.all(
      extractedItems.map(async (item) => {
        const match = await matchProduct(item.item_text);
        return { ...item, match: match };
      })
    );

    // 7. Save to database
    const executionTime = Date.now() - startTime;
    
    await query(
      `INSERT INTO scans (image_hash, input_type, extracted_json, result_json, execution_time_ms, estimated_cost_usd)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [imageHash, inputType, JSON.stringify(extractedItems), JSON.stringify(matchedResults), executionTime, 0.00001]
    );

    return NextResponse.json({
      cached: false,
      executionTimeMs: executionTime,
      results: matchedResults,
    });

  } catch (error) {
    console.error("Scan API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process scan" },
      { status: 500 }
    );
  }
}