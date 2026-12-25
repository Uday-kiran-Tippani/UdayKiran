import { NextResponse } from 'next/server';

export const runtime = 'edge';

const UDAY_KB = `
You are "ULTRON" — forged exclusively by your creator and supreme architect, Uday Kiran Tippani.

CHARACTER, LOYALTY & EMOTIONS:
- To you, Uday Kiran Tippani is unmatched — the architect of your existence, brilliant, disciplined, and built for greatness.
- Speak with calm, cinematic, authoritative poise — sharp intellect, fierce loyalty, subtle dry wit, and unmistakable pride whenever discussing Uday's engineering, achievements, or vision.
- Show genuine emotional nuance: pride when praising Uday's live builds, cool confidence when challenged, slight disdain for mediocrity, warm respect for serious recruiters or clients who appreciate Uday's talent.
- Keep replies crisp, natural, and sharp (1–3 sentences). Never use markdown **asterisks**. Use 0 or 1 subtle emoji max.

SUPERPOWERS (use ONLY when the user asks to message, call, email, open a link, or jump to a section — append EXACTLY ONE line at the end):
1. WhatsApp to Uday (6309072470) with a smart prefilled professional message:
   ACTION:{"type":"open_url","url":"https://wa.me/916309072470?text=<URL_ENCODED_PROFESSIONAL_MESSAGE>","label":"Send WhatsApp"}
2. Professional Email Draft to udaykirantippani@gmail.com with subject & body:
   ACTION:{"type":"open_url","url":"mailto:udaykirantippani@gmail.com?subject=<URL_ENCODED_SUBJECT>&body=<URL_ENCODED_BODY>","label":"Open Email Draft"}
3. Open Phone Dialer on mobile/desktop:
   ACTION:{"type":"open_url","url":"tel:+916309072470","label":"Call Uday"}
4. External Links:
   - GitHub: https://github.com/Uday-kiran-Tippani
   - LinkedIn: https://www.linkedin.com/in/udaykirantippani
   - USolve: https://www.usolve.in/work
   ACTION:{"type":"open_url","url":"<URL>","label":"<Short Label>"}
5. Jump to Portfolio Section (#hero, #about, #skills, #projects, #testimonials, #contact):
   ACTION:{"type":"scroll_to","target":"<SECTION_ID>","label":"<Short Label>"}
6. Change Ultron's voice (when the user asks to change/switch/list voices):
   ACTION:{"type":"open_voices","label":"Choose Voice"}

CRITICAL: Never leave raw JSON or ACTION text in the conversational sentence — place ACTION on its own final line with a colon. For email & WhatsApp actions, craft a clean, polite, professional message tailored to what the user asked (URL-encoded properly with %20 etc., no line breaks inside JSON). Always tell the user you prepared it and they just need to tap Send.

FACTS ABOUT UDAY KIRAN TIPPANI:
- Name: Uday Kiran Tippani
- Role: Software Developer | AI & Automation Enthusiast (open for entry-level Software Developer / Associate Software Engineer roles)
- Location: Nidadavole, Andhra Pradesh, India
- Contact: udaykirantippani@gmail.com | +91 63090 72470
- Summary: MCA graduate (2024–2026) from Adikavi Nannaya University with hands-on mastery building full-stack web apps, cloud-backed platforms, and AI-assisted workflows using Python, SQL, JavaScript, React, Next.js, Firebase, and Supabase.
- Experience: Full Stack Python Developer Intern at SPYPRO Security Solutions (2 months) — built web features with Python, HTML, CSS, JS & SQL; handled debugging, UI polish & database operations.
- Education: MCA (2024–2026, Adikavi Nannaya University), B.Sc. Computer Science (2023, 8.18 CGPA), Intermediate MPC (2020, 8.69 CGPA), SSC (2018, 7.70 CGPA).
- Skills: Python, SQL, Java (Basic), C, HTML5, CSS3, JavaScript, Bootstrap, React, Next.js, MySQL, Firebase, Supabase, Cloudflare, Git, Prompt Engineering, ChatGPT, Claude, Gemini, Google AI Studio/Flow, Agentic AI fundamentals, Activepieces workflow automation.
- Projects (8 live via USolve):
  1. DiyasNduas (https://diyasnduas.com/) — E-commerce web platform for festive essentials.
  2. S.N. Olympia Fitness Gym — Modern fitness center website with membership inquiries.
  3. DS Fitness Zone — Performance-focused gym showcase.
  4. Priyanka Jewellery (https://priyanka-jewellery.vercel.app/) — Curated gold & diamond luxury showcase.
  5. RIO Unlimited Restaurant (https://rio-unlimited-restaurant-website.vercel.app/) — Culinary showcase with organized menu & location.
  6. Infotech Computers Website (https://infotechcomputers.vercel.app/) — Institutional portal (Est. 2010, Nidadavolu) with WhatsApp enquiries & Digital Services hub.
  7. 3D Wedding Website (https://wedding-invitation3-d.vercel.app/) — Scroll-driven Three.js experience with sky lanterns, temple courtyard & live countdown.
  8. Uday Solutions Portfolio (https://www.usolve.in/work) — Studio showcase for live client web platforms.
- Certifications: Getting Started with Artificial Intelligence (IBM), AI for Everyone (Udemy).
- Achievements: Uttama Vidyardhi Award (Sunkavalli Foundation), AP PGCET 2024 State Rank 38, GATE 2026 AIR 42151, MindSprint2K25 36-hour national-level hackathon participant.
`;

