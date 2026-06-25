# PRD — ExplicaCode

## 1. Resumo Executivo

O **ExplicaCode** é uma aplicação web de página única que permite ao usuário colar um trecho de código e receber, em segundos, uma explicação clara e didática em **português** gerada por inteligência artificial. O objetivo é **ensinar** — não apenas descrever a sintaxe, mas decompor a lógica, o propósito de cada parte e o raciocínio por trás do código.

---

## 2. Público-Alvo

| Perfil | Cenário de uso |
|--------|----------------|
| **Estudante de programação** (bootcamp, faculdade, autodidata) | Cola um exercício que não entendeu ou um trecho de tutorial para ter uma segunda explicação |
| **Desenvolvedor iniciante** (0–2 anos de experiência) | Explora código aberto, bibliotecas desconhecidas ou código legado no trabalho |
| **Professor / mentor** (uso eventual) | Prepara material didático rápido ou explica um conceito para a turma |

---

## 3. Stack Tecnológica

- **Frontend**: Next.js (React + TypeScript) — SSR leve, deploy simplificado
- **Estilo**: Tailwind CSS + componente de texto monospace estilizado
- **Backend**: API Route do Next.js (serverless) — a chave da IA **nunca** chega ao cliente
- **IA**: OpenRouter, modelo `deepseek/deepseek-v4-flash`
- **Infra**: Vercel ou similar (sem banco de dados, sem estado persistente)

---

## 4. Arquitetura e Segurança

```
┌──────────┐     cola o código      ┌──────────────┐     POST /api/explain     ┌────────────┐
│ Navegador │  ──────────────────►   │ Next.js App  │  ──────────────────────►  │ OpenRouter  │
│ (usuário) │  ◄──────────────────  │ (serverless) │  ◄──────────────────────  │ DeepSeek V4 │
└──────────┘    explicação + markdown   └──────────────┘    stream/token        └────────────┘
```

- **A chave de API (`OPENROUTER_API_KEY`)** é definida como variável de ambiente no servidor.
- O frontend faz uma única requisição `POST /api/explain` com o código e a linguagem opcional.
- O backend monta o prompt, chama o OpenRouter com streaming (SSE) e devolve a resposta.
- Nenhum dado é logado ou persistido.

---

## 5. Funcionalidades — v1

### 5.1 Colar código

- `textarea` ou `<pre contenteditable>` monospace com syntax highlight básico.
- Placeholder sugestivo: *"Cole aqui o trecho de código que você quer entender..."*
- Suporte a qualquer linguagem; o usuário informa a linguagem (opcional) para o prompt da IA.

### 5.2 Seletor de linguagem (opcional)

- `input` ou `select` leve com as linguagens mais comuns (JavaScript, Python, Java, C#, PHP, SQL, HTML, CSS, TypeScript, Go, Ruby, Rust, C/C++, etc.).
- Campo não obrigatório — se vazio, a IA infere a linguagem pelo código.
- Ajuda a IA a dar uma explicação mais precisa e contextualizada.

### 5.3 Botão "Explicar"

- Envia o código + linguagem para o backend.
- Desabilitado enquanto a requisição está em andamento.
- Mostra indicador de carregamento (spinner ou skeleton).

### 5.4 Mostrar explicação (streaming)

- A resposta chega em **streaming (SSE)** — o usuário vê o texto aparecer palavra por palavra.
- Renderizada com Markdown leve (negrito, listas, blocos de código inline).
- A explicação deve:
  - Começar com um resumo do que o código faz (§1).
  - Decompor trecho por trecho, explicando o "o quê" e o "porquê".
  - Usar analogias do dia a dia quando possível.
  - Terminar com observações de boas práticas ou pegadinhas comuns.

### 5.5 Copiar explicação

- Botão "Copiar" ao lado/nas imediações do resultado.
- Copia o markdown puro para a área de transferência.
- Feedback visual rápido (*"Copiado!"* por 2 segundos).

### 5.6 Nova consulta

- Botão "Nova consulta" ou "Limpar" que reseta o formulário e o resultado.

---

## 6. Experiência do Usuário — Fluxo

1. Usuário acessa `explicacode.app`
2. Tela limpa: textarea vazio, seletor de linguagem vazio (opcional)
3. Usuário cola o código, seleciona a linguagem (ou não) e clica **Explicar**
4. Aparece um spinner no botão e um "digitando..." na área de resultado
5. A explicação começa a aparecer linha por linha (streaming)
6. Ao terminar, o botão "Copiar" fica disponível
7. Usuário copia ou clica "Nova consulta" para recomeçar

---

## 7. O Que NÃO Está na v1

| Item | Motivo |
|------|--------|
| **Login / cadastro** | A v1 é anônima e pública; sem barreira de entrada |
| **Banco de dados** | Nada é armazenado; sem custo operacional, sem LGPD |
| **Pagamento / planos** | Gratuito; o custo da API é bancado pelo dev |
| **Histórico de consultas** | Exigiria banco + autenticação |
| **Highlight de sintaxe no código de entrada** | Complexidade extra; placeholder monospace já é suficiente |
| **Upload de arquivo** | Escopo maior; a v1 foca só em colar trecho |
| **Modo escuro** | Seria trivial mas não essencial para o MVP |
| **i18n / outros idiomas** | A explicação é em português; banner fixo e texto fixo também |

---

## 8. Prompt da IA (template de sistema)

```
Você é um professor de programação paciente e didático.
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
Formate a resposta em Markdown simples (negrito, listas, código inline).
```

---

## 9. Métricas de Sucesso (v1)

- **Tempo médio da primeira explicação:** < 3 segundos (até o primeiro token)
- **Taxa de rejeição:** botão "Explicar" clicado sem código → 0% (validação no front)
- **Feedback qualitativo:** botão "Útil / Não útil" ao final de cada explicação (v1 opcional, pode ficar para v1.1)

---

## 10. Possíveis Evoluções (pós-v1)

- Histórico local (localStorage) sem login
- Modo escuro
- Upload de arquivo (`.py`, `.js`, etc.)
- Compartilhar explicação por link
- API pública (rate-limited)
- Plug-in VS Code
- Suporte a imagem de código (OCR + IA)
