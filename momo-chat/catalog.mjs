export const assistantName = 'CC';

function project(title, id, zh, en) {
  return { title, href: 'work.html?project=' + id, zh, en };
}

export const catalog = {
  paradise: project('PARADISE 樂園', 'game-experience-01',
    '以香港废弃医院为背景的网页逃脱游戏。玩家寻找物资、做选择，最后进入三个可能的结局之一。',
    'A browser escape game set in an abandoned Hong Kong hospital. Players gather supplies and make choices that lead to one of three endings.'),
  flow: {
    title: 'Paradise',
    href: 'work.html?project=game-experience-01&section=flow',
    labels: { zh: '看流程图', en: 'View flowchart' },
    zh: '项目页的游戏流程与分支图展示了玩家在哪里做选择，以及选择如何通往不同结局。',
    en: 'The case study has a game flowchart showing where players make choices and how the story branches.'
  },
  play: {
    title: 'Paradise',
    href: 'paradise.html',
    labels: { zh: '打开网页游戏', en: 'Play the web game' },
    zh: '可以直接在浏览器试玩 Paradise。',
    en: 'Paradise can be played directly in the browser.'
  },
  virtu: project('VirtuStage', 'product-service-virt',
    '虚拟演唱会平台，围绕观众与表演者的实时互动展开。',
    'A VR concert platform built around live interactions between performers and audiences.'),
  proplan: project('ProPlan PetsLife', 'product-service-proplan',
    '用 AI 辅助宠物主人做出日常照护决策。',
    'An AI-assisted service for everyday pet care decisions.'),
  serene: project('Serene Horizons', 'product-service-01',
    '为无障碍旅游设计的虚拟现实体验。',
    'A virtual reality concept for making travel experiences more accessible.'),
  dreams: project('DREAM SCAPE', 'product-service-02',
    '以数字日记记录并回顾梦境的 AI 平台。',
    'An AI platform for recording and revisiting dreams in a digital journal.'),
  airgrid: project('Victoria AirGrid', 'product-service-airgrid',
    '面向维多利亚港跨岸低空包裹配送的交互式数字孪生仿真。',
    'An interactive digital twin for low-altitude parcel delivery across Victoria Harbour.'),
  huaxia: project('Roaming Huaxia', 'game-experience-02',
    '通过实体棋盘和卡牌探索中华文化的桌游。',
    'A tabletop game that explores Chinese culture through a physical board and cards.'),
  idea: project('IDEA MATTERS', 'visual-editorial-01',
    '探讨 AI 如何融入年轻人日常生活的杂志。',
    'A magazine exploring how AI is becoming part of young people’s lives.'),
  chan: project('Chán', 'visual-editorial-02',
    '聚焦亚洲饮食、本地餐饮及其文化故事的刊物。',
    'A publication on Asian food, local dining, and the culture around it.'),
  work: {
    title: 'Work', href: 'work.html',
    labels: { zh: '浏览作品', en: 'Browse work' },
    zh: '作品页分为产品与服务设计、游戏与体验设计、视觉与编辑设计。',
    en: 'The Work page covers product and service design, game and experience design, and visual and editorial design.'
  },
  contact: {
    title: 'Contact', href: 'contact.html',
    labels: { zh: '联系 Clare', en: 'Contact Clare' },
    zh: '联系页提供公开的邮箱、电话、微信和领英入口，按网站语言显示对应信息。',
    en: 'The Contact page lists Clare’s public email, phone, WeChat, and LinkedIn.'
  }
};

export const questions = {
  play: { zh: '有能直接试玩的作品吗？', en: 'Is there a project I can play?' },
  flow: { zh: '我想看 Paradise 的交互流程', en: 'Show me the Paradise flowchart' },
  interaction: { zh: '还有哪些交互作品？', en: 'What other interaction projects are there?' },
  contact: { zh: '怎么联系 Clare？', en: 'How can I contact Clare?' }
};

