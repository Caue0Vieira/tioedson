// Dados fictícios da demo. Nomes, telefones e valores são inventados para demonstração.
// A grade de turmas segue o post de horários do Instagram @tioedsonfc (maio/2025).
window.SEED = (function () {
  const unidades = [
    { id: "iate", nome: "Iate Clube", bairro: "13 de Julho", endereco: "Av. Gov. Paulo Barreto de Menezes, 225" },
    { id: "golaco", nome: "Arena Golaço", bairro: "Atalaia", endereco: "R. Jorn. Paulo Costa, 130" },
  ];

  const turmas = [
    { id: "i-sub35", unidade: "iate", cat: "Sub 3 a 5", dias: ["Seg", "Qua"], hora: "16h – 16h50", prof: "Tio Édson" },
    { id: "i-sub67", unidade: "iate", cat: "Sub 6 a 7", dias: ["Ter", "Qui"], hora: "16h – 16h50", prof: "Prof. Lucas" },
    { id: "i-sub810", unidade: "iate", cat: "Sub 8 a 10", dias: ["Seg", "Ter", "Qua", "Qui"], hora: "17h – 17h50", prof: "Prof. Lucas" },
    { id: "i-sub1113", unidade: "iate", cat: "Sub 11 a 13", dias: ["Seg", "Ter", "Qua", "Qui"], hora: "18h – 18h50", prof: "Tio Édson" },
    { id: "i-sub1215", unidade: "iate", cat: "Sub 12 a 15", dias: ["Sex"], hora: "16h – 17h50", prof: "Prof. Rafa" },
    { id: "i-sab", unidade: "iate", cat: "Sub 7 a 10 (sábado)", dias: ["Sáb"], hora: "8h – 9h50", prof: "Prof. Rafa" },
    { id: "g-sub67", unidade: "golaco", cat: "Sub 6 a 7", dias: ["Seg", "Qua"], hora: "16h – 17h50", prof: "Prof. Dudu" },
    { id: "g-sub35", unidade: "golaco", cat: "Sub 3 a 5", dias: ["Ter", "Qui"], hora: "16h – 17h50", prof: "Prof. Dudu" },
    { id: "g-sub810", unidade: "golaco", cat: "Sub 8 a 10", dias: ["Seg", "Ter", "Qua", "Qui"], hora: "17h – 17h50", prof: "Prof. Nael" },
    { id: "g-sub1113", unidade: "golaco", cat: "Sub 11 a 13", dias: ["Seg", "Ter", "Qua", "Qui"], hora: "18h – 18h50", prof: "Prof. Nael" },
    { id: "g-sab1", unidade: "golaco", cat: "Sub 7 a 10 (sábado 8h)", dias: ["Sáb"], hora: "8h – 9h50", prof: "Tio Édson" },
    { id: "g-sab2", unidade: "golaco", cat: "Sub 7 a 10 (sábado 10h)", dias: ["Sáb"], hora: "10h – 11h50", prof: "Tio Édson" },
  ];

  const nomesM = ["Miguel", "Arthur", "Heitor", "Theo", "Davi", "Gael", "Bernardo", "Samuel", "Noah", "Pedro", "Benjamin", "Lorenzo", "Joaquim", "Gabriel", "Rafael", "Enzo", "Nicolas", "Lucca", "Matheus", "Isaac", "Benício", "Anthony", "Murilo", "Henrique", "Caio", "Vicente", "Ravi", "Bryan", "Antônio", "Léo"];
  const nomesF = ["Helena", "Alice", "Laura", "Maria", "Sophia", "Cecília", "Maitê", "Liz", "Júlia", "Isis"];
  const sobrenomes = ["Santos", "Oliveira", "Souza", "Lima", "Carvalho", "Menezes", "Barreto", "Andrade", "Fontes", "Teles", "Rocha", "Vieira", "Nascimento", "Melo", "Góis", "Dantas", "Prado", "Leite"];
  const resp = ["Ana", "Carla", "Juliana", "Patrícia", "Renata", "Fernanda", "Camila", "Bruno", "Marcos", "Rodrigo", "Thiago", "Danilo", "Paula", "Larissa", "Rogério", "Viviane", "Tatiane", "Adriano"];

  function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  const r = rnd(42);
  const pick = (a) => a[Math.floor(r() * a.length)];

  const idadePorCat = { "Sub 3 a 5": [3, 5], "Sub 6 a 7": [6, 7], "Sub 8 a 10": [8, 10], "Sub 11 a 13": [11, 13], "Sub 12 a 15": [12, 15] };
  const alunos = [];
  let n = 1;
  turmas.forEach((t) => {
    const qtd = 4 + Math.floor(r() * 4);
    const faixa = idadePorCat[t.cat.replace(/ \(.*\)/, "")] || [7, 10];
    for (let i = 0; i < qtd; i++) {
      const fem = r() < 0.2;
      const nome = (fem ? pick(nomesF) : pick(nomesM)) + " " + pick(sobrenomes);
      const idade = faixa[0] + Math.floor(r() * (faixa[1] - faixa[0] + 1));
      const status = r() < 0.9 ? "ativo" : "inativo";
      const pag = r();
      alunos.push({
        id: "a" + String(n).padStart(3, "0"),
        nome,
        idade,
        turma: t.id,
        unidade: t.unidade,
        status,
        responsavel: pick(resp) + " " + nome.split(" ")[1],
        whatsapp: "5579 9" + String(8000 + Math.floor(r() * 1999)) + "-" + String(1000 + Math.floor(r() * 8999)),
        optout: r() < 0.05,
        mensalidade: status === "inativo" ? "cancelada" : pag < 0.7 ? "paga" : pag < 0.88 ? "aberta" : "atrasada",
        desde: 2022 + Math.floor(r() * 5),
      });
      n++;
    }
  });

  const eventos = [
    { id: "copa", nome: "Copa do Mundo de Clubes Tio Edson", tipo: "campeonato", data: "2026-12-20", local: "Arena Golaço", desc: "Finais do campeonato interno. Times: Brasil, Argentina, França e Alemanha.", inscritos: alunos.filter((a) => a.status === "ativo" && /Sub (8|11)/.test(turmas.find((t) => t.id === a.turma).cat)).map((a) => a.id) },
    { id: "copinha", nome: "Copinha América 2027", tipo: "campeonato", data: "2027-02-07", local: "Iate Clube", desc: "Torneio de abertura da temporada, categorias Sub 6 a 7 e Sub 8 a 10.", inscritos: alunos.filter((a) => a.status === "ativo" && /Sub (6|8)/.test(turmas.find((t) => t.id === a.turma).cat)).slice(0, 18).map((a) => a.id) },
    { id: "colonia", nome: "Colônia de Férias", tipo: "colonia", data: "2027-01-12", local: "Iate Clube", desc: "Programação de férias, de 12 a 23 de janeiro, das 8h às 12h.", inscritos: alunos.filter((a) => a.status === "ativo").slice(5, 25).map((a) => a.id) },
    { id: "recesso", nome: "Recesso de fim de ano", tipo: "aviso", data: "2026-12-22", local: "Todas as unidades", desc: "Sem treinos de 22/12 a 04/01. Retorno em 05/01.", inscritos: [] },
  ];

  const modelos = [
    { id: "m1", nome: "Convocação para campeonato", texto: "Olá, {responsavel}! ⚽ O {aluno} está convocado para a *{evento}* no dia {data}, no {local}. Chegar 30 min antes, com uniforme completo e garrafa de água. Confirma presença respondendo SIM. 🙌" },
    { id: "m2", nome: "Lembrete de treino", texto: "Oi, {responsavel}! Lembrete: o treino do {aluno} ({turma}) é hoje, às {hora}, na unidade {unidade}. Até lá! ⚽" },
    { id: "m3", nome: "Aviso geral", texto: "Olá, {responsavel}! Aviso da Escolinha Tio Edson: {evento}. {desc} Qualquer dúvida, é só responder aqui." },
    { id: "m4", nome: "Mensalidade em aberto", texto: "Oi, {responsavel}, tudo bem? A mensalidade do {aluno} referente a este mês ainda está em aberto. Pode regularizar por Pix ou falar com a gente por aqui. Obrigado! 🙏" },
    { id: "m5", nome: "Resultado do jogo", texto: "Que jogo! 🏆 O time do {aluno} fez bonito hoje na {evento}. As fotos já estão no nosso Instagram @tioedsonfc. Parabéns, família! 👏" },
  ];

  const campanhas = [
    { id: "c1", nome: "Convocação finais da Copa", modelo: "m1", publico: { tipo: "evento", valor: "copa" }, evento: "copa", criada: "2026-12-10 09:12", status: "concluida", envios: 28, entregues: 27, lidos: 22, respostas: 15, falhas: 1 },
    { id: "c2", nome: "Aviso do recesso", modelo: "m3", publico: { tipo: "todos" }, evento: "recesso", criada: "2026-12-09 18:30", status: "concluida", envios: 61, entregues: 60, lidos: 48, respostas: 4, falhas: 1 },
  ];

  const presencas = {};
  return { unidades, turmas, alunos, eventos, modelos, campanhas, presencas };
})();
