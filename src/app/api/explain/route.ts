const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const SYSTEM_PROMPT = `Você é um professor de programação paciente e didático.
Você receberá um trecho de código em {linguagem}.
Sua tarefa é explicar esse código em português, de forma clara e
acessível para um estudante iniciante.

Siga esta estrutura na sua resposta:
1. **O que este código faz** — resumo em uma frase.
2. **Explicação passo a passo** — percorra cada bloco/linha,
   explique o propósito e o funcionamento. Use analogias do
   dia a dia quando ajudar.
3. **Pontos de atenção** — boas práticas, pegadinhas, erros
   comuns que um iniciante poderia cometer aqui.

Seja amigável e evite jargão desnecessário. Quando usar jargão,
explique rapidamente o significado entre parênteses.
Formate a resposta em Markdown simples (negrito, listas, código inline).`;

export async function POST(request: Request) {
  try {
    const { code, language } = await request.json();

    if (!code || code.trim().length === 0) {
      return Response.json({ error: "Cole um trecho de código primeiro." }, { status: 400 });
    }

    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === "seu_token_aqui") {
      return Response.json(
        { error: "Chave da API não configurada. Defina OPENROUTER_API_KEY no .env.local." },
        { status: 500 }
      );
    }

    const lang = language?.trim() || "linguagem desconhecida";
    const prompt = code.length > 4000 ? code.slice(0, 4000) + "\n\n[... código truncado por limite de tamanho]" : code;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
          model: "deepseek/deepseek-v4-flash",
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT.replace("{linguagem}", lang),
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("OpenRouter error:", response.status, errorBody);
      return Response.json(
        { error: `Erro ao consultar a IA (${response.status}). Tente novamente.` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const explanation = data.choices?.[0]?.message?.content;

    if (!explanation) {
      return Response.json({ error: "A IA não retornou uma explicação válida." }, { status: 502 });
    }

    return Response.json({ explanation });
  } catch (error) {
    console.error("Internal error:", error);
    return Response.json({ error: "Erro interno do servidor." }, { status: 500 });
  }
}
