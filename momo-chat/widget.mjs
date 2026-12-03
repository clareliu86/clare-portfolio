import { assistantName, catalog, knownIds, questions, quickAnswer } from './catalog.mjs';
import { mountSupport } from './support-widget.mjs';

const config = document.querySelector('script[data-momo-chat]');
const endpoint = config?.dataset.momoChat;
const root = new URL('../', import.meta.url);
const recordingSession = endpoint && globalThis.crypto?.randomUUID?.();
const recordingPreference = 'cc-save-chat';
const localized = {
  zh: {
    launcher: `打开 ${assistantName} 对话`, close: '收起对话',
    intro: '想看作品、试玩游戏，还是找 Clare 的联系方式？',
    placeholder: '问我一个关于作品的问题…', send: '发送',
    waiting: `${assistantName} 正在想…`, quick: '正在使用站内快捷问答', offline: '正在使用浏览器里的快捷问答', chat: '对话', you: '你',
    recording: `保存对话约 30 天，用于人工改进 ${assistantName}。请勿输入个人信息。`
  },
  en: {
    launcher: `Open ${assistantName} chat`, close: 'Close chat',
    intro: 'Want to find a project, try a game, or get in touch with Clare?',
    placeholder: 'Ask me about the work…', send: 'Send',
    waiting: `${assistantName} is thinking…`, quick: 'Quick answers are active', offline: 'Quick answers are running in your browser', chat: 'Conversation', you: 'You',
    recording: `Save this chat for about 30 days so the site owner can improve ${assistantName}. Avoid sharing personal information.`
  }
};

const widget = document.createElement('aside');
widget.className = 'momo-chat';
widget.innerHTML = `
  <button type="button" class="momo-launcher" aria-haspopup="dialog" aria-expanded="false" aria-controls="momo-dialog">
    <span class="momo-dots" aria-hidden="true">•••</span>
  </button>
  <dialog class="momo-dialog" id="momo-dialog" aria-labelledby="momo-title">
    <header class="momo-header">
      <span class="momo-avatar" aria-hidden="true"></span>
      <h2 id="momo-title">${assistantName}</h2>
      <button type="button" class="momo-close"><span aria-hidden="true">×</span></button>
    </header>
    <div class="momo-scroll">
      <p class="momo-welcome"></p>
      <div class="momo-log" role="log" aria-live="polite" aria-relevant="additions"></div>
    </div>
    <div class="momo-controls">
      <div class="momo-suggestions"></div>
      <label class="momo-recording" hidden>
        <input type="checkbox" checked>
        <span></span>
      </label>
      <form class="momo-form">
        <input type="text" name="message" maxlength="500" autocomplete="off" required>
        <button class="momo-send" type="submit"></button>
      </form>
      <p class="momo-status" role="status"></p>
    </div>
  </dialog>`;
document.body.append(widget);

const launcher = widget.querySelector('.momo-launcher');
const dialog = widget.querySelector('.momo-dialog');
const close = widget.querySelector('.momo-close');
const form = widget.querySelector('.momo-form');
const input = form.elements.message;
const send = widget.querySelector('.momo-send');
const log = widget.querySelector('.momo-log');
const scroll = widget.querySelector('.momo-scroll');
const status = widget.querySelector('.momo-status');
const suggestions = widget.querySelector('.momo-suggestions');
const recordingLabel = widget.querySelector('.momo-recording');
const saveChat = recordingLabel.querySelector('input');
recordingLabel.hidden = !recordingSession;
try {
  saveChat.checked = sessionStorage.getItem(recordingPreference) !== 'off';
} catch {
  // The checkbox remains available without browser storage.
}
saveChat.addEventListener('change', () => {
  try {
    sessionStorage.setItem(recordingPreference, saveChat.checked ? 'on' : 'off');
  } catch {
    // The visitor's choice still applies to the current page.
  }
});
const history = [];
let pending = false;
let mode = endpoint ? 'ai' : 'quick';
let skipModelUntil = 0;
let currentQuestions = ['play', 'interaction', 'contact'];

const pageLanguage = () => document.documentElement.lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
const updateSupportLabels = mountSupport(dialog, endpoint, pageLanguage);

function languageFor(question) {
  if (/[\u3400-\u9fff]/u.test(question)) return 'zh';
  return /[a-z]{2,}\s+[a-z]{2,}/i.test(question) ? 'en' : pageLanguage();
}

function renderSuggestions() {
  suggestions.replaceChildren(...currentQuestions.map(id => {
    const button = document.createElement('button');
    button.type = 'button';
    button.disabled = pending;
    button.textContent = questions[id][pageLanguage()];
    button.addEventListener('click', () => submit(button.textContent));
    return button;
  }));
}