// Match the public values shown in each language on the portfolio's Contact page.
const publicPhones = {
  hk: '+852 51805469',
  mainland: '+86 17511614773',
  ca: '+1 4379837866'
};
const publicContacts = {
  zh: {
    phone: ['电话', ['mainland', 'hk']],
    email: ['邮箱', 'clareliu0806@163.com'],
    wechat: ['微信', 'Clareliu086_']
  },
  en: {
    phone: ['Phone', ['hk', 'ca']],
    email: ['Email', 'clareliu086@gmail.com'],
    wechat: ['WeChat', 'Clareliu086_']
  }
};

const contactMatchers = {
  phone: /电话|電話|手机(?:号码?)|手機(?:號碼?)|(?:香港|内地|內地|大陆|大陸|加拿大)(?:的)?(?:号码|號碼)|\b(?:phone number|telephone|mobile number|cell number|(?:hong[ -]?kong|canadian|mainland(?: china)?) number|(?:her|your|clare['’]s) phone|call (?:her|you|clare))\b|^(?:phone|mobile|tel)[\s?!.,]*$/i,
  email: /邮箱|郵箱|电邮|電郵|邮件地址|郵件地址|\be-?mail(?: address)?\b/i,
  wechat: /微信|\bwe\s?chat\b/i
};
const generalContact = /联系(?:方式|资料|信息|[你她]|\s*clare)|(?:聯絡|聯繫|联络)(?:方式|資料|資訊|[你她]|\s*clare)|(?:怎么|如何|哪里|怎麼|哪裡)(?:能|可以)?(?:联系|聯絡|聯繫|联络)|(?:想|希望|能否|可以)(?:和|跟|与)?\s*(?:clare|她|你)?\s*合作|\b(?:contact (?:details|info(?:rmation)?|you|her|clare)|(?:your|her|clare['’]s) contact|(?:get|be) in touch|reach (?:you|her|clare)|collaborate with (?:you|her|clare))\b|^contact[\s?!.,]*$/i;
const regionMatchers = {
  hk: /香港|\bhong[ -]?kong\b|\bhk\b|\+852\b/i,
  mainland: /内地|內地|大陆|大陸|\b(?:mainland(?: china)?|china)\b|\+86\b/i,
  ca: /加拿大|\bcanad(?:a|ian)\b|\+1\b/i
};
const contactFields = Object.keys(contactMatchers);
const contactOmission = /(?:而不是|不用|不必|不要|不需要|别[给发提写说贴]|別[給發提寫說貼]|省略|\b(?:no|without|except|skip|leave out|instead of|rather than|not(?!\s+only\b)|don['’]t)\b)/i;
const clauseBreak = /[，,。！？；;?!\n]+|\bbut\b/i;

function matchingRegions(clause) {
  return Object.keys(regionMatchers).filter(region => regionMatchers[region].test(clause));
}

export function contactAnswer(question, lang, inferredFields) {
  const clauses = question.split(clauseBreak).map(clause => clause.trim());
  const omitted = new Set();
  const requested = new Set();
  const wantedRegions = new Set();
  const omittedRegions = new Set();
  let asksForContactDetails = false;
  for (const clause of clauses) {
    const denial = contactOmission.exec(clause);
    const allowed = denial ? clause.slice(0, denial.index) : clause;
    const denied = denial ? clause.slice(denial.index + denial[0].length).trim() || allowed : '';
    const deniedRegions = contactMatchers.phone.test(denied) ? matchingRegions(denied) : [];
    for (const region of deniedRegions) omittedRegions.add(region);
    if (contactMatchers.phone.test(allowed)) {
      for (const region of matchingRegions(allowed)) wantedRegions.add(region);
    }
    for (const field of contactFields) {
      if (contactMatchers[field].test(allowed)) requested.add(field);
      if (contactMatchers[field].test(denied) && (field !== 'phone' || !deniedRegions.length)) omitted.add(field);
    }
    if (generalContact.test(allowed) && !generalContact.test(denied)) asksForContactDetails = true;
  }
  const explicit = contactFields.filter(field => requested.has(field) && !omitted.has(field));
  const candidates = asksForContactDetails ? contactFields : knownIds(inferredFields, contactMatchers);
  const fields = explicit.length ? explicit : candidates.filter(field => !omitted.has(field));
  if (!fields.length) return null;

  const contacts = publicContacts[lang];
  const label = lang === 'zh' ? 'Clare 的联系方式' : 'Clare’s contact details';
  const lines = fields.map(field => {
    const [name, value] = contacts[field];
    if (field !== 'phone') return `${name} ${value}`;
    const regions = wantedRegions.size ? [...wantedRegions] : value;
    const numbers = regions.filter(region => !omittedRegions.has(region)).map(region => publicPhones[region]);
    if (numbers.length) return `${name} ${numbers.join(' / ')}`;
    return lang === 'zh' ? '我这里查不到符合条件的公开电话号码。' : 'I don’t have a public phone number that matches that request.';
  });
  return { reply: [label, ...lines].join('\n'), links: [], followUps: [] };
}

const recommendationRequest = /推荐|(?:哪个|哪些|什么)(?:[^，。？]{0,8})(?:项目|作品)|\b(?:recommend(?:ations?)?|suggest(?:ions?)?|(?:which|what|any) (?:portfolio )?(?:projects?|work|case stud(?:y|ies)))\b/i;
const detailedProjectQuestion = /比较(?:一下|这|两|几个|不同|彼此)|对比|区别|分工|\b(?:compare|comparison|versus|difference|responsibilit(?:y|ies))\b/i;
const recommendationTopics = [
  ['serene', /无障碍|無障礙|\baccessib(?:le|ility)\b/i],
  ['proplan', /(?:ai|人工智能)\s*(?:辅助|驱动|助力|服务|产品)|\bai[ -](?:assisted|powered|driven|enabled)\b/i],
  ['virtu', /交互|互动|互動|\b(?:interaction|interactive)\b/i]
];

export function requestsProject(question) {
  return recommendationRequest.test(question) ||
    /(?:再|顺便|順便|然后|然後|另外|还想|還想|也想|同时|同時|以及)[^。！？]{0,30}(?:作品|项目|項目|游戏|遊戲|试玩|試玩|分工|设计过程|設計過程|流程图|流程圖|代码|程式碼)|\b(?:and|also|then|as well as)\s+(?:(?:can you |could you )?(?:show|tell|explain|recommend)|(?:what|which|where|who)\b)/i.test(question);
}

export function combineContactAndProject(contact, project) {
  if (!contact || !project) return contact || project;
  return {
    reply: `${contact.reply}\n\n${project.reply}`,
    links: project.links.filter(id => id !== 'contact'),
    followUps: project.followUps.filter(id => id !== 'contact')
  };
}

export function directAnswer(question, lang) {
  const contact = contactAnswer(question, lang);
  const match = recommendationRequest.test(question) && !detailedProjectQuestion.test(question) &&
    recommendationTopics.find(([id, pattern]) => (id !== 'virtu' || contact) && pattern.test(question));
  if (!match) return requestsProject(question) ? null : contact;
  const [id] = match;
  const project = catalog[id];
  const lead = lang === 'zh' ? `可以看 ${project.title}。` : `Take a look at ${project.title}.`;
  return combineContactAndProject(contact, { reply: `${lead} ${project[lang]}`, links: [id], followUps: [] });
}

const matchers = [
  ['paradise', /paradise|樂園|乐园|逃脱|escape/i],
  ['virtu', /\bvirtu(?:stage)?\b|演唱会|concert/i],
  ['proplan', /proplan|petslife|宠物照护|pet care/i],
  ['serene', /serene|无障碍|accessible travel/i],
  ['dreams', /dream\s*scape|梦境|dream journal/i],
  ['airgrid', /air\s*grid|维多利亚港|victoria harbou?r|数字孪生|digital twin/i],
  ['huaxia', /huaxia|华夏|桌游|board game/i],
  ['idea', /idea matters|ai 杂志/i],
  ['chan', /\bch[aá]n\b|饮食|餐饮|food/i]
];

export function knownIds(ids, options) {
  return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === 'string' && Object.hasOwn(options, id)))].slice(0, 3) : [];
}

export function quickAnswer(messages, lang) {
  const question = messages.at(-1).content;
  const direct = directAnswer(question, lang);
  if (direct) return direct;
  return combineContactAndProject(contactAnswer(question, lang), quickProjectAnswer(messages, lang));
}

function quickProjectAnswer(messages, lang) {
  const last = messages.at(-1).content;
  const inContext = messages.map(({ content }) => content).reverse().join(' ');
  const zh = lang === 'zh';
  const specificProject = matchers.find(([, pattern]) => pattern.test(last))?.[0];
  const aboutParadise = specificProject === 'paradise' || (!specificProject && /paradise|乐园|樂園/i.test(inContext));
  const answer = (reply, links, followUps) => ({ reply, links, followUps });

  if (/你是[谁誰]|你叫[什甚]么|你的名字|what(?:'s| is) your name|who are you/i.test(last)) {
    return answer(zh ? `我是 ${assistantName}，Clare 的作品集助手。想看哪个项目，可以直接问我。`
      : `I’m ${assistantName}, Clare’s portfolio assistant. Ask me about any project.`, [], ['interaction', 'play']);
  }
  if (/领英|領英|linkedin/i.test(last)) {
    return answer(zh ? 'Clare 的领英入口在联系页。' : 'Clare’s LinkedIn profile is listed on the Contact page.', ['contact'], ['interaction']);
  }
  if (/分工|负责|贡献|role|responsib|contribut/i.test(last)) {
    return answer(zh ? '这部分的具体分工我这里查不到。你可以先看项目页，或者去联系页找 Clare。' : 'I don’t have verified details about individual responsibilities. You can open the project or ask Clare through the Contact page.', [specificProject || (aboutParadise ? 'paradise' : 'work'), 'contact'], []);
  }
  if (aboutParadise && /流程|分支|设计过程|怎么设计|怎么做|flow|branch|process|design/i.test(last)) {
    return answer(zh ? '先看 Paradise 的流程图。图里标出了玩家在哪里做选择，以及不同选择会进入哪条分支。' : 'Start with the Paradise flowchart. It shows where players make decisions and how those decisions branch.', ['flow', 'play'], ['interaction']);
  }
  if (specificProject === 'paradise' || /试玩|能玩|可以玩|网页游戏|playable|try\s+(a|the)\s+game|\b(i|we) can play\b|browser game/i.test(last)) {
    return answer(zh ? '可以先试试 Paradise。这是一个有分支的网页逃脱游戏，玩家的选择会把故事带到不同结局。' : 'Try Paradise. It’s a browser escape game where your choices lead to different endings.', ['play', 'paradise'], ['flow', 'interaction']);
  }
  if (specificProject) return answer(catalog[specificProject][lang], [specificProject], ['interaction', 'contact']);
  if (/交互|互动|用户体验|\b(?:ux|ui)\b|interaction|experience/i.test(last)) {
    return answer(zh ? '可以看 VirtuStage。它做的是虚拟演唱会，重点是观众怎么和表演者实时互动。' : 'Start with VirtuStage. It’s a VR concert experience centered on live interactions between the performers and the audience.', ['virtu', 'serene'], ['play', 'contact']);
  }
  if (/杂志|视觉|编辑|editorial|magazine|visual/i.test(last)) {
    return answer(zh ? '可以看 IDEA MATTERS 和 Chán，一个讨论年轻人的 AI 日常，一个聚焦亚洲饮食。' : 'Try IDEA MATTERS for AI in everyday life or Chán for Asian food and dining culture.', ['idea', 'chan'], ['interaction']);
  }
  return answer(zh ? '可以从作品页开始。你想看交互项目、试玩游戏，还是找 Clare 的联系方式？' : 'I can help you find a project, try a web game, or get in touch with Clare.', ['work'], ['interaction', 'play', 'contact']);
}
