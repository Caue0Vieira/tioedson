// Tio Edson Automático · demo "Service as a Software".
// Entradas chegam por integrações simuladas, agentes processam em fila, regras decidem
// o que sai sozinho e o que para na fila de aprovação. Tudo roda no navegador.
(function () {
  "use strict";
  const KEY = "tioedson-sas-v1";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const agora = (t) => new Date(t || Date.now()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const uid = () => Math.random().toString(36).slice(2, 9);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const primeiro = (n) => String(n || "").split(" ")[0];
  const dataBR = (iso) => iso.split("-").reverse().slice(0, 2).join("/");
  const hojeISO = () => new Date().toISOString().slice(0, 10);
  const saud = (nome) => (nome && !/contato|@|\(/i.test(nome) ? `Oi, ${primeiro(nome)}!` : "Oi!");

  const IC = {
    clock: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
    home: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m4 11 8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1V11Z"/></svg>`,
    user: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>`,
    chat: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>`,
    cash: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/></svg>`,
    megaphone: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l7 4V6L7 10H4Z"/><path d="M17.5 9.5a3.5 3.5 0 0 1 0 5"/></svg>`,
    bolt: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 5 13.5h5.5L10 21l8-10.5h-5.5L13 3Z"/></svg>`,
    clip: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5h6M9 11l1.8 1.8L15 9M9 17h6"/></svg>`,
    insta: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2v.01"/></svg>`,
    teach: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z"/><path d="M7 12v4.2c1.4 1.2 3 1.8 5 1.8s3.6-.6 5-1.8V12"/></svg>`,
    list: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01"/></svg>`,
    edit: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>`,
    pix: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 4.5 4.5L12 12 7.5 7.5 12 3ZM12 12l4.5 4.5L12 21l-4.5-4.5L12 12ZM3 12l3-3M21 12l-3-3M3 12l3 3M21 12l-3 3"/></svg>`,
    plug: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0V8ZM12 16.5V21"/></svg>`,
    phone: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>`,
    bell: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 21h4"/></svg>`,
    trophy: `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/></svg>`,
  };
  const AGENTES = {
    atendimento: { nome: "Atendimento", ico: IC.chat, faz: "Responde dúvidas dos pais (horários, endereço, valores, eventos) no WhatsApp e no Instagram.", pede: "Pergunta fora do que ele sabe ou confiança abaixo do mínimo." },
    matricula: { nome: "Matrículas", ico: IC.user, faz: "Lê pedidos de matrícula e aula experimental, sugere a turma pela idade e unidade, agenda a aula e pede dados que faltam.", pede: "Antes de efetivar matrícula nova (regra)." },
    cobranca: { nome: "Cobrança", ico: IC.cash, faz: "Concilia Pix recebidos, dá baixa, manda recibo e lembrete de vencimento.", pede: "Pix sem dono claro, comprovante sem confirmação do banco e cobrança de atraso." },
    frequencia: { nome: "Treinos e frequência", ico: IC.clip, faz: "Registra faltas avisadas pelos pais e a chamada enviada pelo professor; manda lembrete de treino.", pede: "Quando não identifica o aluno." },
    campeonatos: { nome: "Campeonatos", ico: IC.trophy, faz: "Monta convocações, coleta os SIM e atualiza a lista de inscritos.", pede: "Envio em massa acima do limite." },
  };
  const ORIGENS = {
    whatsapp: { nome: "WhatsApp da escolinha", ico: IC.chat, via: "Evolution API (conectado por QR Code)" },
    pix: { nome: "Pix recebido", ico: IC.pix, via: "Webhook do banco/Asaas" },
    instagram: { nome: "Instagram Direct", ico: IC.insta, via: "Webhook da Meta" },
    professor: { nome: "WhatsApp dos professores", ico: IC.teach, via: "Chamada por mensagem" },
    agenda: { nome: "Agenda automática", ico: IC.clock, via: "Gatilhos de data (vencimento, evento, treino)" },
    manual: { nome: "Inserção manual", ico: IC.edit, via: "Botão ＋ Inserir manual" },
  };
  const NOVO = { fone: "5579 99999-0101", nome: "Contato novo" };
  const PROF = { fone: "5579 98888-0202", nome: "Prof. Lucas" };
  const DIAS = { Dom: 0, Seg: 1, Ter: 2, Qua: 3, Qui: 4, Sex: 5, "Sáb": 6 };
  const DNOME = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

  // ---------- ESTADO ----------
  let S = carregar();
  let view = "inicio", param = null;
  let regTab = "alunos";
  let regBusca = "";
  let timer = null;

  function carregar() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.versao === 3) return s; } catch (e) {}
    return novoEstado();
  }
  function salvar() { localStorage.setItem(KEY, JSON.stringify(S)); }

  function novoEstado() {
    const b = JSON.parse(JSON.stringify(window.SEED));
    const st = {
      versao: 3, velocidade: "normal", roteiro: 0, filaSim: [], phoneQuem: NOVO.fone,
      unidades: b.unidades, turmas: b.turmas,
      alunos: b.alunos.map((a) => ({ ...a, origem: "importado" })),
      eventos: b.eventos.map((e) => ({ ...e, convocacao: "nao", confirmados: [] })),
      regras: { limiar: 85, massa: 10, matricula: true, atraso: true, comprovante: true, recorrentes: true, aprovWpp: true, mensalidade: 150,
        agentes: { atendimento: true, matricula: true, cobranca: true, frequencia: true, campeonatos: true } },
      jobs: [], convs: {}, ctx: {}, webhooks: [], presencas: [], experimentais: [],
      conn: { whatsapp: 0, pix: 0, instagram: 0, professor: 0, agenda: 0, manual: 0 },
    };
    // Histórico da manhã, para o painel não abrir vazio
    const ativos = st.alunos.filter((a) => a.status === "ativo");
    const pago = ativos.find((a) => a.mensalidade === "paga");
    const outro = ativos[7], falt = ativos[12];
    const ant = (min) => Date.now() - min * 60000;
    const feito = (j, min) => st.jobs.push({ id: uid(), status: "entregue", quem: "auto", t: ant(min), hora: agora(ant(min)), enviadas: 0, min: 0, ...j });
    const treinoHoje = ativos.filter((a) => turmaDe(a, st).dias.includes(DNOME_CAP()));
    feito({ agente: "frequencia", origem: "agenda", titulo: "Lembrete de treino enviado", resumo: `${treinoHoje.length || 19} responsáveis das turmas de hoje · modelo recorrente`, enviadas: treinoHoje.length || 19, min: treinoHoje.length || 19 }, 96);
    feito({ agente: "cobranca", origem: "pix", titulo: `Pix de R$ 150 conciliado`, resumo: `${pago.responsavel} → mensalidade de ${pago.nome} · recibo enviado`, enviadas: 1, min: 4, fone: pago.whatsapp }, 71);
    st.convs[pago.whatsapp] = { nome: pago.responsavel, msgs: [{ de: "esc", hora: agora(ant(71)), texto: `${saud(pago.responsavel)} Recebemos o Pix de R$ 150 da mensalidade de ${primeiro(pago.nome)}. Obrigado! ✅` }] };
    feito({ agente: "atendimento", origem: "whatsapp", titulo: "Dúvida de horário respondida", resumo: `${outro.responsavel} perguntou o horário de ${turmaDe(outro, st).cat}`, enviadas: 1, min: 2, fone: outro.whatsapp }, 42);
    const to = turmaDe(outro, st);
    st.convs[outro.whatsapp] = { nome: outro.responsavel, msgs: [
      { de: "pai", hora: agora(ant(42)), texto: `Bom dia! Qual o horário do treino do ${primeiro(outro.nome)}?` },
      { de: "esc", hora: agora(ant(42)), texto: `${saud(outro.responsavel)} O treino de ${to.cat} é ${to.dias.join(", ")}, ${to.hora}. ⚽` }] };
    feito({ agente: "frequencia", origem: "whatsapp", titulo: "Falta justificada registrada", resumo: `${falt.nome} · aviso de ${falt.responsavel}`, enviadas: 1, min: 2 }, 17);
    st.presencas.push({ aluno: falt.id, data: hojeISO(), motivo: "aviso do responsável" });
    return st;
  }
  function DNOME_CAP() { return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][new Date().getDay()]; }

  // ---------- APOIO ----------
  const aluno = (id) => S.alunos.find((a) => a.id === id);
  const alunoPorFone = (f) => S.alunos.find((a) => a.whatsapp === f);
  function turmaDe(a, st = S) { return st.turmas.find((t) => t.id === a.turma); }
  const unNome = (id) => (S.unidades.find((u) => u.id === id) || {}).nome || "";
  const turmaNome = (id) => { const t = S.turmas.find((x) => x.id === id); return t ? `${t.cat} · ${unNome(t.unidade)}` : ""; };
  const ativos = () => S.alunos.filter((a) => a.status === "ativo");
  function faixa(t) { const m = t.cat.match(/Sub (\d+) a (\d+)/); return m ? [+m[1], +m[2]] : [0, 99]; }
  function sugerirTurma(idade, un) {
    const ok = (t) => { const [a, b] = faixa(t); return idade >= a && idade <= b; };
    const lista = S.turmas.filter((t) => !un || t.unidade === un).sort((a, b) => (a.dias.includes("Sáb") ? 1 : 0) - (b.dias.includes("Sáb") ? 1 : 0));
    return lista.find(ok) || S.turmas.find(ok) || null;
  }
  function proximaAula(t) {
    const d = new Date();
    for (let i = 1; i <= 7; i++) {
      const x = new Date(d); x.setDate(d.getDate() + i);
      if (t.dias.some((s) => DIAS[s] === x.getDay())) return `${DNOME[x.getDay()]}, ${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}`;
    }
    return "próxima semana";
  }
  function preencher(txt, a, ev) {
    const t = a ? turmaDe(a) : null;
    return String(txt)
      .replace(/\{responsavel\}/g, a ? primeiro(a.responsavel) : "")
      .replace(/\{aluno\}/g, a ? primeiro(a.nome) : "")
      .replace(/\{turma\}/g, t ? t.cat : "")
      .replace(/\{hora\}/g, t ? t.hora : "")
      .replace(/\{unidade\}/g, t ? unNome(t.unidade) : "")
      .replace(/\{valor\}/g, S.regras.mensalidade)
      .replace(/\{evento\}/g, ev ? ev.nome : "")
      .replace(/\{data\}/g, ev ? dataBR(ev.data) : "")
      .replace(/\{local\}/g, ev ? ev.local : "");
  }
  function conv(f, nome) { return (S.convs[f] = S.convs[f] || { nome, msgs: [] }); }
  function enviar(f, nome, texto) { if (!f) return; conv(f, nome).msgs.push({ de: "esc", texto, hora: agora() }); }

  // ---------- MOTOR ----------
  function ligarMotor() {
    clearInterval(timer);
    const ms = { normal: 7000, rapido: 2600, pausado: 0 }[S.velocidade];
    if (ms) timer = setInterval(tick, ms);
  }
  function tick() {
    if (document.hidden || !$("#modal").classList.contains("hidden")) return;
    if (S.jobs.some((j) => j.status === "rodando")) return;
    const ev = proximoEvento();
    if (ev) receber(ev);
  }
  function proximoEvento() {
    if (S.filaSim.length && Math.random() < 0.65) {
      const a = aluno(S.filaSim.shift());
      if (a) return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: pick(["SIM", "Sim! Ele vai 💪", "SIM, confirmado", "sim"]) };
    }
    if (S.roteiro < ROTEIRO.length) return ROTEIRO[S.roteiro++]();
    return pick(ALEATORIOS)();
  }

  const pais = () => ativos().filter((a) => !a.optout);
  const pendentes = () => ativos().filter((a) => a.mensalidade !== "paga");
  const ROTEIRO = [
    () => { const a = pendentes().find((x) => x.mensalidade === "aberta"); return pixDe(a ? a.responsavel : "Ana Lima"); },
    () => { const a = pick(pais()); return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: `Bom dia! ${primeiro(a.nome)} não vai ao treino hoje, está gripado 🤒` }; },
    () => ({ origem: "agenda", tipo: "vencimento" }),
    () => ({ origem: "agenda", tipo: "convocacao", evento: "copa" }),
    () => ({ origem: "instagram", de: "@fe.menezes", nome: "@fe.menezes", texto: "Oi! Tem aula experimental pra criança de 5 anos no Golaço?" }),
    () => ({ origem: "pix", pagador: "J R " + norm(pick(pendentes()).responsavel.split(" ").pop()).toUpperCase(), valor: 150 }),
    () => ({ origem: "whatsapp", de: "5579 99777-3131", nome: "Contato novo (Aline)", texto: "Boa noite. Vocês aceitam criança com TDAH? Meu filho tem 7 anos." }),
    () => chamadaProfessor(),
    () => ({ origem: "agenda", tipo: "atraso" }),
    () => ({ origem: "whatsapp", de: "5579 99666-2020", nome: "Contato novo (Rafael)", texto: "Quero matricular minha filha Laura, de 9 anos, no Iate" }),
    () => { const a = pick(pais()); return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: "Que horas é o treino do sub 11 no Golaço?" }; },
    () => { const a = pick(pendentes().filter((x) => !x.optout)); return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: "Fiz o pix da mensalidade agora, segue o comprovante" }; },
    () => { const a = pick(pais()); return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: "SAIR" }; },
  ];
  const ALEATORIOS = [
    () => { const p = pendentes(); return p.length ? pixDe(pick(p).responsavel) : null; },
    () => { const a = pick(pais()); return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: pick([`${primeiro(a.nome)} vai faltar hoje, consulta médica`, `Hoje não vai dar pra levar ${primeiro(a.nome)}, estamos viajando`]) }; },
    () => { const a = pick(pais()); return { origem: "whatsapp", de: a.whatsapp, nome: a.responsavel, texto: pick(["Qual o horário do sub 8 no Iate?", "Que horas começa o treino de sábado?", "Onde fica a Arena Golaço?"]) }; },
    () => ({ origem: "instagram", de: "@" + pick(["mae.do.davi", "paulo.r", "ju.teles", "casa.dos.lima"]), nome: "Instagram", texto: pick(["Quanto é a mensalidade?", `Tem aula experimental pra ${pick([4, 6, 8, 10])} anos no ${pick(["Iate", "Golaço"])}?`, "Onde vocês ficam?"]) }),
  ];
  function pixDe(nome) { return { origem: "pix", pagador: nome, valor: S.regras.mensalidade }; }
  function chamadaProfessor() {
    const t = S.turmas.find((x) => x.id === "i-sub810");
    const da = ativos().filter((a) => a.turma === t.id);
    const nomes = da.slice(0, 2).map((a) => primeiro(a.nome));
    return { origem: "professor", de: PROF.fone, nome: PROF.nome, texto: `Chamada ${t.cat} Iate: faltaram ${nomes.join(" e ")}` };
  }

  function receber(ev) {
    ev.hora = agora();
    S.conn[ev.origem] = (S.conn[ev.origem] || 0) + 1;
    S.webhooks.unshift({ hora: ev.hora, origem: ev.origem, corpo: corpoWebhook(ev) });
    S.webhooks = S.webhooks.slice(0, 30);
    if (ev.de && ev.texto && ev.origem !== "manual") conv(ev.de, ev.nome).msgs.push({ de: "pai", texto: ev.texto, hora: ev.hora });
    const spec = entender(ev);
    if (!spec) return atualizar();
    const job = { id: uid(), t: Date.now(), hora: ev.hora, origem: ev.origem, entrada: ev, status: "rodando", passo: 0, enviadas: 0, min: 0, ...spec };
    S.jobs.push(job);
    atualizar();
    const passo = () => { job.passo++; if (job.passo >= 3) decidir(job); else { atualizar(); setTimeout(passo, 600); } };
    setTimeout(passo, 600);
    return job;
  }
  function corpoWebhook(ev) {
    const o = {
      whatsapp: { event: "messages.upsert", from: ev.de, text: ev.texto },
      professor: { event: "messages.upsert", from: ev.de, text: ev.texto },
      instagram: { object: "instagram", sender: ev.de, text: ev.texto },
      pix: { event: "PAYMENT_RECEIVED", billingType: "PIX", value: ev.valor, payer: ev.pagador },
      agenda: { trigger: ev.tipo, evento: ev.evento || null },
      manual: { user: "Tio Édson", tipo: ev.tipo },
    }[ev.origem];
    return JSON.stringify(o);
  }

  function decidir(job) {
    const r = S.regras;
    let motivo = null;
    if (!job.sempre) {
      if (!r.agentes[job.agente]) motivo = `Agente ${AGENTES[job.agente].nome} está desligado: a ação espera você.`;
      else if (job.regra) motivo = job.regra;
      else if (job.conf < r.limiar) motivo = `Confiança ${job.conf}% abaixo do mínimo de ${r.limiar}%.`;
    }
    if (motivo) {
      job.status = "aguardando"; job.motivo = motivo;
      if (job.acao.fone) conv(job.acao.fone, job.acao.nome).msgs.push({ de: "sys", texto: "⏸ Resposta aguardando aprovação no painel", hora: agora() });
      toast("⏸ Aguardando você: " + job.titulo);
      atualizar();
    } else executar(job, "auto");
  }

  // ---------- AGENTES (entendimento) ----------
  function entender(ev) {
    if (ev.origem === "manual") return ev.spec;
    if (ev.origem === "pix") return agPix(ev);
    if (ev.origem === "agenda") return agAgenda(ev);
    if (ev.origem === "professor") return agChamada(ev);
    const t = norm(ev.texto);
    const al = alunoPorFone(ev.de);
    const ctx = S.ctx[ev.de];
    if (ctx && ctx.tipo === "matricula" && !/\b(sair|parar)\b/.test(t)) { delete S.ctx[ev.de]; return agMatricula({ ...ev, texto: ctx.texto + " " + ev.texto }, al); }
    if (/\b(sair|parar|descadastr\w*|nao quero (mais )?receber)\b/.test(t)) return agOptout(ev, al);
    if (al && /^(sim\b|confirm|ele vai|ela vai|vai sim)/.test(t.trim())) return agConfirma(ev, al);
    if (/matricul|vaga|experimental|aula teste|inscrever|colocar (meu|minha)/.test(t)) return agMatricula(ev, al);
    if (/falt|nao vai|doente|gripad|febre|viaj|consulta/.test(t)) return agFalta(ev, al);
    if (/paguei|comprovante|fiz o pix|transferi/.test(t)) return agComprovante(ev, al);
    return agFaq(ev, al, t);
  }
  const responder = (ev, al, texto) => ({ tipo: "responder", fone: ev.de, nome: al ? al.responsavel : ev.nome, texto });

  function agOptout(ev, al) {
    return { agente: "atendimento", titulo: "Pedido de SAIR atendido", resumo: `${al ? al.responsavel : ev.nome} não recebe mais avisos automáticos`, conf: 99, sempre: true,
      acao: { tipo: "optout", aluno: al && al.id, fone: ev.de, nome: al ? al.responsavel : ev.nome, texto: "Pronto! Você não vai mais receber avisos automáticos. Se mudar de ideia, é só mandar VOLTAR." } };
  }
  function agConfirma(ev, al) {
    const e = S.eventos.find((x) => x.convocacao === "enviada" && x.inscritos.includes(al.id));
    if (!e) return { agente: "atendimento", titulo: "SIM sem convocação aberta", resumo: `${al.responsavel} respondeu SIM`, conf: 52,
      acao: responder(ev, al, `${saud(al.responsavel)} Recebi seu SIM, mas não achei convocação aberta para ${primeiro(al.nome)}. Era sobre qual evento?`) };
    return { agente: "campeonatos", titulo: "Confirmação registrada", conf: 99, sempre: true, oculto: true,
      acao: { tipo: "confirmacao", evento: e.id, aluno: al.id, fone: ev.de, nome: al.responsavel, texto: `Presença de ${primeiro(al.nome)} confirmada: ${e.nome} ✅ Até lá!` } };
  }
  function agMatricula(ev, al) {
    const t = norm(ev.texto);
    const mN = ev.texto.match(/(?:filh[oa]|sobrinh[oa]|net[oa])\s*,?\s*(?:se chama\s+|chamad[oa]\s+)?([A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+)/);
    const mI = ev.texto.match(/(\d{1,2})\s*anos/);
    const un = /iate|13 de julho/.test(t) ? "iate" : /golaco|atalaia|arena/.test(t) ? "golaco" : null;
    const exp = /experimental|aula teste|conhecer/.test(t);
    const nome = mN ? mN[1] : null, idade = mI ? +mI[1] : null;
    const turma = idade ? sugerirTurma(idade, un) : null;
    const quem = al ? al.responsavel : ev.nome;
    if (idade && !turma) return { agente: "matricula", titulo: `Sem turma para ${idade} anos`, resumo: `${quem}: "${ev.texto}"`, conf: 48,
      acao: responder(ev, al, `${saud(quem)} Nossas turmas vão de 3 a 15 anos. Vou ver com o Tio Édson se há opção para ${idade} anos e te retorno.`) };
    const falta = [!nome && !exp && "o nome da criança", !idade && "a idade", !un && "a unidade (Iate Clube, no 13 de Julho, ou Arena Golaço, na Atalaia)"].filter(Boolean);
    const dados = { crianca: nome || "—", idade: idade ? idade + " anos" : "—", unidade: un ? unNome(un) : "—", turma: turma ? turmaNome(turma.id) : "—" };
    if (falta.length) return { agente: "matricula", titulo: "Pedido de matrícula: faltam dados", resumo: `Pediu ${falta.length} dado(s) a ${quem}`, conf: 90, dados,
      acao: responder(ev, al, `${saud(quem)} Que bom que quer jogar com a gente ⚽ Pra eu achar a turma certa, me conta ${falta.join(" e ")}?`) };
    if (exp) {
      const quando = proximaAula(turma);
      return { agente: "matricula", titulo: "Aula experimental agendada", resumo: `${idade} anos · ${turmaNome(turma.id)} · ${quando}`, conf: 92, dados,
        acao: { tipo: "experimental", fone: ev.de, nome: quem, turma: turma.id, idade, quando,
          texto: `${saud(quem)} Aula experimental agendada ✅\nTurma ${turma.cat} · ${unNome(turma.unidade)}\n${quando}, ${turma.hora}\nLeve roupa leve, chuteira ou tênis e garrafinha de água. Até lá! ⚽` } };
    }
    const sobrenome = al ? al.responsavel.split(" ").slice(1).join(" ") : "";
    return { agente: "matricula", titulo: `Matricular ${nome} (${idade} anos)?`, resumo: `${turmaNome(turma.id)} · pedido de ${quem}`, conf: 91, dados,
      regra: S.regras.matricula ? "Matrícula nova sempre passa por você (regra em Automações)." : null,
      acao: { tipo: "matricular", fone: ev.de, nome: quem, crianca: (nome + " " + sobrenome).trim(), idade, turma: turma.id,
        texto: `${saud(quem)} Matrícula de ${nome} confirmada na turma ${turma.cat} (${unNome(turma.unidade)}): ${turma.dias.join(", ")}, ${turma.hora}. Primeiro treino: ${proximaAula(turma)}. Bem-vindos à família Tio Edson! ⚽` } };
  }
  function agFalta(ev, al) {
    if (!al) return { agente: "frequencia", titulo: "Aviso de falta sem aluno identificado", resumo: ev.texto, conf: 45,
      acao: responder(ev, al, `${saud(ev.nome)} Pra registrar a falta, me diz o nome da criança e a turma?`) };
    const saude = /gripad|doente|febre|consulta|medic/.test(norm(ev.texto));
    return { agente: "frequencia", titulo: "Falta justificada registrada", resumo: `${al.nome} · aviso de ${al.responsavel}`, conf: 94,
      acao: { tipo: "falta", ids: [al.id], motivo: saude ? "saúde" : "aviso do responsável", fone: ev.de, nome: al.responsavel,
        texto: `${saud(al.responsavel)} Falta de ${primeiro(al.nome)} registrada como justificada.${saude ? " Melhoras! 💪" : " Até o próximo treino! ⚽"}` } };
  }
  function agComprovante(ev, al) {
    if (!al) return { agente: "cobranca", titulo: "Comprovante de quem?", resumo: ev.texto, conf: 40, acao: responder(ev, al, `${saud(ev.nome)} Recebi! Qual o nome do aluno, pra eu localizar a mensalidade?`) };
    return { agente: "cobranca", titulo: `Dar baixa na mensalidade de ${al.nome}?`, resumo: `${al.responsavel} mandou comprovante`, conf: 72,
      regra: S.regras.comprovante ? "Pagamento informado pelo pai, sem Pix correspondente no banco ainda." : null,
      dados: { aluno: al.nome, situacao: al.mensalidade, "Pix no banco": "não encontrado nas últimas 2h (simulado)" },
      acao: { tipo: "baixa", aluno: al.id, fone: ev.de, nome: al.responsavel, texto: `${saud(al.responsavel)} Pagamento da mensalidade de ${primeiro(al.nome)} confirmado. Obrigado! ✅` } };
  }
  function agFaq(ev, al, t) {
    const quem = al ? al.responsavel : ev.nome;
    const r = (titulo, conf, texto) => ({ agente: "atendimento", titulo, resumo: `${quem}: "${ev.texto}"`, conf, acao: responder(ev, al, `${saud(quem)} ${texto}`) });
    if (/onde fica|endereco|localiza|onde voces/.test(t))
      return r("Endereço informado", 95, S.unidades.map((u) => `📍 ${u.nome}: ${u.endereco}, ${u.bairro}`).join("\n"));
    if (/mensalidade|quanto|valor|preco|custa/.test(t))
      return r("Valor da mensalidade informado", 90, `A mensalidade é R$ ${S.regras.mensalidade}. A primeira aula é experimental e gratuita. Quer agendar?`);
    if (/horario|que horas|treino|sabado/.test(t)) {
      const sub = t.match(/sub\s*(\d+)/);
      const un = /iate/.test(t) ? "iate" : /golaco|atalaia/.test(t) ? "golaco" : null;
      let lista = S.turmas.filter((x) => (!un || x.unidade === un) && (!sub || faixa(x)[0] === +sub[1]) && (!/sabado/.test(t) || x.dias.includes("Sáb")));
      if (!lista.length) lista = S.turmas.filter((x) => !un || x.unidade === un);
      return r("Dúvida de horário respondida", sub || /sabado/.test(t) ? 93 : 87, lista.slice(0, 3).map((x) => `⚽ ${x.cat} · ${unNome(x.unidade)}: ${x.dias.join(", ")}, ${x.hora}`).join("\n"));
    }
    if (/copa|campeonato|jogo|torneio|colonia|ferias|recesso/.test(t)) {
      const e = S.eventos.filter((x) => x.data >= hojeISO()).sort((a, b) => a.data.localeCompare(b.data))[0];
      if (e) return r("Informação de evento enviada", 89, `${e.nome}: ${dataBR(e.data)}, ${e.local}. ${e.desc}`);
    }
    return { agente: "atendimento", titulo: "Pergunta fora do que o agente sabe", resumo: `${quem}: "${ev.texto}"`, conf: 38,
      acao: responder(ev, al, `${saud(quem)} Boa pergunta! Vou confirmar com o Tio Édson e te respondo ainda hoje, combinado?`) };
  }
  function agPix(ev) {
    const pend = pendentes();
    const exato = pend.filter((a) => norm(a.responsavel) === norm(ev.pagador));
    const reciboTxt = `{responsavel}, recebemos o Pix de R$ {valor} da mensalidade de {aluno}. Obrigado! ✅`;
    if (exato.length === 1) {
      const a = exato[0];
      return { agente: "cobranca", titulo: `Pix de R$ ${ev.valor} conciliado`, resumo: `${a.responsavel} → mensalidade de ${a.nome} · recibo enviado`, conf: 98,
        acao: { tipo: "baixa", aluno: a.id, fone: a.whatsapp, nome: a.responsavel, texto: "Oi, " + reciboTxt } };
    }
    const sob = norm(ev.pagador).split(" ").pop();
    const cands = pend.filter((a) => norm(a.responsavel).endsWith(sob));
    const a = cands[0];
    return { agente: "cobranca", titulo: `Pix de R$ ${ev.valor} de "${ev.pagador}": de quem é?`, resumo: `${cands.length} aluno(s) com mensalidade pendente e sobrenome parecido`, conf: cands.length ? 56 : 20,
      dados: { pagador: ev.pagador, valor: "R$ " + ev.valor, sugestao: a ? `${a.nome} (resp. ${a.responsavel})` : "nenhum", candidatos: cands.length },
      acao: { tipo: "baixa", aluno: a && a.id, candidatos: cands.map((c) => c.id), fone: a && a.whatsapp, nome: a && a.responsavel, texto: "Oi, " + reciboTxt } };
  }
  function agAgenda(ev) {
    const r = S.regras;
    if (ev.tipo === "vencimento") {
      const alvo = pais().filter((a) => a.mensalidade === "aberta");
      return { agente: "cobranca", titulo: `Lembrete de vencimento para ${alvo.length} responsáveis`, resumo: "Vence em 3 dias · modelo recorrente", conf: 99,
        regra: !r.recorrentes && alvo.length > r.massa ? `Envio em massa para ${alvo.length} responsáveis (limite: ${r.massa}).` : null,
        acao: { tipo: "lote", alunos: alvo.map((a) => a.id), texto: "Oi, {responsavel}! Lembrete amigável: a mensalidade de {aluno} vence em 3 dias. Pode pagar por Pix respondendo aqui. Obrigado! 🙏" } };
    }
    if (ev.tipo === "atraso") {
      const alvo = pais().filter((a) => a.mensalidade === "atrasada");
      return { agente: "cobranca", titulo: `Cobrar ${alvo.length} mensalidades em atraso`, resumo: "Atraso acima de 10 dias", conf: 95,
        regra: r.atraso ? "Cobrança de atraso sempre passa por você (regra em Automações)." : null,
        acao: { tipo: "lote", alunos: alvo.map((a) => a.id), texto: "Oi, {responsavel}, tudo bem? A mensalidade de {aluno} está em aberto há mais de 10 dias. Se já pagou, desconsidere. Se precisar combinar outra data, é só responder aqui. 🙏" } };
    }
    if (ev.tipo === "convocacao") {
      const e = S.eventos.find((x) => x.id === ev.evento);
      if (!e || e.convocacao !== "nao") return null;
      const alvo = e.inscritos.map(aluno).filter((a) => a && a.status === "ativo");
      e.convocacao = "aguardando";
      return { agente: "campeonatos", titulo: `Convocar ${alvo.length} atletas · ${e.nome}`, resumo: `${dataBR(e.data)} · ${e.local}`, conf: 97,
        regra: alvo.length > r.massa ? `Envio em massa para ${alvo.length} responsáveis (limite sem aprovação: ${r.massa}).` : null,
        acao: { tipo: "lote", evento: e.id, alunos: alvo.map((a) => a.id), texto: "Olá, {responsavel}! ⚽ {aluno} está convocado! 🏆 *{evento}*, dia {data} · {local}. Chegar 30 min antes, com uniforme completo e garrafa de água. Confirma presença respondendo SIM. 🙌" } };
    }
    return null;
  }
  function agChamada(ev) {
    const t = norm(ev.texto);
    const turma = S.turmas.find((x) => t.includes(norm(x.cat)) && (/iate/.test(t) ? x.unidade === "iate" : /golaco/.test(t) ? x.unidade === "golaco" : true));
    const parte = (ev.texto.split(/faltaram|faltou/i)[1] || "").replace(/[.!]/g, "");
    const nomes = parte.split(/,| e /).map((s) => s.trim()).filter(Boolean);
    const achados = [], nao = [];
    nomes.forEach((n) => { const a = turma && ativos().find((x) => x.turma === turma.id && norm(primeiro(x.nome)) === norm(n)); a ? achados.push(a) : nao.push(n); });
    const ok = turma && achados.length && !nao.length;
    return { agente: "frequencia", titulo: ok ? `Chamada registrada: ${achados.length} falta(s)` : "Chamada com aluno não identificado", resumo: `${turma ? turmaNome(turma.id) : "turma não identificada"} · ${ev.nome}`, conf: ok ? 93 : 55,
      dados: { turma: turma ? turmaNome(turma.id) : "—", faltas: achados.map((a) => a.nome).join(", ") || "—", "não achei": nao.join(", ") || "—" },
      acao: { tipo: "falta", ids: achados.map((a) => a.id), motivo: "chamada do professor", fone: ev.de, nome: ev.nome,
        texto: `Chamada registrada ✅ ${achados.length} falta(s): ${achados.map((a) => primeiro(a.nome)).join(", ")}.` } };
  }

  // ---------- EXECUÇÃO ----------
  function executar(job, quem) {
    const a = job.acao;
    job.quem = quem; job.fim = agora(); job.t = Date.now();
    switch (a.tipo) {
      case "responder":
        enviar(a.fone, a.nome, a.texto); job.enviadas = 1; job.min = 2;
        // Guarda o contexto para juntar a próxima mensagem do mesmo contato ao pedido de matrícula
        if (job.agente === "matricula" && a.fone) S.ctx[a.fone] = { tipo: "matricula", texto: job.entrada.texto };
        break;
      case "optout": { const al = aluno(a.aluno); if (al) al.optout = true; enviar(a.fone, a.nome, a.texto); job.enviadas = 1; job.min = 1; break; }
      case "experimental": S.experimentais.push({ fone: a.fone, nome: a.nome, turma: a.turma, idade: a.idade, quando: a.quando }); enviar(a.fone, a.nome, a.texto); job.enviadas = 1; job.min = 8; break;
      case "matricular": {
        const t = S.turmas.find((x) => x.id === a.turma);
        const novo = { id: "a" + String(S.alunos.length + 1).padStart(3, "0"), nome: a.crianca, idade: a.idade, turma: a.turma, unidade: t.unidade, status: "ativo",
          responsavel: /^contato novo/i.test(a.nome) ? ((a.nome.match(/\((.+)\)/) || [])[1] || `Responsável de ${primeiro(a.crianca)}`) : a.nome, whatsapp: a.fone, optout: false, mensalidade: "aberta", desde: new Date().getFullYear(), origem: job.origem === "manual" ? "manual" : "WhatsApp" };
        S.alunos.push(novo);
        if (a.fone) enviar(a.fone, a.nome, a.texto);
        job.resultado = `Matrícula feita: ${novo.nome} em ${turmaNome(novo.turma)}`; job.enviadas = a.fone ? 1 : 0; job.min = 15; break;
      }
      case "baixa": {
        const al = aluno(a.aluno);
        if (al) {
          al.mensalidade = "paga"; enviar(al.whatsapp, al.responsavel, preencher(a.texto, al)); job.resultado = `Mensalidade de ${al.nome} paga · recibo enviado`; job.enviadas = 1;
          // Outra pendência sobre o mesmo pagamento se resolve sozinha
          S.jobs.filter((x) => x !== job && x.status === "aguardando" && x.acao.tipo === "baixa" && x.acao.aluno === al.id).forEach((x) => {
            Object.assign(x, { status: "entregue", quem: "auto", t: Date.now(), fim: agora(), titulo: "Pendência resolvida sozinha", resultado: `O pagamento de ${al.nome} foi confirmado; não precisa mais de você` });
          });
        }
        job.min = 4; break;
      }
      case "falta":
        a.ids.forEach((id) => S.presencas.push({ aluno: id, data: hojeISO(), motivo: a.motivo }));
        if (a.texto && a.fone) { enviar(a.fone, a.nome, a.texto); job.enviadas = 1; }
        job.min = 2 * Math.max(1, a.ids.length); break;
      case "confirmacao": {
        const e = S.eventos.find((x) => x.id === a.evento);
        if (!e.confirmados.includes(a.aluno)) e.confirmados.push(a.aluno);
        enviar(a.fone, a.nome, a.texto); job.enviadas = 1; job.min = 1;
        let ag = S.jobs.find((j) => j.agrega === e.id);
        if (!ag) { ag = { id: uid(), agrega: e.id, agente: "campeonatos", origem: "whatsapp", status: "entregue", quem: "auto", enviadas: 0, min: 0 }; S.jobs.push(ag); }
        Object.assign(ag, { t: Date.now(), hora: agora(), titulo: `Confirmações · ${e.nome}: ${e.confirmados.length} de ${e.inscritos.length}`, resumo: "Cada SIM recebido atualiza a lista de inscritos sozinho" });
        break;
      }
      case "lote": return enviarLote(job);
    }
    if (/\?$/.test(job.titulo) && job.resultado) { job.titulo = job.resultado; job.resultado = job.resumo; }
    job.status = "entregue"; job.novo = true;
    atualizar();
  }
  function enviarLote(job) {
    const a = job.acao;
    const e = a.evento && S.eventos.find((x) => x.id === a.evento);
    const alvo = a.alunos.map(aluno).filter(Boolean);
    const lista = alvo.filter((x) => !x.optout);
    const pulados = alvo.length - lista.length;
    job.status = "enviando"; job.prog = 0; job.total = lista.length;
    let ok = 0, falhas = 0, i = 0;
    atualizar();
    const it = setInterval(() => {
      if (i >= lista.length) {
        clearInterval(it);
        job.status = "entregue"; job.novo = true; job.t = Date.now(); job.fim = agora();
        job.enviadas = ok; job.min = ok;
        job.resultado = `${ok} enviadas · ${falhas} falha(s)${pulados ? ` · ${pulados} pediram SAIR` : ""}`;
        if (e) { e.convocacao = "enviada"; S.filaSim.push(...lista.filter(() => Math.random() < 0.5).map((x) => x.id)); }
        atualizar();
        return;
      }
      const x = lista[i++];
      if (Math.random() < 0.04) falhas++; else { ok++; enviar(x.whatsapp, x.responsavel, preencher(a.texto, x, e)); }
      job.prog = i; atualizar();
    }, S.velocidade === "rapido" ? 120 : 260);
  }

  // ---------- DECISÕES HUMANAS ----------
  function aprovar(id) { const j = S.jobs.find((x) => x.id === id); if (!j) return; executar(j, "aprovado"); toast("✅ Aprovado. O motor executou a ação."); }
  function rejeitar(id) {
    const j = S.jobs.find((x) => x.id === id);
    modal(`<h3>Rejeitar</h3><p class="sub">${esc(j.titulo)}. Nada será enviado. O motivo fica no histórico para ajustar as regras.</p>
      ${["Informação errada", "Não é o momento", "Vou resolver pessoalmente", "Outro motivo"].map((m, i) => `<label class="chk"><input type="radio" name="mot" value="${m}" ${i ? "" : "checked"}> ${m}</label>`).join("")}
      <div class="actions"><button class="btn out" data-fechar>Voltar</button><button class="btn" id="okRej">Rejeitar</button></div>`);
    $("#okRej").onclick = () => {
      j.status = "rejeitado"; j.quem = "rejeitado"; j.motivoRej = $("input[name=mot]:checked").value; j.fim = agora();
      if (j.acao.evento) { const e = S.eventos.find((x) => x.id === j.acao.evento); if (e) e.convocacao = "nao"; }
      fechar(); atualizar(); toast("Rejeitado. Nada foi enviado.");
    };
  }
  function ajustar(id) {
    const j = S.jobs.find((x) => x.id === id), a = j.acao;
    let campos = "";
    if (a.tipo === "matricular") campos = `<div class="row2"><label>Nome da criança<input id="ajNome" value="${esc(a.crianca)}"></label><label>Idade<input id="ajIdade" type="number" value="${a.idade}"></label></div>
      <label>Turma<select id="ajTurma">${S.turmas.map((t) => `<option value="${t.id}" ${t.id === a.turma ? "selected" : ""}>${esc(turmaNome(t.id))} · ${t.dias.join(", ")} ${t.hora}</option>`).join("")}</select></label>`;
    if (a.tipo === "baixa") {
      const ids = [...new Set([...(a.candidatos || []), ...pendentes().map((x) => x.id)])];
      campos = `<label>Este pagamento é de qual aluno?<select id="ajAluno">${ids.map((i) => { const x = aluno(i); return `<option value="${i}" ${i === a.aluno ? "selected" : ""}>${esc(x.nome)} · resp. ${esc(x.responsavel)} (${x.mensalidade})${(a.candidatos || []).includes(i) ? " · sugerido" : ""}</option>`; }).join("")}</select></label>`;
    }
    const varsInfo = a.tipo === "lote" || a.tipo === "baixa" ? `<p class="mini">Variáveis: {responsavel} {aluno} {turma} {evento} {data} {local} {valor}</p>` : "";
    modal(`<h3>Ajustar e aprovar</h3><p class="sub">${esc(j.titulo)}</p>${campos}
      ${a.texto !== undefined ? `<label>Mensagem${a.tipo === "lote" ? ` (vai para ${a.alunos.length} responsáveis)` : ""}<textarea id="ajTexto">${esc(a.texto)}</textarea></label>${varsInfo}` : ""}
      <div class="actions"><button class="btn out" data-fechar>Voltar</button><button class="btn ok" id="okAj">Salvar e aprovar</button></div>`);
    $("#okAj").onclick = () => {
      if ($("#ajTexto")) a.texto = $("#ajTexto").value;
      if (a.tipo === "matricular") {
        a.crianca = $("#ajNome").value.trim(); a.idade = +$("#ajIdade").value; a.turma = $("#ajTurma").value;
        const t = S.turmas.find((x) => x.id === a.turma);
        a.texto = a.texto.replace(/turma .+?\)/, `turma ${t.cat} (${unNome(t.unidade)})`);
      }
      if (a.tipo === "baixa") { a.aluno = $("#ajAluno").value; const x = aluno(a.aluno); a.fone = x.whatsapp; a.nome = x.responsavel; }
      fechar(); executar(j, "ajustado"); toast("✅ Ajustado e executado.");
    };
  }

  // ---------- ENTRADA MANUAL ----------
  let manTipo = "aviso";
  function abrirManual(tipo) {
    if (tipo) manTipo = tipo;
    const tipos = { aviso: [IC.megaphone, "Aviso para pais"], aluno: [IC.user, "Aluno"], pagamento: [IC.cash, "Pagamento"], evento: [IC.trophy, "Campeonato ou evento"], falta: [IC.clip, "Falta"] };
    const opAlunos = (f) => ativos().filter(f || (() => true)).sort((a, b) => a.nome.localeCompare(b.nome)).map((a) => `<option value="${a.id}">${esc(a.nome)} · ${esc(turmaNome(a.turma))}</option>`).join("");
    const forms = {
      aviso: `<label>Para quem<select id="mPub"><option value="todos">Todos os responsáveis ativos</option>${S.unidades.map((u) => `<option value="u:${u.id}">Unidade ${u.nome}</option>`).join("")}${S.turmas.map((t) => `<option value="t:${t.id}">Turma ${esc(turmaNome(t.id))}</option>`).join("")}${S.eventos.filter((e) => e.inscritos.length).map((e) => `<option value="e:${e.id}">Inscritos: ${esc(e.nome)}</option>`).join("")}</select></label>
        <label>Mensagem<textarea id="mTxt">Olá, {responsavel}! Aviso da Escolinha Tio Edson: </textarea></label><p class="mini">Variáveis: {responsavel} {aluno} {turma} {unidade} {hora}</p>`,
      aluno: `<div class="row2"><label>Nome da criança<input id="mNome"></label><label>Idade<input id="mIdade" type="number" min="3" max="15" value="8"></label></div>
        <label>Turma<select id="mTurma">${S.turmas.map((t) => `<option value="${t.id}">${esc(turmaNome(t.id))} · ${t.dias.join(", ")} ${t.hora}</option>`).join("")}</select></label>
        <div class="row2"><label>Responsável<input id="mResp"></label><label>WhatsApp<input id="mZap" placeholder="5579 9…"></label></div>`,
      pagamento: `<label>Aluno<select id="mAl">${opAlunos((a) => a.mensalidade !== "paga")}</select></label><label>Forma<select id="mForma"><option>Dinheiro</option><option>Pix</option><option>Cartão</option></select></label>`,
      evento: `<label>Nome<input id="mEv" placeholder="Ex.: Festival de Verão"></label><div class="row2"><label>Data<input id="mData" type="date"></label><label>Local<select id="mLocal">${S.unidades.map((u) => `<option>${u.nome}</option>`).join("")}</select></label></div>
        <label>Categorias convocadas<select id="mCat"><option value="">Todas</option>${[...new Set(S.turmas.map((t) => t.cat.replace(/ \(.*\)/, "")))].map((c) => `<option>${c}</option>`).join("")}</select></label>`,
      falta: `<label>Aluno<select id="mAl">${opAlunos()}</select></label><label>Motivo<input id="mMot" value="aviso por telefone"></label><label class="chk"><input type="checkbox" id="mAvisa" checked> Avisar o responsável no WhatsApp</label>`,
    };
    const notas = {
      aviso: "Entrada manual executa na hora: o motor só cuida da fila de envio, com intervalo e respeitando quem pediu SAIR.",
      aluno: "Plano B para quem chega fora do WhatsApp. O responsável recebe as boas-vindas automaticamente.",
      pagamento: "Use para dinheiro ou Pix que não chegou pelo webhook. O recibo sai sozinho.",
      evento: "Depois de criar, o agente Campeonatos prepara a convocação e manda para sua aprovação.",
      falta: "Para quando o aviso chegou por ligação ou pessoalmente.",
    };
    modal(`<h3>Fazer na mão</h3><p class="sub">O normal é o sistema fazer sozinho. Use isto para exceções.</p>
      <div class="pick">${Object.entries(tipos).map(([k, [i, n]]) => `<button data-mtipo="${k}" class="${k === manTipo ? "on" : ""}">${i}${n}</button>`).join("")}</div>
      ${forms[manTipo]}<p class="note">${notas[manTipo]}</p>
      <div class="actions"><button class="btn out" data-fechar>Cancelar</button><button class="btn" id="okMan">Registrar</button></div>`);
    $("#modalCard").querySelectorAll("[data-mtipo]").forEach((b) => (b.onclick = () => abrirManual(b.dataset.mtipo)));
    $("#okMan").onclick = salvarManual;
  }
  function manual(spec, tipo) {
    const job = { id: uid(), t: Date.now(), hora: agora(), origem: "manual", entrada: { origem: "manual", tipo }, status: "rodando", passo: 3, enviadas: 0, min: 0, conf: 100, ...spec };
    S.conn.manual++;
    S.webhooks.unshift({ hora: job.hora, origem: "manual", corpo: JSON.stringify({ user: "Tio Édson", tipo }) });
    S.jobs.push(job);
    executar(job, "manual");
  }
  function salvarManual() {
    const v = (id) => ($(id) ? $(id).value.trim() : "");
    if (manTipo === "aviso") {
      const p = v("#mPub"); const [k, id] = p.split(":");
      const alvo = ativos().filter((a) => p === "todos" || (k === "u" && a.unidade === id) || (k === "t" && a.turma === id) || (k === "e" && S.eventos.find((e) => e.id === id).inscritos.includes(a.id)));
      if (!v("#mTxt")) return toast("Escreva a mensagem.");
      manual({ agente: "campeonatos", titulo: `Aviso manual para ${alvo.length} responsáveis`, resumo: v("#mTxt").slice(0, 80), acao: { tipo: "lote", alunos: alvo.map((a) => a.id), texto: v("#mTxt") } }, "aviso");
    }
    if (manTipo === "aluno") {
      if (!v("#mNome") || !v("#mResp")) return toast("Preencha nome e responsável.");
      const t = S.turmas.find((x) => x.id === v("#mTurma"));
      manual({ agente: "matricula", titulo: `Matrícula manual: ${v("#mNome")}`, resumo: turmaNome(t.id),
        acao: { tipo: "matricular", crianca: v("#mNome"), idade: +v("#mIdade"), turma: t.id, fone: v("#mZap"), nome: v("#mResp"),
          texto: `${saud(v("#mResp"))} Matrícula de ${primeiro(v("#mNome"))} confirmada na turma ${t.cat} (${unNome(t.unidade)}): ${t.dias.join(", ")}, ${t.hora}. Bem-vindos à família Tio Edson! ⚽` } }, "aluno");
    }
    if (manTipo === "pagamento") {
      const a = aluno(v("#mAl"));
      manual({ agente: "cobranca", titulo: `Baixa manual (${v("#mForma")})`, resumo: `${a.nome} · recibo enviado`, acao: { tipo: "baixa", aluno: a.id, texto: "Oi, {responsavel}! Pagamento da mensalidade de {aluno} registrado. Obrigado! ✅" } }, "pagamento");
    }
    if (manTipo === "evento") {
      if (!v("#mEv") || !v("#mData")) return toast("Preencha nome e data.");
      const cat = v("#mCat");
      const e = { id: "ev" + uid(), nome: v("#mEv"), tipo: "campeonato", data: v("#mData"), local: v("#mLocal"), desc: "", convocacao: "nao", confirmados: [],
        inscritos: ativos().filter((a) => !cat || turmaDe(a).cat.startsWith(cat)).map((a) => a.id) };
      S.eventos.push(e);
      manual({ agente: "campeonatos", titulo: `Evento criado: ${e.nome}`, resumo: `${dataBR(e.data)} · ${e.local} · ${e.inscritos.length} atletas`, acao: { tipo: "registro" } }, "evento");
      fechar();
      setTimeout(() => { receber({ origem: "agenda", tipo: "convocacao", evento: e.id }); }, 900);
      toast("Evento criado. O agente Campeonatos está preparando a convocação.");
      return;
    }
    if (manTipo === "falta") {
      const a = aluno(v("#mAl"));
      manual({ agente: "frequencia", titulo: "Falta registrada manualmente", resumo: a.nome,
        acao: { tipo: "falta", ids: [a.id], motivo: v("#mMot"), fone: $("#mAvisa").checked ? a.whatsapp : null, nome: a.responsavel, texto: `${saud(a.responsavel)} Registramos a falta de ${primeiro(a.nome)} hoje. Até o próximo treino! ⚽` } }, "falta");
    }
    fechar(); toast("Registrado. Ação executada e salva no histórico.");
  }

  // ---------- TELAS ----------
  const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}min` : `${m} min`);
  const QUEM = { auto: ["Sozinho", "ok"], aprovado: ["Você aprovou", "ac"], ajustado: ["Você ajustou", "warn"], manual: ["Manual", ""], rejeitado: ["Recusado", "bad"] };
  const sv = (p) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  Object.assign(IC, {
    users: sv('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.9-4.8 5.5-4.8s4.9 1.6 5.5 4.8"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.6c1.7.6 2.9 2 3.3 4.4"/>'),
    back: sv('<path d="m14.5 5-7 7 7 7"/>'),
    chev: sv('<path d="m9.5 5 7 7-7 7"/>'),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    cal: sv('<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 10.5h16"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18"/>'),
    alert: sv('<path d="M12 4 3 19.5h18L12 4Z"/><path d="M12 10v4.5M12 17.2v.01"/>'),
    shield: sv('<path d="M12 3.5 5 6.5v5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9v-5l-7-3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
    person: sv('<circle cx="12" cy="8.5" r="3.7"/><path d="M4.8 20c.9-3.9 3.7-5.9 7.2-5.9s6.3 2 7.2 5.9"/>'),
  });
  IC.whats = IC.chat;

  function stats() {
    const all = S.jobs.filter((j) => j.status === "entregue" && !j.agrega);
    const tipo = (t) => all.filter((j) => j.acao && j.acao.tipo === t).length;
    return {
      total: S.jobs.filter((j) => ["entregue", "aguardando", "rejeitado"].includes(j.status) && !j.agrega && !j.oculto).length,
      auto: all.filter((j) => j.quem === "auto" && !j.oculto).length,
      msgs: all.reduce((s, j) => s + (j.enviadas || 0), 0),
      pix: tipo("baixa") + all.filter((j) => !j.acao && j.agente === "cobranca").length,
      matr: tipo("matricular") + tipo("experimental"),
      faltas: S.presencas.length,
      min: all.reduce((s, j) => s + (j.min || 0), 0),
    };
  }
  const iniciais = (n) => String(n).split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const avatar = (n) => `<span class="av">${esc(iniciais(n))}</span>`;
  const tagMens = (m) => ({ paga: '<span class="tag ok">Em dia</span>', aberta: '<span class="tag warn">Em aberto</span>', atrasada: '<span class="tag bad">Atrasada</span>', cancelada: '<span class="tag">Cancelada</span>' }[m]);
  const DSEM = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const DSEM_LONGO = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
  function semana() {
    const h = new Date(); const dow = (h.getDay() + 6) % 7;
    return DSEM.map((n, i) => { const d = new Date(h); d.setDate(h.getDate() - dow + i); return { n, num: d.getDate(), hoje: i === dow, idx: i }; });
  }
  const hoje = () => (new Date().getDay() + 6) % 7;
  const saudacao = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };
  const topo = (titulo, sub, extra) => `<header class="hd"><div class="ttl"><h1>${titulo}</h1>${sub ? `<small>${sub}</small>` : ""}</div>${extra || ""}</header>`;
  const voltar = (para, titulo) => `<header class="hd bk"><a class="back" href="#${para}" aria-label="Voltar">${IC.back}</a><h1>${titulo}</h1><span class="sp"></span></header>`;
  const vazio = (t, s) => `<div class="empty"><b>${t}</b>${s || ""}</div>`;
  function setHTML(el, h) { if (el && el._h !== h) { el.innerHTML = h; el._h = h; } }
  // Paginação simples: itens por página fixos e navegação Anterior / Próxima
  const PAG = { fila: 0, alunos: 0, historico: 0, mens: 0 };
  const POR = { fila: 3, alunos: 12, historico: 10, mens: 10 };
  function paginar(lista, k) {
    const por = POR[k], total = lista.length, paginas = Math.max(1, Math.ceil(total / por));
    PAG[k] = Math.min(Math.max(0, PAG[k]), paginas - 1);
    const ini = PAG[k] * por, itens = lista.slice(ini, ini + por);
    const nav = paginas < 2 ? "" : `<nav class="pag" aria-label="Paginação"><button ${PAG[k] === 0 ? "disabled" : ""} data-pag="${k}" data-d="-1">${IC.back}Anterior</button><span>${ini + 1} a ${ini + itens.length} de ${total}<small>página ${PAG[k] + 1} de ${paginas}</small></span><button ${PAG[k] >= paginas - 1 ? "disabled" : ""} data-pag="${k}" data-d="1">Próxima${IC.chev}</button></nav>`;
    return { itens, nav };
  }

  // ----- INÍCIO -----
  function vInicio() {
    const q = (ic, t, attr) => `<button class="q" ${attr}><span>${ic}</span>${t}</button>`;
    return `<header class="hd"><div class="who"><span class="ring"><img src="img/escudo.png" alt=""></span><div><small>${saudacao()},</small><h1>Tio Édson</h1></div></div><span class="pill-on" id="pOn"></span></header>
      <div class="cols">
        <div class="col-main">
          <section class="o3"><h2 class="st">Precisa de você <span class="count" id="pCount">0</span></h2><div class="stack" id="pFila"></div></section>
          <div class="stack o4" id="pRun"></div>
        </div>
        <div class="col-side">
          <section class="card hero o1" id="pHero"></section>
          <section class="o2"><h2 class="st">Fazer algo na mão</h2>
            <div class="quick">${q(IC.megaphone, "Avisar pais", 'data-manual="aviso"')}${q(IC.users, "Novo aluno", 'data-manual="aluno"')}${q(IC.cash, "Pagamento", 'data-manual="pagamento"')}${q(IC.clip, "Falta", 'data-manual="falta"')}${q(IC.chat, "Testar WhatsApp", "data-testwa")}</div></section>
          <section class="o5"><h2 class="st">Já resolvido hoje<a class="more" href="#historico">Ver tudo</a></h2><div class="list" id="pFeed"></div></section>
        </div>
      </div>`;
  }
  function pintarInicio() {
    const st = stats();
    const pct = st.total ? Math.round((st.auto / st.total) * 100) : 0;
    const on = S.velocidade !== "pausado", po = $("#pOn");
    if (po) { po.className = "pill-on" + (on ? "" : " off"); po.innerHTML = `<i></i>${on ? "Automático" : "Pausado"}`; }
    const s3 = (ic, n, t) => `<div><span class="si">${ic}</span><b>${n}</b><small>${t}</small></div>`;
    setHTML($("#pHero"), `<div class="hero-t"><div><small>Hoje o sistema resolveu sozinho</small><div class="big">${st.auto}<span> de ${st.total} tarefas</span></div></div><span class="bolt">${IC.bolt}</span></div>
      <div class="prog"><i style="width:${pct}%"></i></div>
      <p class="mini">${pct}% sem ninguém tocar · cerca de ${hm(st.min)} poupadas (estimativa da demo)</p>
      <div class="stats3">${s3(IC.chat, st.msgs, "mensagens enviadas")}${s3(IC.cash, st.pix, "pagamentos")}${s3(IC.user, st.matr, "matrículas e aulas teste")}</div>`);
    const fila = S.jobs.filter((j) => j.status === "aguardando").sort((a, b) => a.t - b.t);
    const c = $("#pCount"); c.textContent = fila.length; c.className = "count" + (fila.length ? "" : " zero");
    const pgF = paginar(fila, "fila");
    setHTML($("#pFila"), fila.length ? pgF.itens.map(cartao).join("") + pgF.nav : `<div class="empty ok">${IC.check}<b>Tudo em dia</b>O sistema está cuidando do resto. Quando precisar de você, aparece aqui.</div>`);
    const run = S.jobs.filter((j) => j.status === "rodando" || j.status === "enviando");
    setHTML($("#pRun"), run.map(rodando).join(""));
    const ent = S.jobs.filter((j) => j.status === "entregue" && !j.oculto).sort((a, b) => b.t - a.t).slice(0, 6);
    setHTML($("#pFeed"), ent.map(itemFeed).join("") || vazio("Ainda nada hoje"));
    ent.forEach((j) => { if (j.novo) setTimeout(() => { j.novo = false; }, 1500); });
  }
  function cartao(j) {
    const a = j.acao, ag = AGENTES[j.agente];
    const ent = j.entrada || {};
    const inB = ent.texto ? `<div class="bubble in"><span class="who">${esc(ent.nome || "")}</span>${esc(ent.texto)}</div>` : "";
    let prev = "";
    if (j.dados) prev += `<dl class="kv">${Object.entries(j.dados).map(([k, v]) => `<dt>${esc(k)}</dt><dd class="${v === "—" ? "miss" : ""}">${esc(v)}</dd>`).join("")}</dl>`;
    if (a.tipo === "lote") {
      const al = aluno(a.alunos[0]); const e = a.evento && S.eventos.find((x) => x.id === a.evento);
      prev += `<p class="mini">Vai para <b>${a.alunos.length} responsáveis</b>${e ? ` (inscritos: ${esc(e.nome)})` : ""}, um de cada vez. Quem pediu SAIR é pulado.</p>
        <div class="prev"><div class="bubble"><span class="who">Exemplo para ${esc(al ? al.responsavel : "")}</span>${esc(preencher(a.texto, al, e))}</div></div>`;
    } else if (a.tipo === "baixa") {
      const al = aluno(a.aluno);
      prev += `<div class="prev">${inB}${al ? `<div class="bubble"><span class="who">Recibo que será enviado</span>${esc(preencher(a.texto, al))}</div>` : ""}</div>`;
    } else if (a.texto) prev += `<div class="prev">${inB}<div class="bubble"><span class="who">Resposta proposta</span>${esc(a.texto)}</div></div>`;
    const low = j.conf < 60;
    return `<article class="ask ${low ? "low" : ""}">
      <div class="ask-h"><span class="ic">${ag.ico}</span><div class="grow"><b>${esc(j.titulo)}</b><small>${ag.nome} · ${ORIGENS[j.origem].nome} · ${j.hora}</small></div></div>
      <p class="why">${IC.alert}<span>${esc(j.motivo)}</span></p>
      ${prev}
      <div class="btns"><button class="btn" data-ap="${j.id}">Aprovar</button><button class="btn out" data-aj="${j.id}">Ajustar</button><button class="btn txt" data-rj="${j.id}">Recusar</button></div>
      ${S.regras.aprovWpp ? `<small class="mini">O Tio Édson também recebe no WhatsApp: 1 aprova, 2 ajusta, 3 recusa.</small>` : ""}
    </article>`;
  }
  function rodando(j) {
    const ag = AGENTES[j.agente];
    if (j.status === "enviando") return `<div class="run"><div class="t">${ag.ico}<span>${esc(j.titulo)}</span></div><div class="prog"><i style="width:${Math.round((j.prog / Math.max(1, j.total)) * 100)}%"></i></div><small class="mini">Enviando ${j.prog} de ${j.total}, com intervalo para proteger o número</small></div>`;
    const passos = ["Recebido", "Entendido", "Validado", "Decidindo"];
    return `<div class="run"><div class="t">${ORIGENS[j.origem].ico}<span>${esc(j.entrada && j.entrada.texto ? `"${j.entrada.texto}"` : j.titulo)}</span></div>
      <div class="dots">${passos.map((p, i) => `<span class="${i < j.passo ? "ok" : i === j.passo ? "now" : ""}">${p}</span>`).join("")}</div></div>`;
  }
  function itemFeed(j) {
    const ag = AGENTES[j.agente]; const q = QUEM[j.quem] || QUEM.auto;
    const fone = j.fone || (j.acao && j.acao.fone);
    return `<div class="row ${fone ? "click" : ""} ${j.novo ? "novo" : ""}" ${fone ? `data-fone="${esc(fone)}"` : ""}>
      <span class="ic">${ag.ico}</span><div class="grow"><b>${esc(j.titulo)}</b><small>${esc(j.resultado || j.resumo || "")}</small></div><div class="end"><time>${j.fim || j.hora}</time><span class="tag ${q[1]}">${q[0]}</span></div></div>`;
  }

  // ----- ALUNOS -----
  let alBusca = "", alFiltro = "todos", diaSel = null;
  function vAlunos() {
    const chip = (k, n) => `<button class="chip ${alFiltro === k ? "on" : ""}" data-filtro="${k}">${n}</button>`;
    return topo("Alunos", `${ativos().length} alunos ativos`, `<button class="btn sm" data-manual="aluno">${IC.plus}Novo</button>`) +
      `<label class="search">${IC.search}<input id="busca" placeholder="Buscar aluno ou responsável" value="${esc(alBusca)}" autocomplete="off"></label>
      <div class="chips">${chip("todos", "Todos")}${chip("aberta", "Mensalidade em aberto")}${chip("iate", "Iate Clube")}${chip("golaco", "Arena Golaço")}</div>
      <div class="list" id="alLista">${listaAlunos()}</div><div id="alPag">${navAlunos()}</div>`;
  }
  function filtrarAlunos() {
    const b = norm(alBusca);
    let l = ativos();
    if (alFiltro === "aberta") l = l.filter((a) => a.mensalidade === "aberta" || a.mensalidade === "atrasada");
    if (alFiltro === "iate" || alFiltro === "golaco") l = l.filter((a) => a.unidade === alFiltro);
    if (b) l = l.filter((a) => norm(a.nome + " " + a.responsavel).includes(b));
    l.sort((x, y) => x.nome.localeCompare(y.nome));
    return l;
  }
  const navAlunos = () => paginar(filtrarAlunos(), "alunos").nav;
  function pintarAlunos() { const l = $("#alLista"); if (l) { l.innerHTML = listaAlunos(); $("#alPag").innerHTML = navAlunos(); } }
  function listaAlunos() {
    return paginar(filtrarAlunos(), "alunos").itens.map((a) => `<a class="row" href="#aluno/${a.id}">${avatar(a.nome)}<div class="grow"><b>${esc(a.nome)}</b><small>${esc(turmaNome(a.turma))}</small></div>${tagMens(a.mensalidade)}<span class="go">${IC.chev}</span></a>`).join("") || vazio("Nenhum aluno encontrado", "Tente outro nome ou limpe o filtro.");
  }

  // ----- PERFIL DO ALUNO -----
  function faixaSemana(dias, sel, clicavel) {
    return `<div class="week">${semana().map((d) => {
      const tem = typeof dias === "function" ? dias(d) : dias.includes(d.n);
      return `<${clicavel ? "button data-dia=" + d.idx : "div"} class="d ${d.hoje ? "hoje" : ""} ${sel === d.idx ? "sel" : ""}"><small>${d.n}</small><b>${d.num}</b><i class="${tem ? "on" : ""}"></i></${clicavel ? "button" : "div"}>`;
    }).join("")}</div>`;
  }
  function vAluno(id) {
    const a = aluno(id);
    if (!a) return voltar("alunos", "Aluno") + vazio("Aluno não encontrado");
    const t = turmaDe(a);
    const faltas = S.presencas.filter((p) => p.aluno === a.id).length;
    const evs = S.eventos.filter((e) => e.inscritos.includes(a.id));
    const msgs = ((S.convs[a.whatsapp] || {}).msgs || []).filter((m) => m.de !== "sys").slice(-3);
    const s3 = (n, t2) => `<div><b>${n}</b><small>${t2}</small></div>`;
    return voltar("alunos", "Perfil do aluno") + `<div class="cols"><div class="col-main">
      <section class="prof"><span class="ring big">${esc(iniciais(a.nome))}</span><h2>${esc(a.nome)}</h2><p>${a.idade} anos · ${esc(t.cat)}</p><p class="mini">${esc(unNome(t.unidade))} · ${esc(t.prof)}</p></section>
      <section class="card stats3 plain">${s3(faltas, faltas === 1 ? "falta" : "faltas")}${s3(`<span class="mens ${a.mensalidade}">${{ paga: "Em dia", aberta: "Em aberto", atrasada: "Atrasada", cancelada: "Cancelada" }[a.mensalidade]}</span>`, "mensalidade")}${s3(a.desde, "aluno desde")}</section>
      <section><h2 class="st">Dias de treino</h2>${faixaSemana((d) => t.dias.includes(d.n), null, false)}<p class="mini ctr">${t.dias.join(", ")} · ${esc(t.hora)}</p></section>
      </div><div class="col-side">
      <section class="card"><h2 class="st">Responsável</h2>
        <div class="row flat">${avatar(a.responsavel)}<div class="grow"><b>${esc(a.responsavel)}</b><small>${esc(a.whatsapp)}${a.optout ? " · pediu SAIR" : ""}</small></div><button class="btn sm" data-fone="${esc(a.whatsapp)}">${IC.chat}WhatsApp</button></div>
        ${msgs.length ? `<div class="prev">${msgs.map((m) => `<div class="bubble ${m.de === "pai" ? "in" : ""}">${esc(m.texto)}</div>`).join("")}</div>` : `<p class="mini">Nenhuma conversa ainda. Toque em WhatsApp para testar.</p>`}</section>
      ${a.mensalidade === "paga" ? "" : `<section class="card"><h2 class="st">Mensalidade</h2><div class="row flat"><div class="grow"><b>${tagMens(a.mensalidade)}</b><small>R$ ${S.regras.mensalidade} (valor da demo)</small></div><button class="btn sm" data-manual="pagamento" data-pre="${a.id}">Dar baixa</button></div></section>`}
      <section class="card"><h2 class="st">Campeonatos</h2>${evs.length ? evs.map((e) => `<div class="row flat"><span class="ic">${IC.trophy}</span><div class="grow"><b>${esc(e.nome)}</b><small>${dataBR(e.data)} · ${esc(e.local)}</small></div>${e.confirmados.includes(a.id) ? '<span class="tag ok">Confirmou</span>' : e.convocacao === "enviada" ? '<span class="tag warn">Sem resposta</span>' : '<span class="tag">Convocado</span>'}</div>`).join("") : '<p class="mini">Ainda não foi convocado para nenhum campeonato.</p>'}</section>
      <div class="btns"><button class="btn out" data-edit="${a.id}">${IC.edit}Editar dados</button><button class="btn out" data-manual="falta" data-pre="${a.id}">${IC.clip}Registrar falta</button></div>
      </div></div>`;
  }

  // ----- CAMPEONATOS -----
  function vCampeonatos() {
    const evs = [...S.eventos].sort((a, b) => a.data.localeCompare(b.data));
    return topo("Campeonatos", "Convocações e confirmações", `<button class="btn sm" data-manual="evento">${IC.plus}Novo</button>`) +
      `<div class="stack cards">${evs.map((e) => {
        const [, m, d] = e.data.split("-");
        const mes = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][+m - 1];
        const tot = e.inscritos.length, ok = e.confirmados.length, pct = tot ? Math.round((ok / tot) * 100) : 0;
        const acao = !tot ? "" : e.convocacao === "nao" ? `<button class="btn" data-conv="${e.id}">Avisar pais</button>` : e.convocacao === "aguardando" ? '<span class="tag warn">Aguardando sua aprovação no Início</span>' : '<span class="tag ok">Convocação enviada</span>';
        return `<article class="card ev"><div class="ev-h"><span class="date"><b>${d}</b>${mes}</span><div class="grow"><b>${esc(e.nome)}</b><small>${esc(e.local)}</small></div></div>
          ${e.desc ? `<p class="mini">${esc(e.desc)}</p>` : ""}
          ${tot ? `<div class="prog"><i style="width:${pct}%"></i></div><p class="mini"><b>${ok}</b> de ${tot} confirmaram</p>` : ""}
          <div class="btns">${acao}</div></article>`;
      }).join("")}</div>`;
  }

  // ----- PERFIL (Tio Édson) -----
  function vPerfil() {
    const at = ativos(); const emDia = at.length ? Math.round((at.filter((a) => a.mensalidade === "paga").length / at.length) * 100) : 0;
    const sel = diaSel === null ? hoje() : diaSel;
    const turmasDia = S.turmas.filter((t) => t.dias.includes(DSEM[sel])).sort((a, b) => parseInt(a.hora) - parseInt(b.hora));
    const item = (ic, t, s, href) => `<a class="row set" href="${href}"><span class="ic">${ic}</span><div class="grow"><b>${t}</b><small>${s}</small></div><span class="go">${IC.chev}</span></a>`;
    const s3 = (n, t) => `<div><b>${n}</b><small>${t}</small></div>`;
    return `<header class="hd"><div class="ttl"><h1>Perfil</h1></div></header>
      <div class="cols"><div class="col-main"><section class="prof"><span class="ring big"><img src="img/escudo.png" alt=""></span><h2>Tio Édson</h2><p>Fundador · Escolinha Tio Edson</p><p class="mini">Aracaju/SE desde 2008</p></section>
      <section class="card stats3 plain">${s3(at.length, "alunos ativos")}${s3(emDia + "%", "mensalidades em dia")}${s3(S.unidades.length, "unidades")}</section>
      <section><h2 class="st">Treinos da semana</h2>${faixaSemana((d) => S.turmas.some((t) => t.dias.includes(d.n)), sel, true)}
        <div class="list">${turmasDia.map((t) => `<div class="row"><span class="hora">${esc(t.hora.split("–")[0].trim())}</span><div class="grow"><b>${esc(t.cat)}</b><small>${esc(unNome(t.unidade))} · ${esc(t.prof)}</small></div><span class="mini">${S.alunos.filter((a) => a.turma === t.id && a.status === "ativo").length} alunos</span></div>`).join("") || vazio("Sem treinos " + DSEM_LONGO[sel])}</div></section>
      </div><div class="col-side">
      <section><h2 class="st">Ajustes</h2><div class="list">
        ${item(IC.cash, "Mensalidades", "Quem pagou e quem está em aberto", "#mensalidades")}
        ${item(IC.shield, "Regras do sistema", "Quando ele pede a sua aprovação", "#regras")}
        ${item(IC.plug, "Conexões", "WhatsApp, Pix e Instagram", "#conexoes")}
        ${item(IC.list, "Histórico", "Tudo que o sistema já fez", "#historico")}
      </div></section>
      <section class="card"><h2 class="st">Demonstração</h2>
        <label class="fld">Velocidade do sistema<select id="speed"><option value="normal" ${S.velocidade === "normal" ? "selected" : ""}>Normal</option><option value="rapido" ${S.velocidade === "rapido" ? "selected" : ""}>Acelerado (para apresentar)</option><option value="pausado" ${S.velocidade === "pausado" ? "selected" : ""}>Pausado</option></select></label>
        <button class="btn out" data-reset>Restaurar dados da demo</button></section>
      </div></div>`;
  }

  // ----- SUBTELAS -----
  function vMensalidades() {
    const at = ativos(); const c = (m) => at.filter((a) => a.mensalidade === m).length;
    const l = at.filter((a) => a.mensalidade !== "paga").sort((x, y) => (x.mensalidade === "atrasada" ? 0 : 1) - (y.mensalidade === "atrasada" ? 0 : 1));
    const pgM = paginar(l, "mens");
    const s3 = (n, t) => `<div><b>${n}</b><small>${t}</small></div>`;
    return voltar("perfil", "Mensalidades") + `<section class="card stats3 plain">${s3(c("paga"), "em dia")}${s3(c("aberta"), "em aberto")}${s3(c("atrasada"), "atrasadas")}</section>
      <p class="mini">Valor da demo: R$ ${S.regras.mensalidade} por aluno. Pix recebido dá baixa sozinho; aqui fica o plano B.</p>
      <div class="list">${pgM.itens.map((a) => `<div class="row">${avatar(a.nome)}<div class="grow"><b>${esc(a.nome)}</b><small>${esc(a.responsavel)}</small></div>${tagMens(a.mensalidade)}<button class="btn sm" data-manual="pagamento" data-pre="${a.id}">Dar baixa</button></div>`).join("") || vazio("Ninguém em aberto")}</div>${pgM.nav}`;
  }
  function vRegras() {
    const r = S.regras;
    const sw = (id, on) => `<label class="sw"><input type="checkbox" data-regra="${id}" ${on ? "checked" : ""}><i></i></label>`;
    const lin = (t, s, ctl) => `<div class="rule"><div class="grow"><b>${t}</b><small>${s}</small></div>${ctl}</div>`;
    return voltar("perfil", "Regras do sistema") + `<p class="card mini">O sistema faz tudo sozinho. Estas regras dizem quando ele deve parar e perguntar para você.</p>
      <div class="cols"><div class="col-main"><section class="card"><h2 class="st">Pedir minha aprovação quando…</h2>
        ${lin("Matrícula nova", "Ele prepara tudo, você só confirma.", sw("matricula", r.matricula))}
        ${lin("Cobrança de atraso", "Mensagem mais firme, sempre com seu ok.", sw("atraso", r.atraso))}
        ${lin("Comprovante sem Pix no banco", "Evita dar baixa em pagamento que não caiu.", sw("comprovante", r.comprovante))}
        ${lin("Envio para muita gente", `Acima de ${r.massa} contatos espera você.`, `<input type="number" min="1" value="${r.massa}" data-num="massa" class="num" aria-label="Número de contatos">`)}
        ${lin("Ele estiver em dúvida", `Confiança abaixo de <span id="limiarV">${r.limiar}%</span>.`, `<input type="range" min="50" max="99" value="${r.limiar}" data-num="limiar" aria-label="Confiança mínima">`)}</section>
      <section class="card"><h2 class="st">Outros avisos</h2>
        ${lin("Lembretes automáticos", "Treino do dia e vencimento saem sozinhos.", sw("recorrentes", r.recorrentes))}
        ${lin("Avisar no meu WhatsApp", "Aprovo respondendo 1, 2 ou 3.", sw("aprovWpp", r.aprovWpp))}
        ${lin("Mensalidade (valor da demo)", "Usado nas respostas e recibos.", `<input type="number" value="${r.mensalidade}" data-num="mensalidade" class="num" aria-label="Valor">`)}</section>
      </div><div class="col-side">
      <section class="card"><h2 class="st">Ajudantes do sistema</h2>
        ${Object.entries(AGENTES).map(([k, a]) => `<div class="rule ${r.agentes[k] ? "" : "off"}"><span class="ic">${a.ico}</span><div class="grow"><b>${a.nome}</b><small>${a.faz}</small></div><label class="sw"><input type="checkbox" data-agente="${k}" ${r.agentes[k] ? "checked" : ""}><i></i></label></div>`).join("")}</section>
      </div></div>`;
  }
  function vConexoes() {
    return voltar("perfil", "Conexões") + `<p class="card mini">Por onde o trabalho chega ao sistema. Na demo tudo é simulado e nenhuma mensagem sai do navegador.</p>
      <div class="list">${Object.entries(ORIGENS).map(([k, o]) => `<div class="row"><span class="ic">${o.ico}</span><div class="grow"><b>${o.nome}</b><small>${o.via}</small></div><div class="end"><span class="tag ${k === "manual" ? "" : "ok"}">${k === "manual" ? "Plano B" : "Conectado"}</span><small>${S.conn[k] || 0} hoje</small></div>${k !== "manual" ? `<button class="btn sm out" data-sim="${k}">Testar</button>` : ""}</div>`).join("")}</div>
      <details class="card"><summary>Ver eventos técnicos (webhooks)</summary><div class="log">${S.webhooks.map((w) => `<span class="k">${w.hora} ${w.origem}</span> ${esc(w.corpo)}`).join("\n") || "Aguardando o primeiro evento…"}</div></details>`;
  }
  function vHistorico() {
    const l = S.jobs.filter((j) => j.status !== "rodando" && j.status !== "enviando" && !j.oculto).sort((x, y) => y.t - x.t);
    const pgH = paginar(l, "historico");
    return voltar("perfil", "Histórico") + `<div class="list">${pgH.itens.map((j) => { const q = j.status === "aguardando" ? ["Aguardando você", "warn"] : QUEM[j.quem] || QUEM.auto; const ag = AGENTES[j.agente];
      return `<div class="row"><span class="ic">${ag.ico}</span><div class="grow"><b>${esc(j.titulo)}</b><small>${esc(j.resultado || j.resumo || "")}${j.motivoRej ? " · motivo: " + esc(j.motivoRej) : ""}</small></div><div class="end"><time>${j.fim || j.hora}</time><span class="tag ${q[1]}">${q[0]}</span></div></div>`; }).join("") || vazio("Ainda nada")}</div>${pgH.nav}`;
  }

  // ---------- RENDER / ROTAS ----------
  const VIEWS = { inicio: vInicio, alunos: vAlunos, aluno: vAluno, campeonatos: vCampeonatos, perfil: vPerfil, mensalidades: vMensalidades, regras: vRegras, conexoes: vConexoes, historico: vHistorico };
  const TAB_DE = { inicio: "inicio", alunos: "alunos", aluno: "alunos", campeonatos: "campeonatos", perfil: "perfil", mensalidades: "perfil", regras: "perfil", conexoes: "perfil", historico: "perfil" };
  function montarNav() {
    const n = (k, ic, t) => `<a href="#${k}" data-tab="${k}">${ic}<span>${t}</span>${k === "inicio" ? '<em class="badge hidden">0</em>' : ""}</a>`;
    $("#nav").innerHTML = `<div class="nav-brand"><img src="img/escudo.png" alt=""><div><b>Tio Edson</b><small>Automático · demo</small></div></div>` + n("inicio", IC.home, "Início") + n("alunos", IC.users, "Alunos") + n("campeonatos", IC.trophy, "Campeonatos") + n("perfil", IC.person, "Perfil");
  }
  function render() {
    $("#view").innerHTML = VIEWS[view](param);
    document.querySelectorAll("[data-tab]").forEach((a) => a.classList.toggle("on", a.dataset.tab === TAB_DE[view]));
    if (view === "inicio") pintarInicio();
    contarBadge();
  }
  function contarBadge() {
    const n = S.jobs.filter((j) => j.status === "aguardando").length;
    document.querySelectorAll(".badge").forEach((bd) => { bd.textContent = n; bd.classList.toggle("hidden", !n); });
  }
  function atualizar() {
    salvar(); contarBadge();
    if (view === "inicio") pintarInicio();
    else if (view === "alunos") pintarAlunos();
    else if (view !== "regras") render();
    pintarPhone();
  }
  function rota() {
    const [v, p] = location.hash.slice(1).split("/");
    view = VIEWS[v] ? v : "inicio"; param = p || null;
    render(); window.scrollTo(0, 0);
  }

  // ---------- TELEFONE ----------
  function contatos() {
    const ps = pais().slice(0, 40);
    const escolhidos = [ps[0], ps[9], ps[18], ps[27], ps[36]].filter(Boolean);
    return [{ fone: NOVO.fone, nome: "Contato novo (quer matricular)" }, ...escolhidos.map((a) => ({ fone: a.whatsapp, nome: `${a.responsavel} (resp. de ${primeiro(a.nome)})` })), { fone: PROF.fone, nome: `${PROF.nome} (professor)` }];
  }
  function abrirPhone(fone) {
    const cs = contatos();
    if (fone && !cs.some((c) => c.fone === fone)) { const a = alunoPorFone(fone); cs.splice(1, 0, { fone, nome: a ? `${a.responsavel} (resp. de ${primeiro(a.nome)})` : (S.convs[fone] || {}).nome || fone }); }
    $("#waQuem").innerHTML = cs.map((c) => `<option value="${esc(c.fone)}">${esc(c.nome)}</option>`).join("");
    S.phoneQuem = fone || (cs.some((c) => c.fone === S.phoneQuem) ? S.phoneQuem : NOVO.fone);
    $("#waQuem").value = S.phoneQuem;
    $("#phone").classList.remove("hidden");
    pintarPhone(true);
  }
  function sugestoes() {
    if (S.phoneQuem === NOVO.fone) return ["Quero matricular meu filho Pedro, 8 anos, no Golaço", "Tem aula experimental pra 5 anos no Iate?", "Quero matricular minha filha", "Quanto é a mensalidade?", "Vocês têm turma só de meninas?"];
    if (S.phoneQuem === PROF.fone) { const c = chamadaProfessor(); return [c.texto]; }
    const a = alunoPorFone(S.phoneQuem);
    return [`${a ? primeiro(a.nome) : "Ele"} não vai hoje, está com febre`, "SIM", "Que horas é o treino do sub 8 no Iate?", "Fiz o pix, segue comprovante", "Onde fica a Arena Golaço?", "SAIR"];
  }
  let phoneH = "";
  function pintarPhone(forcar) {
    if ($("#phone").classList.contains("hidden")) return;
    const c = S.convs[S.phoneQuem];
    const h = (c ? c.msgs : []).map((m) => m.de === "sys" ? `<div class="typing">${esc(m.texto)}</div>` : `<div class="bubble ${m.de === "pai" ? "me" : "esc"}">${esc(m.texto)}<time>${m.hora}</time></div>`).join("") || `<div class="typing">Escreva como o responsável escreveria. O motor responde sozinho ou manda para aprovação.</div>`;
    if (h !== phoneH || forcar) { phoneH = h; const b = $("#waBody"); b.innerHTML = h; b.scrollTop = b.scrollHeight; }
    if (forcar) $("#waSug").innerHTML = sugestoes().map((s) => `<button>${esc(s)}</button>`).join("");
  }
  function enviarPhone(txt) {
    txt = (txt || "").trim(); if (!txt) return;
    const f = S.phoneQuem; const a = alunoPorFone(f);
    const origem = f === PROF.fone ? "professor" : "whatsapp";
    const nome = f === PROF.fone ? PROF.nome : a ? a.responsavel : "Contato novo";
    $("#waReply").value = "";
    receber({ origem, de: f, nome, texto: txt });
  }

  // ---------- MODAL / TOAST ----------
  function modal(h) { $("#modalCard").innerHTML = h; $("#modal").classList.remove("hidden"); }
  function fechar() { $("#modal").classList.add("hidden"); }
  let tt;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }

  function editarAluno(id) {
    const a = aluno(id);
    modal(`<h3>Editar aluno</h3><p class="sub">Ajuste manual. O motor passa a usar os dados novos na hora.</p>
      <div class="row2"><label>Nome<input id="eNome" value="${esc(a.nome)}"></label><label>Idade<input id="eIdade" type="number" value="${a.idade}"></label></div>
      <label>Turma<select id="eTurma">${S.turmas.map((t) => `<option value="${t.id}" ${t.id === a.turma ? "selected" : ""}>${esc(turmaNome(t.id))}</option>`).join("")}</select></label>
      <div class="row2"><label>Responsável<input id="eResp" value="${esc(a.responsavel)}"></label><label>WhatsApp<input id="eZap" value="${esc(a.whatsapp)}"></label></div>
      <div class="row2"><label>Mensalidade<select id="eMens">${["paga", "aberta", "atrasada", "cancelada"].map((m) => `<option ${m === a.mensalidade ? "selected" : ""}>${m}</option>`).join("")}</select></label><label>Status<select id="eSt">${["ativo", "inativo"].map((m) => `<option ${m === a.status ? "selected" : ""}>${m}</option>`).join("")}</select></label></div>
      <label class="chk"><input type="checkbox" id="eOpt" ${a.optout ? "checked" : ""}> Pediu SAIR (não recebe avisos automáticos)</label>
      <div class="actions"><button class="btn out" data-fechar>Cancelar</button><button class="btn" id="okEd">Salvar</button></div>`);
    $("#okEd").onclick = () => {
      Object.assign(a, { nome: $("#eNome").value, idade: +$("#eIdade").value, turma: $("#eTurma").value, responsavel: $("#eResp").value, whatsapp: $("#eZap").value, mensalidade: $("#eMens").value, status: $("#eSt").value, optout: $("#eOpt").checked });
      a.unidade = S.turmas.find((t) => t.id === a.turma).unidade;
      fechar(); salvar(); render(); toast("Aluno atualizado.");
    };
  }

  // ---------- EVENTOS DE TELA ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a, .row");
    if (!t) { if (e.target === $("#modal")) fechar(); return; }
    const d = t.dataset;
    if (d.ap) return aprovar(d.ap);
    if (d.aj) return ajustar(d.aj);
    if (d.rj) return rejeitar(d.rj);
    if (d.fechar !== undefined) return fechar();
    if (d.reset !== undefined) return window.tioReset();
    if (d.fone) return abrirPhone(d.fone);
    if (d.testwa !== undefined) return abrirPhone();
    if (d.pag) { PAG[d.pag] = Math.max(0, PAG[d.pag] + (+d.d)); if (d.pag === "alunos") pintarAlunos(); else render(); const alvo = { fila: "#pFila", alunos: "#alLista", historico: "#view", mens: "#view" }[d.pag]; const el = $(alvo); if (el) el.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    if (d.filtro) { alFiltro = d.filtro; PAG.alunos = 0; return render(); }
    if (d.dia !== undefined) { diaSel = +d.dia; return render(); }
    if (d.edit) return editarAluno(d.edit);
    if (d.conv) { receber({ origem: "agenda", tipo: "convocacao", evento: d.conv }); toast("Convocação preparada. Veja em Início."); return render(); }
    if (d.manual) { abrirManual(d.manual); if (d.pre && $("#mAl")) $("#mAl").value = d.pre; return; }
    if (d.sim) {
      const ger = { whatsapp: () => pick(ALEATORIOS.slice(1, 3))(), pix: ALEATORIOS[0], instagram: ALEATORIOS[3], professor: chamadaProfessor, agenda: () => ({ origem: "agenda", tipo: pick(["vencimento", "atraso"]) }) }[d.sim];
      const ev = ger(); if (ev) receber(ev); toast("Evento de teste enviado. Veja em Início.");
      return;
    }
    if (t.parentElement && t.parentElement.id === "waSug") return enviarPhone(t.textContent);
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "busca") { alBusca = t.value; PAG.alunos = 0; pintarAlunos(); }
    if (t.dataset.num) { S.regras[t.dataset.num] = +t.value; if (t.dataset.num === "limiar") $("#limiarV").textContent = t.value + "%"; salvar(); }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.regra) { S.regras[t.dataset.regra] = t.checked; salvar(); toast("Regra atualizada."); }
    if (t.dataset.agente) { S.regras.agentes[t.dataset.agente] = t.checked; salvar(); render(); toast(t.checked ? "Ajudante ligado." : "Ajudante desligado: o que ele faria passa a pedir sua aprovação."); }
    if (t.id === "speed") { S.velocidade = t.value; salvar(); ligarMotor(); toast({ normal: "Sistema em velocidade normal.", rapido: "Sistema acelerado para apresentar.", pausado: "Sistema pausado." }[S.velocidade]); }
  });

  $("#btnLogin").onclick = () => { localStorage.setItem(KEY + "-login", "1"); iniciar(); };
  $("#phoneClose").onclick = () => { $("#phone").classList.add("hidden"); };
  $("#waQuem").onchange = (e) => { S.phoneQuem = e.target.value; salvar(); pintarPhone(true); };
  $("#waSend").onclick = () => enviarPhone($("#waReply").value);
  $("#waReply").onkeydown = (e) => { if (e.key === "Enter") enviarPhone(e.target.value); };
  window.addEventListener("hashchange", rota);
  window.tioReset = () => { localStorage.removeItem(KEY); location.reload(); };

  function iniciar() {
    $("#login").classList.add("hidden"); $("#app").classList.remove("hidden");
    // Tarefas interrompidas por recarregar a página são concluídas na volta
    S.jobs.filter((j) => j.status === "rodando").forEach((j) => { j.passo = 3; decidir(j); });
    S.jobs.filter((j) => j.status === "enviando").forEach((j) => { j.status = "entregue"; j.resultado = "Envio retomado e concluído"; });
    montarNav(); rota(); atualizar(); ligarMotor();
    if (!S.jobs.some((j) => j.status !== "entregue")) setTimeout(tick, 1500);
  }
  if (localStorage.getItem(KEY + "-login")) iniciar();
})();
