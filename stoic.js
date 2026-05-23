const c = {
  reset:   "\x1b[0m",
  bold:    "\x1b[1m",
  dim:     "\x1b[2m",
  italic:  "\x1b[3m",
  cyan:    "\x1b[36m",
  yellow:  "\x1b[33m",
  green:   "\x1b[32m",
  magenta: "\x1b[35m",
  blue:    "\x1b[34m",
  white:   "\x1b[97m",
  gray:    "\x1b[90m",
};

function wrap(text, width) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= width) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function printLines(text, color, indent = "  ", width = 56) {
  wrap(text, width).forEach(l => console.log(color + indent + l + c.reset));
}

function divider(char = "─", width = 62) {
  console.log(c.gray + char.repeat(width) + c.reset);
}

const today = new Date().toLocaleDateString("en-US", {
  weekday: "long", year: "numeric", month: "long", day: "numeric",
});

process.stdout.write(c.dim + c.gray + "  Consulting the Stoics...\r" + c.reset);

const res = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "llama3.2",
    stream: false,
    messages: [
      {
        role: "system",
        content: `You are a Stoic philosophy expert. Generate a daily Stoic reading.
Format your response EXACTLY with these labels on separate lines:
THEME: [a single Stoic concept or virtue]
QUOTE: [an authentic or inspired Stoic quote, 1-3 sentences]
AUTHOR: [Stoic philosopher name, with approximate dates]
EXPLANATION: [2-3 sentences connecting the quote to modern daily life]
REFLECTION: [one thoughtful question to carry through the day]`,
      },
      {
        role: "user",
        content: `Give me the Daily Stoic reading for ${today}.`,
      },
    ],
  }),
});

if (!res.ok) {
  console.error(`\nOllama error: ${res.status} ${res.statusText}`);
  console.error("Make sure Ollama is running and llama3.2 is installed.");
  console.error("Run: ollama pull llama3.2");
  process.exit(1);
}

const data = await res.json();
const text = data.message.content;

process.stdout.write("  " + " ".repeat(40) + "\r");

function extract(label) {
  return text.match(new RegExp(`${label}:\\s*(.+?)(?=\\n[A-Z]+:|$)`, "s"))?.[1]?.trim();
}

const theme       = extract("THEME");
const quote       = extract("QUOTE");
const author      = extract("AUTHOR");
const explanation = extract("EXPLANATION");
const reflection  = extract("REFLECTION");

console.log();
console.log(c.bold + c.cyan  + "  ❆ THE DAILY STOIC" + c.reset);
console.log(c.dim  + c.gray  + "  " + today + c.reset);
console.log();
divider("═");
console.log();

if (theme) {
  console.log(c.bold + c.yellow + "  THEME" + c.reset);
  console.log(c.bold + c.white  + "  " + theme + c.reset);
  console.log();
}

if (quote) {
  console.log(c.bold + c.magenta + "  QUOTE" + c.reset);
  printLines(`"${quote}"`, c.italic + c.white);
  console.log();
  if (author) console.log(c.dim + c.cyan + "      — " + author + c.reset);
  console.log();
}

divider();
console.log();

if (explanation) {
  console.log(c.bold + c.green + "  MEANING" + c.reset);
  printLines(explanation, c.white);
  console.log();
}

divider();
console.log();

if (reflection) {
  console.log(c.bold + c.blue + "  TODAY'S QUESTION" + c.reset);
  printLines(reflection, c.italic + c.white);
  console.log();
}

divider("═");
console.log();
console.log(c.dim + c.gray + "  Live according to nature. Practice virtue." + c.reset);
console.log();
