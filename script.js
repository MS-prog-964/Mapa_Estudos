/* ===========================================================
   Plano de Estudos — lógica
   - Cronograma semanal fixo (7 dias / 1 matéria por dia)
   - Roteiro de 1h30 por dia (5 blocos)
   - Progresso persistido via window.storage (pessoal)
   - Assistente de IA via API Claude (explicar / resumir / quiz / perguntar)
   =========================================================== */

// ---------------------------------------------------------
// 1. Dados do edital — ciclo semanal
// ---------------------------------------------------------
const WEEK = [
  {
    day: "Segunda",
    subject: "Direito Administrativo",
    note: "33 aulas — maior peso, comece a semana por aqui",
    blocks: "Aulas 01–04 → 05–10 → 11–14 → 15–24 → restante até 33",
    topics: [
      "Introdução e Princípios do Direito Administrativo",
      "Organização da Administração Pública",
      "Poderes Administrativos",
      "Atos Administrativos",
      "Controle da Administração Pública",
      "Responsabilidade Civil do Estado",
      "Serviços Públicos",
      "Processo Administrativo (Lei 9.784/99)",
      "Licitações (Lei 14.133/21)",
      "Agentes Públicos (Lei 8.112/90)"
    ]
  },
  {
    day: "Terça",
    subject: "Português",
    note: "35 aulas",
    blocks: "Blocos 01–06 → 07–15 → 16–21 → 22–28 → 29–35",
    topics: [
      "Interpretação de textos",
      "Reescrita de Frases e Parágrafos",
      "Fonologia",
      "Figuras de Linguagem",
      "Ortografia (Geral, Dificuldades e Acentuação Gráfica)",
      "Morfologia (Artigos, Substantivos, Adjetivos)",
      "Conjunções",
      "Verbos e Tempos Verbais",
      "Pronomes e Colocação Pronominal",
      "Sintaxe (Termos Essenciais, Integrantes e Acessórios da Oração)",
      "Sintaxe (Orações Coordenadas e Subordinadas)",
      "Uso da Crase",
      "Regência Nominal e Verbal",
      "Concordância Nominal e Verbal",
      "Uso da Pontuação",
      "Redação Oficial"
    ]
  },
  {
    day: "Quarta",
    subject: "Direito Constitucional",
    note: "19 aulas",
    blocks: "Blocos 01–10 → 11–15 → 16–19",
    topics: [
      "Princípios Fundamentais",
      "Direitos Fundamentais",
      "Direitos Individuais e Remédios Constitucionais",
      "Direitos Sociais",
      "Nacionalidade",
      "Direitos Políticos e Partidos Políticos",
      "Organização do Estado",
      "Administração Pública",
      "Poder Executivo",
      "Poder Legislativo",
      "Poder Judiciário",
      "Funções Essenciais à Justiça"
    ]
  },
  {
    day: "Quinta",
    subject: "Administração Geral e Pública",
    note: "18 aulas",
    blocks: "Administração Pública (01–06) → Gestão de Pessoas (07–18)",
    topics: [
      "Histórico e Conceitos Fundamentais",
      "Governança, Governabilidade e Accountability",
      "Estrutura Organizacional",
      "Gestão da Qualidade",
      "Conceitos Gerais de Gestão de Pessoas e Equipes",
      "Gestão por Competências",
      "Gestão e Avaliação de Desempenho",
      "Recrutamento e Seleção",
      "Aprendizagem Organizacional e Gestão do Conhecimento",
      "Qualidade de Vida no Trabalho",
      "Cultura e Clima Organizacional",
      "Liderança e Motivação"
    ]
  },
  {
    day: "Sexta",
    subject: "Informática",
    note: "17 aulas — deixe Legislação Específica por último",
    blocks: "Blocos 01–04 → 05–12 → 13–17 (Legislação Específica ao final)",
    topics: [
      "Hardware e Software",
      "Windows, Arquivos e Pastas",
      "Segurança da Informação",
      "Redes de Computadores, Navegadores e Correio Eletrônico",
      "Multimídia e Redes Sociais",
      "Inteligência Artificial e Suporte à Decisão",
      "Microsoft Office — Word, Excel e PowerPoint",
      "Defesa do Estado e Instituições Democráticas",
      "Competências da PRF (Decreto 1655/95)"
    ]
  },
  {
    day: "Sábado",
    subject: "Raciocínio Lógico e Matemática",
    note: "12 aulas + revisão geral da semana",
    blocks: "Blocos 01–02 → 03–12",
    topics: [
      "Conjuntos",
      "Sentenças e Proposições",
      "Conectivos e Tabela Verdade",
      "Tautologia",
      "Equivalências e Negações",
      "Orientação Espacial e Temporal",
      "Problemas, Relações e Lógica de Argumentação",
      "Revisão geral da semana (rever erros das questões)"
    ]
  },
  {
    day: "Domingo",
    subject: "Ética no Serviço Público & Arquivologia",
    note: "Alternar semanas entre as duas; Legislação Específica de Informática por último",
    blocks: "Ética: 01–04 → 05–09 (Legislações correlatas) | Arquivologia: sequência única",
    topics: [
      "Conceitos Fundamentais e Ética e Moral",
      "Código de Ética Profissional e do Serviço Público (Decreto 1.171/94)",
      "Sistema de Gestão da Ética (Decreto 6029/07)",
      "Regime Disciplinar na Lei 8.112/90",
      "Improbidade Administrativa (Lei 8.429/92)",
      "Introdução e Princípios da Arquivologia",
      "Gestão Documental",
      "Avaliação, Protocolo e Tipologia Documental",
      "Microfilmagem e Preservação"
    ]
  }
];