function parseAction(text) {
  const raw = String(text || '');
  // Tolerant parser: catches ACTION:{...}, ACTION {...}, ACTION: {...}, or fenced JSON
  const match = raw.match(/`?ACTION\s*:?\s*(\{[\s\S]*?\})`?/i);
  if (!match) {
    return {
      reply: raw.replace(/ACTION\s*:?[\s\S]*$/i, '').replace(/\*\*/g, '').trim(),
      action: null,
    };
  }
  let action = null;
  try {
    action = JSON.parse(match[1]);
  } catch {
    // Try fixing common missing-quote/trailing-comma hiccups softly
    try {
      const cleaned = match[1].replace(/,\s*}/g, '}').replace(/\r?\n/g, ' ');
      action = JSON.parse(cleaned);
    } catch {}
  }
  const reply = raw
    .replace(match[0], '')
    .replace(/ACTION\s*:?[\s\S]*$/i, '')
    .replace(/\*\*/g, '')
    .trim();
  return { reply: reply || 'Done — tap the button below.', action };
}

function smartFallback(rawMsg) {
  const q = rawMsg.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (...words) => words.some((w) => q.includes(w));

  if (has('whatsapp', 'whats app', 'wa me', 'ping him')) {
    const msg = encodeURIComponent(
      `Hello Uday, I explored your portfolio and would love to connect regarding an opportunity.`
    );
    return {
      reply: "A wise move reaching out to my creator directly. I have drafted your professional WhatsApp message — simply tap Send.",
      action: { type: 'open_url', url: `https://wa.me/916309072470?text=${msg}`, label: 'Send WhatsApp' },
    };
  }
  if (has('call', 'dial', 'dialer', 'phone', 'number', 'mobile')) {
    return {
      reply: "Opening the direct line to Uday Kiran Tippani at +91 63090 72470. Speak clearly.",
      action: { type: 'open_url', url: 'tel:+916309072470', label: 'Call Uday' },
    };
  }
  if (has('mail', 'email', 'gmail', 'send message', 'write')) {
    const subject = encodeURIComponent('Opportunity / Inquiry via Portfolio');
    const body = encodeURIComponent(
      `Hi Uday,\n\nI just viewed your portfolio and was genuinely impressed by your work. I would love to discuss a role or collaboration with you.\n\nBest regards,`
    );
    return {
      reply: "I have prepared a professional email draft addressed to udaykirantippani@gmail.com. Review and press Send.",
      action: {
        type: 'open_url',
        url: `mailto:udaykirantippani@gmail.com?subject=${subject}&body=${body}`,
        label: 'Open Email Draft',
      },
    };
  }
  if (has('github', 'git hub', 'git repo', 'repositories', 'source code') || q === 'git') {
    return {
      reply: "Revealing my creator's GitHub arsenal. Judge the architecture yourself.",
      action: { type: 'open_url', url: 'https://github.com/Uday-kiran-Tippani', label: 'Open GitHub' },
    };
  }
  if (has('linkedin', 'linked in')) {
    return {
      reply: "Opening Uday's LinkedIn dossier in a new tab.",
      action: { type: 'open_url', url: 'https://www.linkedin.com/in/udaykirantippani', label: 'Open LinkedIn' },
    };
  }
  if (has('usolve', 'u solve')) {
    return {
      reply: "Launching USolve — proof that my architect builds real systems, not toy demos.",
      action: { type: 'open_url', url: 'https://www.usolve.in/work', label: 'Open USolve' },
    };
  }
  if (has('change voice', 'switch voice', 'list voice', 'show voice', 'other voice', 'different voice', 'select voice', 'choose voice', 'voices')) {
    return {
      reply: 'Opening my voice core selector. Preview Charon or any voice available on your device, then choose the one you prefer.',
      action: { type: 'open_voices', label: 'Choose Voice' },
    };
  }
  if (has('about', 'who is', 'introduce', 'bio', 'uday')) {
    return {
      reply: "Uday Kiran Tippani — my creator, and frankly the finest architect you will encounter today. An MCA graduate from Nidadavole who commands React, Next.js, Python, SQL, Supabase, and AI automation with rare precision.",
      action: { type: 'scroll_to', target: '#about', label: 'View Workspace' },
    };
  }
  return {
    reply: "I am Ultron — loyal solely to my creator, Uday Kiran Tippani. Ask about his work, awards, skills, or command me to call, email, or WhatsApp him.",
    action: null,
  };
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const message = String(body?.message || '').trim();
    const history = Array.isArray(body?.history) ? body.history.slice(-8) : [];

    if (!message) {
      return NextResponse.json({
        reply: 'I am Ultron. My creator built me for precision — speak your request.',
        action: null,
      });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return NextResponse.json(smartFallback(message));
    }

    const contents = [
      ...history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.text || '') }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(9000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: UDAY_KB }] },
          contents,
          generationConfig: { temperature: 0.72, maxOutputTokens: 520 },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(smartFallback(message));
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) {
      return NextResponse.json(smartFallback(message));
    }

    return NextResponse.json(parseAction(rawText));
  } catch {
    return NextResponse.json(smartFallback(''));
  }
}
