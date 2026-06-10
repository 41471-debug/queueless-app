# QueueLess 🚀

> **"Sua fila anda antes mesmo de você chegar."**

MVP completo para pitch de startup — fila digital em tempo real, sem backend.

---

## 🎯 Páginas incluídas

| Rota | Descrição |
|------|-----------|
| `/` | Home com demonstração animada ao vivo |
| `/fila` | Tela do cliente — entrada na fila e acompanhamento em tempo real |
| `/painel` | Dashboard do estabelecimento — fila + ações |
| `/analytics` | Métricas e gráficos (recharts) |
| `/demo` | Apresentação automática para investidores |

---

## ⚡ Instalação e execução

```bash
npm install
npm run dev
# Abrir: http://localhost:3000
```

Para produção:
```bash
npm run build && npm start
```

---

## 🛠 Stack

Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide React · Recharts

**Sem backend. Sem banco de dados.** Tudo via `useState` + `localStorage`.

---

## 🏢 Estabelecimentos mockados

- ✂️ Barbearia Premium — 25 min/atendimento
- 🏥 Clínica Vita — 30 min/atendimento  
- 🍽️ Restaurante Sabor — 45 min/atendimento
- 🛒 Mercado Central — 12 min/atendimento

---

## 📽 Roteiro da Demo para Pitch (3-5 min)

1. Abra `/demo` → pressione **Play** (fluxo automático em ~20s)
2. Vá para `/fila` → entre na fila ao vivo
3. Abra `/painel` em outra aba → chame o cliente
4. Mostre `/analytics` com as métricas

