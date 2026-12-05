"use client";

import { FormEvent, useMemo, useState } from "react";

type Message = { role: "assistant" | "user"; text: string };

const quickQuestions = [
  "What kind of food do you serve?",
  "How do I make a reservation?",
  "I want to ask about catering",
  "Where are you located?",
];

function answerFor(question: string) {
  const q = question.toLowerCase();
  if (q.includes("cater") || q.includes("event") || q.includes("party")) {
    return "We can help get your catering or event inquiry to the Nephews team. Share your event date, estimated guest count, and the best way to reach you. A team member will confirm menu options, availability, and pricing.";
  }
  if (q.includes("reserv") || q.includes("table") || q.includes("book")) {
    return "You can call Nephews at (423) 802-2753 to confirm table availability. You can also send a reservation request through the restaurant website. A request is not confirmed until the team approves it.";
  }
  if (q.includes("where") || q.includes("address") || q.includes("location") || q.includes("directions")) {
    return "Nephews Bar Grill is at 4380 Dorris St, Chattanooga, TN 37410. You can call (423) 802-2753 if you need help before visiting.";
  }
  if (q.includes("hour") || q.includes("open") || q.includes("close")) {
    return "Hours can change, so we don't want to give you outdated information. Please call (423) 802-2753 or check Nephews' Facebook page for today's hours.";
  }
  if (q.includes("menu") || q.includes("food") || q.includes("eat") || q.includes("serve")) {
    return "Nephews is a neighborhood bar and grill known online for Southern comfort food, ribs, rib tips, grilled chicken, catfish, whiting, burgers, and more. Menu items and availability can change, so call (423) 802-2753 for today's offerings.";
  }
  return "Thanks for reaching out to Nephews! I can help with menu questions, location, reservation requests, and catering inquiries. For anything that needs staff confirmation, call (423) 802-2753.";
}

