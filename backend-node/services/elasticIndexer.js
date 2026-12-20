const ELASTIC_URL = process.env.ELASTIC_URL || "http://localhost:9200";
const ELASTIC_INDEX = process.env.ELASTIC_INDEX || "smartcx-tickets";

async function indexTicket(ticket) {
  if (!process.env.ELASTIC_ENABLED || process.env.ELASTIC_ENABLED === "false") {
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1500);

  try {
    const res = await fetch(`${ELASTIC_URL}/${ELASTIC_INDEX}/_doc/${ticket.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: ticket.id,
        cliente_nome: ticket.cliente_nome,
        mensagem: ticket.mensagem,
        sentimento: ticket.sentimento,
        sugestao_ia: ticket.sugestao_ia,
        criado_em: ticket.criado_em || new Date().toISOString(),
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text();
      console.warn(`[elastic] falha ao indexar ticket ${ticket.id}: ${res.status} ${body}`);
    }
  } catch (err) {
    console.warn(`[elastic] indisponível ao indexar ticket ${ticket.id}: ${err.message}`);
  } finally {
    clearTimeout(timeout);
  }
}

async function searchTickets(query, sentimento) {
  const must = [];
  const filter = [];

  if (query && query.trim()) {
    must.push({
      multi_match: {
        query: query.trim(),
        fields: ["mensagem^2", "sugestao_ia", "cliente_nome"],
        fuzziness: "AUTO",
      },
    });
  }

  if (sentimento && sentimento.trim()) {
    filter.push({ term: { "sentimento.keyword": sentimento.trim() } });
  }

  const body = {
    query: {
      bool: {
        must: must.length ? must : [{ match_all: {} }],
        filter,
      },
    },
    sort: [{ criado_em: { order: "desc" } }],
  };

  const res = await fetch(`${ELASTIC_URL}/${ELASTIC_INDEX}/_search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Elasticsearch search falhou: ${res.status}`);
  }

  const data = await res.json();
  return (data.hits?.hits || []).map((hit) => ({
    score: hit._score,
    ...hit._source,
  }));
}

module.exports = { indexTicket, searchTickets };