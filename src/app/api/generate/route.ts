import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const SARVAM_API_KEY = process.env.SARVAM_API_KEY;

    if (!SARVAM_API_KEY) {
      return NextResponse.json({ error: "Missing Sarvam API Key" }, { status: 500 });
    }

    const response = await axios.post(
      "https://api.sarvam.ai/v2/chat/completions",
      {
        model: "sarvam-105b",
        messages: [
          {
            role: "system",
            content: "You are an expert web developer. Generate ONLY valid HTML, CSS, and JS in a single block. Use Tailwind CSS via CDN. Output should be ready to be rendered in an iframe."
          },
          { role: "user", content: prompt }
        ],
      },
      {
        headers: {
          "api-subscription-key": SARVAM_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const code = response.data.choices[0].message.content;
    return NextResponse.json({ code });
  } catch (error: any) {
    console.error("Sarvam API Error:", error.response?.data || error.message);
    return NextResponse.json({ error: "Failed to generate code" }, { status: 500 });
  }
}