function updateLauncher() {
  const copy = localized[pageLanguage()];
  launcher.setAttribute('aria-label', dialog.open ? copy.close : copy.launcher);
  launcher.setAttribute('aria-expanded', String(dialog.open));
}

function updateLabels() {
  const copy = localized[pageLanguage()];
  updateSupportLabels();
  updateLauncher();
  widget.querySelector('.momo-welcome').textContent = copy.intro;
  close.setAttribute('aria-label', copy.close);
  log.setAttribute('aria-label', copy.chat);
  input.setAttribute('aria-label', copy.placeholder);
  input.placeholder = copy.placeholder;
  send.textContent = copy.send;
  recordingLabel.querySelector('span').textContent = copy.recording;
  status.textContent = pending ? copy.waiting : copy[mode] || '';
  renderSuggestions();
}

function addMessage(role, content, links = [], lang = pageLanguage()) {
  const box = document.createElement('div');
  box.className = 'momo-message momo-' + role;
  box.lang = lang === 'zh' ? 'zh-CN' : 'en';
  const label = document.createElement('span');
  label.className = 'momo-reader';
  label.textContent = (role === 'user' ? localized[lang].you : assistantName) + ' ';
  const body = document.createElement('p');
  body.textContent = content;
  box.append(label, body);

  const safeLinks = knownIds(links, catalog);
  if (safeLinks.length) {
    const actions = document.createElement('div');
    actions.className = 'momo-actions';
    actions.append(...safeLinks.map(id => {
      const item = catalog[id];
      const url = new URL(item.href, root);
      if (url.pathname.endsWith('/work.html') || url.pathname.endsWith('/contact.html')) {
        url.searchParams.set('lang', lang === 'zh' ? 'zh-CN' : 'en');
      }
      const link = document.createElement('a');
      link.href = url.href;
      link.textContent = item.labels?.[lang] ?? item.title;
      if (id === 'play') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      } else {
        link.addEventListener('click', () => dialog.close());
      }
      return link;
    }));
    box.append(actions);
  }
  log.append(box);
  if (log.childElementCount > 40) log.firstElementChild.remove();
  scroll.scrollTop = scroll.scrollHeight;
}

async function requestReply(messages, lang) {
  if (endpoint && Date.now() >= skipModelUntil) {
    try {
      const result = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages, lang,
          ...(recordingSession && saveChat.checked && {
            recording: { sessionId: recordingSession, turnId: crypto.randomUUID() }
          })
        }),
        signal: AbortSignal.timeout(12_000)
      });
      if (result.ok) {
        const answer = await result.json();
        if (typeof answer.reply === 'string' && answer.reply.trim() && answer.reply.length <= 1000) return answer;
      }
    } catch {
      // The public project answers remain available if the online service is down.
    }
    skipModelUntil = Date.now() + 30_000;
  }
  return { ...quickAnswer(messages, lang), mode: 'offline' };
}

async function submit(question) {
  const content = question.trim();
  if (pending || !content || content.length > 500) return;
  const lang = languageFor(content);
  history.push({ role: 'user', content });
  addMessage('user', content, [], lang);
  pending = true;
  input.value = '';
  send.disabled = true;
  updateLabels();

  const result = await requestReply(history.slice(-7), lang);
  mode = ['ai', 'offline'].includes(result.mode) ? result.mode : 'quick';
  history.push({ role: 'assistant', content: result.reply });
  if (history.length > 8) history.splice(0, history.length - 8);
  addMessage('assistant', result.reply, result.links, lang);
  currentQuestions = knownIds(result.followUps, questions);
  pending = false;
  send.disabled = false;
  updateLabels();
  if (dialog.open) input.focus({ preventScroll: true });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  submit(input.value);
});
function closeChat(restoreFocus = true) {
  dialog.close();
  updateLauncher();
  if (restoreFocus) launcher.focus({ preventScroll: true });
}

launcher.addEventListener('click', () => {
  if (dialog.open) {
    closeChat();
    return;
  }
  dialog.show();
  close.focus({ preventScroll: true });
  updateLauncher();
});
close.addEventListener('click', () => closeChat());
dialog.addEventListener('close', updateLauncher);
document.addEventListener('keydown', event => {
  if (dialog.open && event.key === 'Escape' && widget.contains(document.activeElement)) {
    event.preventDefault();
    closeChat();
  }
});
document.addEventListener('click', event => {
  if (dialog.open && !event.composedPath().includes(widget)) closeChat(false);
});
new MutationObserver(updateLabels).observe(document.documentElement, { attributeFilter: ['lang'] });
updateLabels();