// Roteiro fixo de 1h30 (5 blocos)
const ROUTINE_TEMPLATE = [
  { time: "0–10 min", label: "Revisão rápida do conteúdo do dia anterior dessa matéria" },
  { time: "10–60 min", label: "Videoaula / leitura do tópico do edital" },
  { time: "60–80 min", label: "Resumo escrito ou mapa mental do tópico" },
  { time: "80–90 min", label: "5 a 10 questões sobre o tópico" }
];

// ---------------------------------------------------------
// 2. Estado + persistência
// ---------------------------------------------------------
let state = {
  checks: {},     // { "Segunda-0": true, ... }
  topics: {}      // { "Segunda": "TÓPICO 05 - ..." }
};
let activeDay = null;

function dayKey(day, idx){ return `${day}-${idx}`; }

async function loadState(){
  try{
    const res = await window.storage.get('study-plan-state');
    if(res && res.value){
      state = JSON.parse(res.value);
      if(!state.checks) state.checks = {};
      if(!state.topics) state.topics = {};
    }
  }catch(e){
    // sem dados salvos ainda — ok
  }
}

async function saveState(){
  try{
    await window.storage.set('study-plan-state', JSON.stringify(state));
  }catch(e){
    console.error('Erro ao salvar progresso:', e);
  }
}

// ---------------------------------------------------------
// 3. Render do cronograma
// ---------------------------------------------------------
function totalChecksForDay(day){
  let count = 0;
  ROUTINE_TEMPLATE.forEach((_, i) => { if(state.checks[dayKey(day, i)]) count++; });
  return count;
}

function renderDayList(){
  const list = document.getElementById('day-list');
  list.innerHTML = '';

  const todayName = currentWeekdayName();

  WEEK.forEach((d, i) => {
    const done = totalChecksForDay(d.day);
    const total = ROUTINE_TEMPLATE.length;
    const pct = Math.round((done/total) * 100);

    const card = document.createElement('button');
    card.className = 'day-card' + (d.day === activeDay ? ' active' : '') + (d.day === todayName ? ' today' : '');
    card.setAttribute('type','button');
    card.innerHTML = `
      <span class="day-index">${String(i+1).padStart(2,'0')}</span>
      <span class="day-main">
        <span class="day-name">${d.day}</span>
        <span class="day-subject">${d.subject}</span>
        <span class="day-meta">${d.note}</span>
      </span>
      <span class="day-progress">
        <span class="progress-track"><span class="progress-fill" style="width:${pct}%"></span></span>
        <span class="progress-text">${done}/${total} blocos</span>
      </span>
    `;
    card.addEventListener('click', () => selectDay(d.day));
    list.appendChild(card);
  });

  renderStreak();
}

function renderStreak(){
  let total = 0;
  WEEK.forEach(d => total += totalChecksForDay(d.day));
  document.getElementById('streak-num').textContent = total;
}

