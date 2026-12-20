const oracledb = require("oracledb");

let pool = null;

async function getPool() {
  if (pool) return pool;

  pool = await oracledb.createPool({
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECT_STRING, // ex.: localhost:1521/FREEPDB1
    poolMin: 1,
    poolMax: 5,
    poolIncrement: 1,
  });

  return pool;
}

function createOracleRepo() {
  return {
    async createTicket({ cliente_nome, mensagem, sentimento, sugestao_ia }) {
      const p = await getPool();
      const conn = await p.getConnection();

      try {
        const result = await conn.execute(
          `INSERT INTO tickets (cliente_nome, mensagem, sentimento, sugestao_ia)
           VALUES (:cliente_nome, :mensagem, :sentimento, :sugestao_ia)
           RETURNING id, criado_em INTO :id, :criado_em`,
          {
            cliente_nome,
            mensagem,
            sentimento: sentimento ?? "Indisponível",
            sugestao_ia: sugestao_ia ?? "",
            id: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
            criado_em: { type: oracledb.DATE, dir: oracledb.BIND_OUT },
          },
          { autoCommit: true }
        );

        const id = result.outBinds.id[0];
        const criadoEm = result.outBinds.criado_em[0];

        return {
          id,
          cliente_nome,
          mensagem,
          sentimento: sentimento ?? "Indisponível",
          sugestao_ia: sugestao_ia ?? "",
          criado_em: criadoEm instanceof Date ? criadoEm.toISOString() : criadoEm,
        };
      } finally {
        await conn.close();
      }
    },

    async listTickets(limit = 50) {
      const p = await getPool();
      const conn = await p.getConnection();

      try {
        const result = await conn.execute(
          `SELECT id, cliente_nome, mensagem, sentimento, sugestao_ia, criado_em
           FROM tickets
           ORDER BY criado_em DESC, id DESC
           FETCH FIRST :limit ROWS ONLY`,
          { limit: Number(limit) || 50 },
          { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        return (result.rows || []).map((row) => ({
          id: row.ID,
          cliente_nome: row.CLIENTE_NOME,
          mensagem: row.MENSAGEM,
          sentimento: row.SENTIMENTO,
          sugestao_ia: row.SUGESTAO_IA,
          criado_em:
            row.CRIADO_EM instanceof Date ? row.CRIADO_EM.toISOString() : row.CRIADO_EM,
        }));
      } finally {
        await conn.close();
      }
    },

    async getTicketById(id) {
      const p = await getPool();
      const conn = await p.getConnection();

      try {
        const result = await conn.execute(
          `SELECT id, cliente_nome, mensagem, sentimento, sugestao_ia, criado_em
           FROM tickets
           WHERE id = :id`,
          { id: Number(id) },
          { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const row = result.rows?.[0];
        if (!row) return null;

        return {
          id: row.ID,
          cliente_nome: row.CLIENTE_NOME,
          mensagem: row.MENSAGEM,
          sentimento: row.SENTIMENTO,
          sugestao_ia: row.SUGESTAO_IA,
          criado_em:
            row.CRIADO_EM instanceof Date ? row.CRIADO_EM.toISOString() : row.CRIADO_EM,
        };
      } finally {
        await conn.close();
      }
    },
  };
}

module.exports = { createOracleRepo };