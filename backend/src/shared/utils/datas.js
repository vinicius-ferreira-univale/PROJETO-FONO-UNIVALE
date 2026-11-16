// Datas no horário de Brasília, no formato que o MySQL grava ('AAAA-MM-DD' / 'AAAA-MM-DD HH:MM:SS').
// O servidor pode estar em outro fuso: tudo passa por aqui.

const FUSO = 'America/Sao_Paulo';

function partes(data = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }).formatToParts(data).map(({ type, value }) => [type, value]),
  );
  return p;
}

/** 'AAAA-MM-DD' de hoje (ou da data informada) em Brasília. */
function hoje(data) {
  const p = partes(data);
  return `${p.year}-${p.month}-${p.day}`;
}

/** 'AAAA-MM-DD HH:MM:SS' de agora (ou da data informada) em Brasília. */
function agora(data) {
  const p = partes(data);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

/**
 * Período para filtros de DATETIME: a data final inclui o dia inteiro.
 * periodo('2026-11-01', '2026-11-30') → { inicio: '2026-11-01 00:00:00', fim: '2026-11-30 23:59:59' }
 */
function periodo(dataInicio, dataFim) {
  return {
    inicio: dataInicio ? `${dataInicio} 00:00:00` : null,
    fim: dataFim ? `${dataFim} 23:59:59` : null,
  };
}

module.exports = { FUSO, hoje, agora, periodo };
