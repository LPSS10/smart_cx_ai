import os
import json
import requests
from flask import Flask, request, jsonify
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
PORT = int(os.getenv("PORT", 5000))
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key={GEMINI_API_KEY}"

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "ai-service-python"})


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json() or {}
    mensagem = data.get("mensagem", "").strip()

    if not mensagem:
        return jsonify({"error": "O campo 'mensagem' é obrigatório."}), 400

    if not GEMINI_API_KEY:
        return jsonify({"error": "GEMINI_API_KEY não configurada no .env."}), 500

    prompt = f"""
Você é um assistente de atendimento ao cliente (CX).
Analise a mensagem abaixo e responda SOMENTE em JSON válido, sem markdown, com exatamente estas duas chaves:
- "sentimento": deve ser "Positivo", "Neutro" ou "Negativo"
- "respostaSugerida": uma resposta educada, empática e objetiva em português (máximo 2 frases)

Mensagem do cliente: "{mensagem}"
""".strip()

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }

    try:
        resp = requests.post(GEMINI_URL, json=payload, timeout=20)
        resp.raise_for_status()
        body = resp.json()

        raw_text = body["candidates"][0]["content"]["parts"][0]["text"]
        result = json.loads(raw_text)

        return jsonify({
            "sentimento": result.get("sentimento", "Neutro"),
            "respostaSugerida": result.get("respostaSugerida", "Agradecemos seu contato! Em breve um atendente retornará."),
        })
    except Exception as e:
        return jsonify({
            "sentimento": "Indisponível",
            "respostaSugerida": "Não foi possível gerar sugestão automática no momento.",
            "detalhe": str(e),
        }), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=PORT, debug=True)