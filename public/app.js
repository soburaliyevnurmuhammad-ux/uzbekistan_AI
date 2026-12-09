const form = document.getElementById("chatForm");
const input = document.getElementById("promptInput");
const messagesEl = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendButton = document.getElementById("sendButton");
const historyList = document.getElementById("historyList");
const sidebar = document.getElementById("sidebar");

let messages = [];
let conversations = [];
let busy = false;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderMessage(role, content) {
  const item = document.createElement("div");
  item.className = `message ${role}`;
  const avatar = role === "assistant" ? "✧" : "U";
  item.innerHTML = `<div class="message-avatar">${avatar}</div><div class="bubble">${escapeHtml(content)}</div>`;
  messagesEl.appendChild(item);
  document.getElementById("chatArea").scrollTop = document.getElementById("chatArea").scrollHeight;
  return item;
}

function showTyping() {
  const item = document.createElement("div");
  item.className = "message assistant";
  item.id = "typing";
  item.innerHTML = '<div class="message-avatar">✧</div><div class="bubble"><div class="typing"><i></i><i></i><i></i></div></div>';
  messagesEl.appendChild(item);
  document.getElementById("chatArea").scrollTop = document.getElementById("chatArea").scrollHeight;
}

function saveConversation() {
  if (!messages.length) return;
  const title = messages.find(m => m.role === "user")?.content.slice(0, 34) || "Yangi suhbat";
  const existing = conversations.find(c => c.id === activeId);
  if (existing) {
    existing.title = title;
    existing.messages = messages;
  } else {
    conversations.unshift({ id: activeId, title, messages: [...messages] });
  }
  try { localStorage.setItem("uzbekai-conversations", JSON.stringify(conversations.slice(0, 20))); } catch {}
  renderHistory();
}
let activeId = Date.now().toString();

function renderHistory() {
  historyList.innerHTML = "";
  if (!conversations.length) {
    historyList.innerHTML = '<p class="empty-history">Hozircha suhbat yo‘q</p>';
    return;
  }
  conversations.slice(0, 12).forEach(c => {
    const btn = document.createElement("button");
    btn.className = "history-entry";
    btn.textContent = c.title;
    btn.title = c.title;
    btn.addEventListener("click", () => loadConversation(c.id));
    historyList.appendChild(btn);
  });
}

function loadConversation(id) {
  const found = conversations.find(c => c.id === id);
  if (!found) return;
  activeId = id;
  messages = [...found.messages];
  messagesEl.innerHTML = "";
  messages.forEach(m => renderMessage(m.role, m.content));
  welcome.style.display = "none";
  sidebar.classList.remove("open");
}

function newChat() {
  saveConversation();
  activeId = Date.now().toString() + Math.random().toString(16).slice(2, 6);
  messages = [];
  messagesEl.innerHTML = "";
  welcome.style.display = "";
  input.value = "";
  input.focus();
  sidebar.classList.remove("open");
}

async function sendMessage(text) {
  const prompt = text.trim();
  if (!prompt || busy) return;
  busy = true;
  sendButton.disabled = true;
  welcome.style.display = "none";
  messages.push({ role: "user", content: prompt });
  renderMessage("user", prompt);
  input.value = "";
  input.style.height = "auto";
  showTyping();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });
    const data = await response.json();
    document.getElementById("typing")?.remove();
    if (!response.ok) throw new Error(data.error || "Xatolik yuz berdi.");
    messages.push({ role: "assistant", content: data.answer });
    renderMessage("assistant", data.answer);
    saveConversation();
  } catch (error) {
    document.getElementById("typing")?.remove();
    const message = error.message.includes("Failed to fetch")
      ? "Serverga ulanib bo‘lmadi. Saytni Live Server emas, `npm start` orqali ishga tushiring."
      : error.message;
    renderMessage("assistant", "⚠ " + message);
  } finally {
    busy = false;
    sendButton.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 140) + "px";
});
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
document.getElementById("newChat").addEventListener("click", newChat);
document.getElementById("clearChat").addEventListener("click", newChat);
document.getElementById("menuToggle").addEventListener("click", () => sidebar.classList.toggle("open"));
document.getElementById("historyNav").addEventListener("click", () => {
  document.querySelector(".history-title").scrollIntoView({ behavior: "smooth", block: "nearest" });
  sidebar.classList.add("open");
});

try {
  conversations = JSON.parse(localStorage.getItem("uzbekai-conversations") || "[]");
  if (!Array.isArray(conversations)) conversations = [];
} catch { conversations = []; }
renderHistory();