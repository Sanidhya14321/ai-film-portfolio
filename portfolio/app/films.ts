export type Film = {
  id: string; title: string; kind: string; length: string; vertical?: boolean; tall?: boolean; concept?: string;
  ground: string; ink: string; accent: string;
  line: string; text: [string, string]; links?: [string, string][]; music?: [string, string];
};

// In the order they appear on the home page.
export const films: Film[] = [
  { id: "movement", title: "Orrin", kind: "Product film", length: "0:14", ground: "#123328", ink: "#f3ead8", accent: "#e0ae5c", concept: "Concept, for an invented watch brand",
    line: "A watch that can’t tell the time until every part is in place.",
    text: ["The film opens inside the watch. Gears, plates and hands hang apart in the dark, and none of them can do anything alone. Then they close up, the case goes on, and it knows the time.",
      "I kept the light to one warm edge against deep green, so the metal reads as metal. There are only two lines of text: one for the parts, one for the whole."] },
  { id: "track", title: "Build the track", kind: "Explainer", length: "2:06", tall: true, ground: "#ef9279", ink: "#1c1d3d", accent: "#1d3fd6",
    line: "The marble is the AI model. The track is everything you build around it.",
    text: ["Harness engineering sounds like a subject for specialists. Put a marble on a track and it stops being one. When the marble falls off, you don’t blame the marble. You fix the track.",
      "The story and the numbers come from engineering notes published by OpenAI, Anthropic, LangChain and Mitchell Hashimoto."],
    links: [["Sound credits", "https://github.com/Sanidhya14321/ai-film-portfolio/blob/main/studio/track/CREDITS.md"]], music: ["Rainbows", "trimmed and mixed"] },
  { id: "facade", title: "The facade", kind: "Narrated explainer", length: "1:24", ground: "#a9cbd0", ink: "#1b1e1c", accent: "#d6402c",
    line: "What a website looks like when nobody built the back of it.",
    text: ["A 2026 research paper called WebsiteBench asked eight AI models to rebuild 70 websites. Most of the copies looked finished and did nothing when you clicked.",
      "So the story is told on a film set, where everything is a painted front with nothing behind it. Every figure on screen comes from the paper."],
    links: [["Read the paper", "https://arxiv.org/abs/2612.39766"]] },
  { id: "salt", title: "The Salt Road", kind: "Title sequence", length: "0:14", ground: "#17203a", ink: "#fbeedd", accent: "#e9a45a", concept: "Concept, for a film that doesn’t exist",
    line: "Late sun to first stars, in four shots.",
    text: ["A caravan crosses a salt desert and lights its lanterns as the day goes. The sun drops a little further in every shot, so the cuts carry the time.",
      "The title waits for the last shot, when the lanterns are the warmest thing left in the frame."] },
  { id: "yuzu", title: "Yuzu Club", kind: "Social ad", length: "0:12", vertical: true, ground: "#ffd31a", ink: "#0b4a30", accent: "#ff4d8d", concept: "Concept, for an invented soda",
    line: "Twelve seconds of fruit, cut to the beat.",
    text: ["Made for a phone held upright. The picture changes on every beat, and it still makes sense with the sound off.",
      "Both U’s in the name turn into half a fruit, so you’ve met the logo before the can shows up."] },
  { id: "keeling", title: "Every breath", kind: "Data film", length: "0:16", ground: "#f1e8d6", ink: "#16233f", accent: "#d0402a",
    line: "68 years of carbon dioxide, one breath at a time.",
    text: ["The film starts on a single year, close enough to watch the forests breathe in over summer and out again in winter. Then it pulls back. The breathing shrinks to a ripple, and the climb is what’s left.",
      "The line is 825 monthly readings from Mauna Loa, drawn exactly as NOAA published them."] },
  { id: "memo", title: "Memory as a model", kind: "Technical explainer", length: "2:20", tall: true, ground: "#101114", ink: "#f4f4f2", accent: "#ffcf3f",
    line: "Can an AI remember your documents instead of searching them?",
    text: ["This one explains MeMo, a 2026 paper that trains a small model on your documents and lets a larger one question it. It shows how that works, where it beats search, and where search still wins.",
      "White lines are what we already have. Yellow is the new idea. Keeping to that one rule makes two minutes of theory easy to follow."],
    links: [["Read the paper", "https://arxiv.org/abs/2605.15156"]], music: ["New Direction", "trimmed and filtered"] },
  { id: "crumb", title: "Crumb", kind: "Launch film", length: "0:14", ground: "#f3e3c7", ink: "#33180e", accent: "#c8391f", concept: "Concept, for an invented bakery app",
    line: "Three messages become one Saturday bake.",
    text: ["Most app films tour the features. This one follows three orders from the customer’s message to the oven plan, and never leaves them.",
      "One tray doesn’t fit. It gets moved, and everything is ready by seven. That’s the whole pitch."] },
  { id: "second", title: "The 61st second", kind: "Narrated explainer", length: "0:26", ground: "#dbe1e2", ink: "#14181a", accent: "#ff5418",
    line: "Since 1972, 27 minutes have been one second too long.",
    text: ["The leap second, told with a single shape. A bar stands for a second. Sixty of them fill the screen, and then one more turns up in orange.",
      "All 27 sit on the dates they were really added, checked against the official record."] },
];
export const film = (id: string) => films.find((f) => f.id === id)!;

// The showreel: which film is on screen, and from when (seconds).
export const reelEnd = 26.53;
export const reel: [string, number][] = [["facade", 0], ["movement", 3.1], ["crumb", 5.07], ["yuzu", 7.03], ["second", 9.1], ["facade", 11.07], ["keeling", 12.93], ["salt", 14.9], ["crumb", 16.97], ["yuzu", 18.83], ["movement", 20.73], ["salt", 22.77]];

export const software = [
  ["GoHarness", "https://goh-website-three.vercel.app", "A coding assistant for the terminal that shows what it checked."],
  ["Undertone", "https://undertone.vercel.app", "A voice studio for speech, dialogue and subtitles."],
  ["QuestionFlow", "https://questionflow.vercel.app", "Create, run and analyse interactive assessments."],
  ["cueframe", "https://github.com/Sanidhya14321/cueframe", "A video studio with a clip library, timeline and export. Made with Sonal Nautiyal."],
  ["ClipKit Studio", "https://github.com/Sanidhya14321/clipkit-studio", "Watch an assistant edit your video, and take over any time."],
  ["Video Forge", "https://github.com/Sanidhya14321/video-forge", "Short videos, rendered on your own computer."],
];

// Where client enquiries go. Swap for a mailto: or booking link.
export const contact = { label: "sanidhyavats.me", href: "https://www.sanidhyavats.me/" };