function currentWeekdayName(){
  const map = ["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];
  return map[new Date().getDay()];
}

// ---------------------------------------------------------
// 4. Render do detalhe do dia
// ---------------------------------------------------------
function selectDay(dayName){
  activeDay = dayName;
  renderDayList();
  renderDetail();
  clearAssistantOutput();
}

function renderDetail(){
  const empty = document.getElementById('detail-empty');
  const content = document.getElementById('detail-content');

  if(!activeDay){
    empty.hidden = false;
    content.hidden = true;
    return;
  }

  empty.hidden = true;
  content.hidden = false;

  const data = WEEK.find(d => d.day === activeDay);

  document.getElementById('detail-tag').textContent = data.day;
  document.getElementById('detail-title').textContent = data.subject;
  document.getElementById('detail-sub').textContent = data.blocks;

  // routine
  const list = document.getElementById('routine-list');
  list.innerHTML = '';
  ROUTINE_TEMPLATE.forEach((step, i) => {
    const key = dayKey(activeDay, i);
    const checked = !!state.checks[key];

    const li = document.createElement('li');
    li.className = 'routine-item' + (checked ? ' done' : '');
    li.innerHTML = `
      <input type="checkbox" class="routine-check" id="check-${i}" ${checked ? 'checked' : ''}>
      <span class="routine-body">
        <span class="routine-time">${step.time}</span>
        <span class="routine-label">${step.label}</span>
      </span>
    `;
    const cb = li.querySelector('input');
    cb.addEventListener('change', () => {
      state.checks[key] = cb.checked;
      li.classList.toggle('done', cb.checked);
      saveState();
      renderDayList(); // atualiza progresso/contador
      updateMarkAllBtn();
    });
    list.appendChild(li);
  });

  // mark all button
  const markAllBtn = document.getElementById('mark-all-btn');
  updateMarkAllBtn();
  markAllBtn.onclick = () => {
    const allDone = ROUTINE_TEMPLATE.every((_, i) => state.checks[dayKey(activeDay, i)]);
    ROUTINE_TEMPLATE.forEach((_, i) => {
      state.checks[dayKey(activeDay, i)] = !allDone;
    });
    saveState();
    renderDetail();
    renderDayList();
  };

  // topic input
  const topicInput = document.getElementById('topic-input');
  topicInput.value = state.topics[activeDay] || '';
  topicInput.placeholder = `ex: ${data.topics[0]}`;
  topicInput.oninput = () => {
    state.topics[activeDay] = topicInput.value;
    saveState();
  };
}

function updateMarkAllBtn(){
  const btn = document.getElementById('mark-all-btn');
  const allDone = ROUTINE_TEMPLATE.every((_, i) => state.checks[dayKey(activeDay, i)]);
  btn.textContent = allDone ? '✓ Concluído' : 'Marcar tudo';
  btn.classList.toggle('is-done', allDone);
}

// ---------------------------------------------------------
// 5. Assistente de IA (API Claude)
// ---------------------------------------------------------
const outputEl = document.getElementById('assistant-output');
const askForm = document.getElementById('ask-form');
const askInput = document.getElementById('ask-input');
const askSubmit = document.getElementById('ask-submit');
const aiButtons = [
  document.getElementById('btn-explain'),
  document.getElementById('btn-summary'),
  document.getElementById('btn-quiz')
];

function clearAssistantOutput(){
  outputEl.innerHTML = '<p class="placeholder">As respostas da IA aparecem aqui. Escreva o tópico (opcional) e escolha uma ação acima, ou pergunte algo no campo abaixo.</p>';
}

function setBusy(busy, activeBtn){
  aiButtons.forEach(b => b.disabled = busy);
  askSubmit.disabled = busy;
  askInput.disabled = busy;
  if(activeBtn){
    activeBtn.classList.toggle('loading', busy);
    activeBtn.innerHTML = busy ? `${activeBtn.dataset.label}<span class="dots"></span>` : activeBtn.dataset.label;
  }
}

// Conversão simples de markdown-ish para HTML (negrito, listas, parágrafos)
function formatResponse(text){
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // negrito **texto**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // separa em blocos por linha
  const lines = html.split('\n').map(l => l.trim()).filter(l => l.length);
  let out = '';
  let inList = false;

  lines.forEach(line => {
    const isOrdered = /^\d+[\.\)]\s+/.test(line);
    const isBullet = /^[-*•]\s+/.test(line);

    if(isOrdered || isBullet){
      if(!inList){ out += '<ul>'; inList = true; }
      const content = line.replace(/^\d+[\.\)]\s+/, '').replace(/^[-*•]\s+/, '');
      out += `<li>${content}</li>`;
    } else {
      if(inList){ out += '</ul>'; inList = false; }
      out += `<p>${line}</p>`;
    }
  });
  if(inList) out += '</ul>';

  return out || '<p>(resposta vazia)</p>';
}

