const preference = 'cc-human-session';
const protocol = 'cc-support';

const copy = {
  zh: {
    entry: '在线聊天', entryUnavailable: '在线聊天（暂未开启）',
    back: '返回 CC', enter: '联系 Clare', send: '发送',
    body: '你的消息', email: '回复邮箱（选填）', you: '你', reconnecting: '连接中…',
    online: 'Clare 在线。发送第一条消息后等待接入。',
    offline: 'Clare 暂时离线。可以留言并留下邮箱，方便回复。',
    retention: '这段人工对话约保留 30 天。',
    waiting: '消息已送达，正在等待 Clare 接入。', active: 'Clare 已接入',
    closed: '这次对话已结束。', reset: '发起新对话', error: '消息未发送，请重试。',
    rate: '消息发送太快，请稍等片刻。'
  },
  en: {
    entry: 'Live chat', entryUnavailable: 'Live chat (not available yet)',
    back: 'Back to CC', enter: 'Contact Clare', send: 'Send',
    body: 'Your message', email: 'Reply email (optional)', you: 'You', reconnecting: 'Connecting…',
    online: 'Clare is online. Send a message to request a chat.',
    offline: 'Clare is away. Leave a message and an email address for a reply.',
    retention: 'Human chat messages are kept for about 30 days.',
    waiting: 'Message sent. Waiting for Clare to join.', active: 'Clare has joined',
    closed: 'This chat has ended.', reset: 'Start a new chat', error: 'Message could not be sent. Try again.',
    rate: 'You are sending messages too quickly. Please wait and try again.'
  }
};

function loadSession() {
  try {
    const { id, token } = JSON.parse(sessionStorage.getItem(preference)) ?? {};
    if (typeof id === 'string' && typeof token === 'string') return { id, token };
  } catch {
    // The live chat works within this page without browser storage.
  }
  return null;
}

function storeSession(session) {
  try {
    if (session) sessionStorage.setItem(preference, JSON.stringify(session));
    else sessionStorage.removeItem(preference);
  } catch {
    // The chat can still continue while the page stays open.
  }
}

