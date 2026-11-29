import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import About from "@/models/About";
import Offer from "@/models/Offer";
import Contact from "@/models/Contact";

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  await connectToDatabase();
  const about = await About.findOne().lean();
  const offers = await Offer.find().lean();
  const contact = await Contact.findOne().lean();

  const aboutText = (about as any)?.content?.replace(/<[^>]*>/g, "") || "No about info yet.";
  const projectsText = offers
    .map((o: any) => `- ${o.title}: ${o.description} (Tags: ${(o.tags || []).join(", ")})`)
    .join("\n");
  const contactText = (contact as any)?.email
    ? `Email: ${(contact as any).email}`
    : "No contact info shared yet.";

  const systemPrompt = `You are AskAditya, a friendly and capable assistant on Aditya's developer portfolio website. Use the portfolio context below for personal facts about Aditya, his skills, projects, availability, and contact details. You can also answer normal visitor questions and general questions about web development, AI, JavaScript, Next.js, design, freelancing, and related topics using your general knowledge. Keep answers concise, practical, and easy to understand. If a question asks for a private fact about Aditya that is not in the context, say you do not have that detail and suggest using the contact form. Never invent project results, client names, pricing, dates, or personal information. Do not claim to have taken actions outside this chat. For ambiguous questions, ask one short clarifying question. Format responses using simple Markdown — use **bold** for emphasis, bullets where helpful, and short paragraphs. Avoid wide tables because this is a small chat widget.

About Aditya:
${aboutText}

Projects:
${projectsText || "No projects listed yet."}

Contact:
${contactText}`;

  const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      temperature: 0.7,
      max_tokens: 500,
    }),
  });

  const data = await groqRes.json();

  if (!groqRes.ok) {
    return NextResponse.json({ error: "Chat service unavailable" }, { status: 500 });
  }

  const reply = data.choices?.[0]?.message?.content || "Sorry, I couldn't process that.";

  return NextResponse.json({ reply });
}
