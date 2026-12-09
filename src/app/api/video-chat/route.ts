import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    const text = (message || "").toLowerCase();
    const apiKey = process.env.SARVAM_API_KEY;

    // 1. Try Sarvam AI for smart Hindi/English command understanding
    if (apiKey) {
      try {
        const res = await fetch("https://api.sarvam.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-subscription-key": apiKey,
          },
          body: JSON.stringify({
            model: "sarvam-m",
            messages: [
              {
                role: "system",
                content:
                  'You are a video editor assistant. Understand Hindi, Hinglish, or English commands and respond ONLY in valid JSON with this exact format: {"reply":"short friendly confirmation in same language","actions":{"preset":"none|cinematic|vintage|bw","brightness":100,"contrast":100,"saturate":100,"speed":1,"startTime":null,"endTime":null,"overlayText":null,"triggerExport":false}}. Only include fields that the user asked to change.',
              },
              { role: "user", content: message },
            ],
            temperature: 0.2,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const raw = data?.choices?.[0]?.message?.content || "";
          const jsonMatch = raw.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            return NextResponse.json(JSON.parse(jsonMatch[0]));
          }
        }
      } catch {
        // Fallback to local parser if API times out
      }
    }

    // 2. Smart Local Fallback (Works even offline/without API)
    const actions: Record<string, any> = {};
    let reply = "Command apply kar diya gaya hai!";

    if (text.includes("cinematic") || text.includes("movie")) {
      actions.preset = "cinematic";
      reply = "Cinematic look apply kar diya hai!";
    } else if (text.includes("black") || text.includes("b&w") || text.includes("bw")) {
      actions.preset = "bw";
      reply = "Black & White filter laga diya hai!";
    } else if (text.includes("vintage") || text.includes("purana") || text.includes("retro")) {
      actions.preset = "vintage";
      reply = "Vintage retro filter laga diya hai!";
    } else if (text.includes("normal") || text.includes("reset") || text.includes("hatao")) {
      actions.preset = "none";
      actions.brightness = 100;
      actions.contrast = 100;
      actions.saturate = 100;
      actions.speed = 1;
      actions.overlayText = "";
      reply = "Saare filters aur effects reset kar diye hain.";
    }

    if (text.includes("slow") || text.includes("dheere") || text.includes("0.5")) {
      actions.speed = 0.5;
      reply = "Video ko 0.5x slow-motion kar diya hai!";
    } else if (text.includes("fast") || text.includes("tez") || text.includes("2x")) {
      actions.speed = 2;
      reply = "Video ki speed 2x fast kar di hai!";
    }

    if (text.includes("bright") || text.includes("roshni") || text.includes("ujala")) {
      actions.brightness = 135;
      reply = "Video ki brightness badha di hai!";
    }

    const textMatch = message.match(/(?:text|likho|caption)\s*[:\-]?\s*(.+)/i);
    if (textMatch && textMatch[1]) {
      actions.overlayText = textMatch[1].trim();
      reply = `Video par "${actions.overlayText}" likh diya hai!`;
    }

    if (text.includes("export") || text.includes("download") || text.includes("save")) {
      actions.triggerExport = true;
      reply = "Video export aur download start kar raha hoon...";
    }

    return NextResponse.json({ reply, actions });
  } catch {
    return NextResponse.json(
      { reply: "Command samajh nahi aaya, dobara try karein.", actions: {} },
      { status: 200 }
    );
  }
}