export default function AssistantDemoPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Hey there! Welcome to Nephews Bar Grill. What can I help you with today?" },
  ]);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [activeTab, setActiveTab] = useState<"chat" | "reservation" | "catering">("chat");

  const starterCount = useMemo(() => messages.filter((m) => m.role === "user").length, [messages]);

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((current) => [...current, { role: "user", text: trimmed }, { role: "assistant", text: answerFor(trimmed) }]);
    setDraft("");
  }

  async function submitInquiry(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    const form = e.currentTarget;
    const values = new FormData(form);
    const contact = String(values.get("contact") || "").trim();
    const isEmail = contact.includes("@");
    const dateValue = String(values.get("requested_date") || "");
    const partyValue = String(values.get("party_size") || "");
    const payload = {
      name: String(values.get("name") || "").trim(),
      phone: isEmail ? null : contact,
      email: isEmail ? contact : null,
      inquiry_type: activeTab === "reservation" ? "reservation" : "catering",
      requested_date: dateValue || null,
      party_size: partyValue ? Number(partyValue) : null,
      message: String(values.get("message") || "").trim(),
      marketing_opt_in: values.get("marketing_opt_in") === "on",
    };
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) {
      setSubmitError("The request system is not configured yet. Please call (423) 802-2753.");
      setSubmitting(false);
      return;
    }
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/restaurant_inquiries`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Request could not be submitted.");
      setSent(true);
      form.reset();
    } catch {
      setSubmitError("We couldn't send that request. Please call (423) 802-2753 instead.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="demo-shell">
      <style jsx global>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #10100f; color: #f8f4eb; font-family: Arial, Helvetica, sans-serif; }
        button, input, textarea { font: inherit; }
        .demo-shell { min-height: 100vh; padding: 30px 20px 60px; background: radial-gradient(circle at 15% 0%, #342512 0, transparent 34%), #10100f; }
        .demo-wrap { max-width: 1080px; margin: 0 auto; }
        .demo-top { display:flex; align-items:center; justify-content:space-between; gap:18px; padding: 8px 0 26px; border-bottom:1px solid #39342b; }
        .demo-brand { font-weight:900; letter-spacing:.13em; font-size:18px; }
        .demo-brand span { display:block; color:#d4a84e; font-size:9px; letter-spacing:.32em; margin-top:5px; }
        .demo-pill { border:1px solid #8b6b32; color:#e8c77d; border-radius:999px; padding:8px 12px; font-size:10px; letter-spacing:.15em; font-weight:700; }
        .demo-hero { padding:54px 0 34px; max-width:740px; }
        .eyebrow { color:#d4a84e; letter-spacing:.22em; font-size:10px; font-weight:800; }
        .demo-hero h1 { font-size:clamp(38px, 7vw, 68px); line-height:.98; letter-spacing:-.055em; margin:16px 0; }
        .demo-hero h1 em { color:#d4a84e; font-style:normal; }
        .demo-hero p { color:#b9b2a6; line-height:1.7; max-width:610px; font-size:15px; }
        .demo-grid { display:grid; grid-template-columns: minmax(0, 1.15fr) minmax(280px, .85fr); gap:22px; align-items:start; }
        .panel { background:#191816; border:1px solid #38332b; border-radius:18px; overflow:hidden; box-shadow:0 24px 70px #0006; }
        .panel-head { padding:18px 20px; border-bottom:1px solid #39342b; display:flex; align-items:center; justify-content:space-between; gap:12px; }
        .panel-head strong { font-size:13px; letter-spacing:.04em; }
        .online { color:#a8c48d; font-size:10px; letter-spacing:.12em; }
        .chat-body { height:390px; overflow:auto; padding:20px; display:flex; flex-direction:column; gap:13px; }
        .bubble { max-width:88%; padding:12px 14px; border-radius:14px; font-size:13px; line-height:1.55; white-space:pre-wrap; }
        .bubble.assistant { background:#29251f; color:#f4eee2; border:1px solid #41392d; align-self:flex-start; border-bottom-left-radius:4px; }
        .bubble.user { background:#b98a38; color:#17130d; align-self:flex-end; border-bottom-right-radius:4px; font-weight:600; }
        .quick { display:flex; flex-wrap:wrap; gap:8px; padding:0 20px 16px; }
        .quick button, .tab { background:#211f1b; border:1px solid #514630; color:#e9d8b7; padding:9px 11px; border-radius:999px; font-size:11px; cursor:pointer; }
        .quick button:hover, .tab.active { background:#3b2d17; border-color:#b98a38; }
        .composer { display:flex; gap:9px; padding:15px 18px; border-top:1px solid #39342b; }
        .composer input, .field input, .field textarea { width:100%; background:#11100e; border:1px solid #494237; color:#fff; border-radius:10px; padding:12px; outline:none; }
        .composer input:focus, .field input:focus, .field textarea:focus { border-color:#c49a4c; }
        .send, .gold-button { background:#c99a43; color:#17130d; border:0; border-radius:10px; padding:0 17px; font-weight:800; cursor:pointer; }
        .side { padding:22px; }
        .side h2 { font-size:21px; margin:0 0 9px; }
        .side p { color:#b9b2a6; font-size:13px; line-height:1.65; }
        .tabs { display:flex; gap:8px; margin-bottom:18px; }
        .tab { border-radius:9px; }
        .info-list { display:grid; gap:12px; margin:22px 0; }
        .info-item { display:flex; gap:11px; align-items:flex-start; color:#e8dfcf; font-size:12px; line-height:1.5; }
        .info-icon { color:#d4a84e; font-size:16px; width:18px; }
        .field { display:grid; gap:7px; margin:13px 0; color:#d9cfbd; font-size:11px; font-weight:700; letter-spacing:.04em; }
        .field textarea { min-height:78px; resize:vertical; }
        .gold-button { min-height:43px; width:100%; margin-top:6px; }
        .disclaimer { border-top:1px solid #39342b; margin-top:24px; padding-top:16px; color:#8f887d; font-size:10px; line-height:1.6; }
        .foot { color:#777066; font-size:10px; margin-top:24px; text-align:center; }
        @media (max-width:760px) { .demo-grid { grid-template-columns:1fr; } .demo-hero { padding-top:38px; } .chat-body { height:340px; } .demo-top { align-items:flex-start; } }
      `}</style>
      <div className="demo-wrap">
        <header className="demo-top">
          <div className="demo-brand">NEPHEWS<span>BAR GRILL • CHATTANOOGA</span></div>
          <div className="demo-pill">AI ASSISTANT CONCEPT</div>
        </header>

        <section className="demo-hero">
          <div className="eyebrow">A BETTER WAY TO CONNECT WITH CUSTOMERS</div>
          <h1>GOOD FOOD.<br /><em>GOOD ENERGY.</em><br />QUICK ANSWERS.</h1>
          <p>A preview of how an always-available restaurant assistant could answer common questions and help turn customer interest into reservation and catering inquiries.</p>
        </section>

        <section className="demo-grid">
          <div className="panel">
            <div className="panel-head"><strong>Chat with Nephews</strong><span className="online">● DEMO MODE</span></div>
            <div className="chat-body" aria-live="polite">
              {messages.map((message, index) => <div key={index} className={`bubble ${message.role}`}>{message.text}</div>)}
            </div>
            <div className="quick">
              {quickQuestions.map((question) => <button key={question} onClick={() => sendMessage(question)}>{question}</button>)}
            </div>
            <form className="composer" onSubmit={(e) => { e.preventDefault(); sendMessage(draft); }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask Nephews a question..." aria-label="Message" />
              <button className="send" type="submit">Send</button>
            </form>
          </div>

          <aside className="panel side">
            <div className="tabs">
              <button className={`tab ${activeTab === "chat" ? "active" : ""}`} onClick={() => { setActiveTab("chat"); setSent(false); setSubmitError(""); }}>Restaurant info</button>
              <button className={`tab ${activeTab === "reservation" ? "active" : ""}`} onClick={() => { setActiveTab("reservation"); setSent(false); setSubmitError(""); }}>Reservation</button>
              <button className={`tab ${activeTab === "catering" ? "active" : ""}`} onClick={() => { setActiveTab("catering"); setSent(false); setSubmitError(""); }}>Catering</button>
            </div>
            {activeTab === "chat" ? <>
              <h2>Here when customers need us.</h2>
              <p>Give guests a quick path to useful information while keeping the restaurant team in control of confirmations and special requests.</p>
              <div className="info-list">
                <div className="info-item"><span className="info-icon">⌖</span><span>4380 Dorris St, Chattanooga, TN 37410</span></div>
                <div className="info-item"><span className="info-icon">☎</span><span>(423) 802-2753</span></div>
                <div className="info-item"><span className="info-icon">◷</span><span>Hours and availability should be confirmed with the restaurant.</span></div>
                <div className="info-item"><span className="info-icon">✦</span><span>Menu information is a starting point and should be approved by Nephews.</span></div>
              </div>
              <a className="gold-button" href="tel:+14238022753" style={{display:"flex",alignItems:"center",justifyContent:"center",textDecoration:"none"}}>Call Nephews</a>
            </> : <>
              <h2>{activeTab === "reservation" ? "Request a table" : "Interested in catering?"}</h2>
              <p>{activeTab === "reservation" ? "Send a reservation request. Your table is not confirmed until a Nephews team member contacts you." : "Tell the team about your event. They will follow up to discuss options, availability, and pricing."}</p>
              {sent ? <div className="info-item" role="status"><span className="info-icon">✓</span><span>Your request was submitted. The Nephews team will need to contact you to confirm details.</span></div> : <form onSubmit={submitInquiry}>
                <label className="field">Your name<input name="name" required minLength={2} maxLength={100} placeholder="Name" /></label>
                <label className="field">Phone or email<input name="contact" required placeholder="Best number or email" /></label>
                <label className="field">{activeTab === "reservation" ? "Requested date" : "Event date"}<input name="requested_date" type="date" required={activeTab === "reservation"} /></label>
                <label className="field">{activeTab === "reservation" ? "Party size" : "Estimated guests"}<input name="party_size" type="number" min="1" max="30" required={activeTab === "reservation"} placeholder="Number of guests" /></label>
                <label className="field">{activeTab === "reservation" ? "Additional details" : "Tell us about your event"}<textarea name="message" required minLength={5} maxLength={2000} placeholder={activeTab === "reservation" ? "Preferred time and any special requests..." : "Event type, location, menu needs, and anything else..."} /></label>
                <label className="field" style={{display:"flex",gridTemplateColumns:"18px 1fr",alignItems:"center",fontWeight:400,letterSpacing:0}}><input name="marketing_opt_in" type="checkbox" style={{width:16}} /> I agree to receive occasional updates from Nephews. Optional.</label>
                {submitError && <p role="alert" style={{color:"#ffb4a9"}}>{submitError}</p>}
                <button className="gold-button" type="submit" disabled={submitting}>{submitting ? "Sending..." : activeTab === "reservation" ? "Send reservation request" : "Send catering inquiry"}</button>
              </form>}
            </>}
            <div className="disclaimer">The chat still uses sample responses. Reservation requests are not confirmed bookings. Customer inquiry forms require the Nephews team to approve this system before public use; marketing updates are optional and unchecked by default.</div>
          </aside>
        </section>
        <div className="foot">NEPHEWS BAR GRILL • CUSTOMER EXPERIENCE DEMO • NOT A LIVE BOOKING SYSTEM</div>
      </div>
    </main>
  );
}