function currentContext(){
  if(!activeDay) return null;
  const data = WEEK.find(d => d.day === activeDay);
  const topic = (state.topics[activeDay] || '').trim();
  return { data, topic };
}

async function callClaude(prompt){
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    })
  });

  if(!response.ok){
    throw new Error(`Erro na API (status ${response.status})`);
  }

  const responseData = await response.json();
  const textBlocks = responseData.content
    .filter(item => item.type === "text")
    .map(item => item.text);

  return textBlocks.join('\n').trim();
}

async function runAssistant(mode, btn){
  const ctx = currentContext();
  if(!ctx){
    outputEl.innerHTML = '<p class="placeholder">Selecione um dia da semana primeiro.</p>';
    return;
  }

  const subject = ctx.data.subject;
  const topic = ctx.topic || ctx.data.topics[0];

  let prompt = '';
  if(mode === 'explain'){
    prompt = `Sou um estudante me preparando para um concurso público no Brasil. Hoje estou estudando "${subject}", especificamente o tópico "${topic}". Explique esse tópico de forma clara e didática, com linguagem direta, focado no que costuma ser cobrado em provas objetivas de concurso. Use no máximo 250 palavras. Responda em português do Brasil.`;
  } else if(mode === 'summary'){
    prompt = `Sou um estudante me preparando para um concurso público no Brasil. Crie um resumo em formato de tópicos (bullet points) sobre "${topic}", dentro da matéria "${subject}", destacando os pontos mais importantes para memorização e revisão antes da prova. Máximo 8 tópicos, frases curtas. Responda em português do Brasil.`;
  } else if(mode === 'quiz'){
    prompt = `Sou um estudante me preparando para um concurso público no Brasil. Crie exatamente 5 questões de múltipla escolha (estilo banca de concurso) sobre "${topic}", dentro da matéria "${subject}". Para cada questão, dê 4 alternativas (A a D) e, ao final de cada questão, indique a resposta correta entre parênteses. Numere as questões de 1 a 5. Responda em português do Brasil.`;
  }

  outputEl.innerHTML = '<p class="placeholder">Gerando resposta<span class="dots"></span></p>';
  setBusy(true, btn);

  try{
    const text = await callClaude(prompt);
    outputEl.innerHTML = formatResponse(text);
  }catch(err){
    outputEl.innerHTML = `<p class="placeholder">Não foi possível gerar a resposta agora. ${err.message}</p>`;
  }finally{
    setBusy(false, btn);
  }
}

async function runAsk(question){
  const ctx = currentContext();
  const subjectLine = ctx ? ` Estou estudando "${ctx.data.subject}"${ctx.topic ? `, tópico "${ctx.topic}"` : ''}, no contexto de preparação para concurso público no Brasil.` : ' Estou me preparando para concurso público no Brasil.';

  const prompt = `${subjectLine} Pergunta do estudante: ${question}\n\nResponda de forma direta e didática, em português do Brasil, em até 200 palavras.`;

  outputEl.innerHTML = '<p class="placeholder">Pensando<span class="dots"></span></p>';
  setBusy(true, null);
  askSubmit.textContent = 'Perguntar';

  try{
    const text = await callClaude(prompt);
    outputEl.innerHTML = formatResponse(text);
  }catch(err){
    outputEl.innerHTML = `<p class="placeholder">Não foi possível gerar a resposta agora. ${err.message}</p>`;
  }finally{
    setBusy(false, null);
  }
}

// ---------------------------------------------------------
// 6. Bindings
// ---------------------------------------------------------
document.getElementById('btn-explain').dataset.label = 'Explicar o tópico';
document.getElementById('btn-summary').dataset.label = 'Gerar resumo';
document.getElementById('btn-quiz').dataset.label = 'Criar 5 questões';

aiButtons.forEach(btn => {
  btn.addEventListener('click', () => runAssistant(btn.dataset.mode, btn));
});

askForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = askInput.value.trim();
  if(!q) return;
  runAsk(q);
  askInput.value = '';
});

// ---------------------------------------------------------
// 7. Init
// ---------------------------------------------------------
(async function init(){
  await loadState();
  renderDayList();
  renderDetail();

  // pré-seleciona o dia de hoje, se fizer parte do ciclo
  const today = currentWeekdayName();
  if(WEEK.find(d => d.day === today)){
    selectDay(today);
  }
})();