export function mountSupport(dialog, endpoint, pageLanguage) {
  const transfer = dialog.querySelector('.momo-transfer');
  if (!endpoint || !globalThis.crypto?.randomUUID) {
    return () => { transfer.textContent = copy[pageLanguage()].entryUnavailable; };
  }
  const base = new URL('/support/', endpoint);
  const panel = document.createElement('section');
  panel.className = 'momo-support';
  panel.innerHTML = `
    <div class="momo-support-top"><h3></h3><button type="button" class="momo-support-back"></button></div>
    <p class="momo-support-state" role="status"></p>
    <div class="momo-support-log" role="log" aria-live="polite"></div>
    <form class="momo-support-form">
      <label><span></span><textarea name="body" required maxlength="1000" rows="2"></textarea></label>
      <label class="momo-support-email"><span></span><input type="email" name="email" maxlength="254" autocomplete="email"></label>
      <button name="send" type="submit"></button>
    </form>
    <button type="button" class="momo-support-reset" hidden></button>
    <p class="momo-support-error" role="status"></p>
    <p class="momo-support-retention"></p>`;
  panel.hidden = true;
  dialog.append(panel);

  const form = panel.querySelector('form');
  const state = panel.querySelector('.momo-support-state');
  const log = panel.querySelector('.momo-support-log');
  const error = panel.querySelector('.momo-support-error');
  const back = panel.querySelector('.momo-support-back');
  const reset = panel.querySelector('.momo-support-reset');
  let session = loadSession();
  let socket, reconnect, attempt, draft;
  let available = false;
  let online = false;
  let phase = '';
  let messages = [];
  let errorKey = '';
  let syncing = false;
  let syncAgain = false;
  let lastSequence;

  async function request(path, credentials, payload) {
    const headers = {};
    if (credentials) headers.Authorization = `Bearer ${credentials.token}`;
    if (payload) headers['Content-Type'] = 'application/json';
    return fetch(new URL(path, base), {
      method: payload ? 'POST' : 'GET', headers, body: payload && JSON.stringify(payload),
      signal: AbortSignal.timeout(8000)
    });
  }

  function paint() {
    const strings = copy[pageLanguage()];
    transfer.textContent = available ? strings.entry : strings.entryUnavailable;
    panel.querySelector('h3').textContent = strings.enter;
    back.textContent = strings.back;
    reset.textContent = strings.reset;
    form.querySelector('label span').textContent = strings.body;
    panel.querySelector('.momo-support-email span').textContent = strings.email;
    panel.querySelector('.momo-support-retention').textContent = strings.retention;
    form.elements.send.textContent = strings.send;
    state.textContent = session ? strings[phase || 'reconnecting'] : strings[online ? 'online' : 'offline'];
    error.textContent = strings[errorKey] || '';
    panel.querySelector('.momo-support-email').hidden = Boolean(session);
    form.hidden = phase === 'closed';
    reset.hidden = phase !== 'closed';
    log.hidden = messages.length === 0;
    log.replaceChildren(...messages.map(message => {
      const card = document.createElement('div');
      card.className = `momo-message momo-${message.sender === 'visitor' ? 'user' : 'assistant'}`;
      const author = document.createElement('strong');
      author.textContent = message.sender === 'visitor' ? strings.you : 'Clare';
      const body = document.createElement('p');
      body.textContent = message.body;
      card.append(author, body);
      return card;
    }));
    const newest = messages.at(-1)?.sequence;
    if (newest !== lastSequence) log.scrollTop = log.scrollHeight;
    lastSequence = newest;
  }

  function forgetSession() {
    clearTimeout(reconnect);
    const old = socket;
    socket = null;
    old?.close();
    session = null;
    attempt = null;
    draft = null;
    phase = '';
    messages = [];
    errorKey = '';
    storeSession(null);
    paint();
  }

  async function sync() {
    if (!session) return;
    if (syncing) {
      syncAgain = true;
      return;
    }
    syncing = true;
    const current = session;
    try {
      const result = await request(`sessions/${current.id}`, current);
      if (current !== session) return;
      if (result.status === 404) return forgetSession();
      if (!result.ok) return;
      const updated = await result.json();
      if (current !== session) return;
      phase = updated.session.status;
      messages = updated.messages;
      paint();
    } catch {
      // A reconnect or the next refresh fetches missed messages.
    } finally {
      syncing = false;
      if (syncAgain) {
        syncAgain = false;
        sync();
      }
    }
  }

  function connect() {
    if (!session || socket) return;
    const url = new URL(`sessions/${session.id}/live`, base);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    const live = new WebSocket(url, [protocol, session.token]);
    socket = live;
    live.addEventListener('open', sync);
    live.addEventListener('message', sync);
    live.addEventListener('close', () => {
      if (socket !== live) return;
      socket = null;
      reconnect = setTimeout(connect, 3000);
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const body = form.elements.body.value.trim();
    const email = form.elements.email.value.trim();
    if (!body || form.elements.send.disabled) return;
    form.elements.send.disabled = true;
    if (draft?.body !== body || (!session && draft?.email !== email)) {
      draft = { body, email, clientId: crypto.randomUUID() };
    }
    const outgoing = session || (attempt ??= { id: crypto.randomUUID(), token: crypto.randomUUID() });
    const opening = !session;
    errorKey = '';
    try {
      const response = await request(`sessions/${outgoing.id}/${opening ? 'start' : 'message'}`, outgoing, draft);
      if (!response.ok) {
        errorKey = response.status === 429 ? 'rate' : 'error';
        if (response.status === 409) sync();
        return;
      }
      session = outgoing;
      attempt = null;
      draft = null;
      storeSession(session);
      if (form.elements.body.value.trim() === body) form.reset();
      phase ||= 'waiting';
      connect();
      sync();
    } catch {
      errorKey = 'error';
    } finally {
      form.elements.send.disabled = false;
      paint();
    }
  });

  async function probe() {
    let status;
    try {
      const result = await request('status');
      if (result.ok) status = await result.json();
    } catch {
      // The contact page is available as a fallback.
    }
    available = typeof status?.online === 'boolean';
    online = status?.online === true;
    paint();
  }

  transfer.addEventListener('click', event => {
    if (!available || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    panel.hidden = false;
    dialog.classList.add('momo-support-active');
    back.focus();
    probe();
    connect();
    sync();
  });
  back.addEventListener('click', () => {
    panel.hidden = true;
    dialog.classList.remove('momo-support-active');
    transfer.focus();
  });
  reset.addEventListener('click', () => {
    forgetSession();
    probe();
    form.elements.body.focus();
  });
  setInterval(() => { if (!panel.hidden && dialog.open) sync(); }, 20000);
  probe();
  return paint;
}
