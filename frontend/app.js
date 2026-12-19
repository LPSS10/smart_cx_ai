const API_URL = 'http://localhost:3000/api';

const form = document.getElementById('ticket-form');
const ticketsList = document.getElementById('tickets-list');
const statusMsg = document.getElementById('status-msg');

async function carregarTickets() {
  try {
    const response = await fetch(`${API_URL}/tickets`);
    const tickets = await response.json();

    if (tickets.length === 0) {
      ticketsList.innerHTML = '<p class="empty">Nenhum ticket registrado ainda.</p>';
      return;
    }

    ticketsList.innerHTML = tickets
      .map(
        (t) => `
        <div class="ticket-item">
          <div class="ticket-meta">#${t.id} • <strong>${t.cliente}</strong> • ${new Date(t.criadoEm).toLocaleString('pt-BR')}</div>
          <p>${t.mensagem}</p>
          <div class="ticket-ai">
            <strong>Sentimento:</strong> ${t.sentimento}<br />
            <strong>Sugestão IA:</strong> ${t.respostaSugerida}
          </div>
        </div>
      `
      )
      .join('');
  } catch (err) {
    ticketsList.innerHTML = '<p class="empty">Erro ao conectar com o backend-node.</p>';
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const cliente = document.getElementById('cliente').value.trim();
  const mensagem = document.getElementById('mensagem').value.trim();

  try {
    const response = await fetch(`${API_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cliente, mensagem })
    });

    if (!response.ok) throw new Error('Erro ao enviar ticket');

    form.reset();
    statusMsg.textContent = 'Ticket enviado com sucesso!';
    setTimeout(() => (statusMsg.textContent = ''), 3000);
    await carregarTickets();
  } catch (err) {
    statusMsg.style.color = '#dc2626';
    statusMsg.textContent = 'Falha ao enviar ticket. Verifique se o backend-node está rodando.';
  }
});

carregarTickets();