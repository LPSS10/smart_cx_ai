const { createOracleRepo } = require("./oracleRepo");

function createMemoryRepo() {
  const tickets = [];
  let nextId = 1;

  return {
    async createTicket(payload) {
      const ticket = {
        id: nextId++,
        cliente_nome: payload.cliente_nome,
        mensagem: payload.mensagem,
        sentimento: payload.sentimento ?? "Indisponível",
        sugestao_ia: payload.sugestao_ia ?? "",
        criado_em: new Date().toISOString(),
      };
      tickets.unshift(ticket);
      return ticket;
    },
    async listTickets(limit = 50) {
      return tickets.slice(0, Number(limit) || 50);
    },
    async getTicketById(id) {
      return tickets.find((t) => t.id === Number(id)) || null;
    },
  };
}

function getTicketRepo() {
  if ((process.env.DB_PROVIDER || "memory").toLowerCase() === "oracle") {
    return createOracleRepo();
  }
  return createMemoryRepo();
}

module.exports = { getTicketRepo };