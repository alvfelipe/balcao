import type { ReplyInput } from "@/lib/reply";

/**
 * Provedor de demonstração: monta uma resposta previsível a partir de modelos fixos.
 * Serve para rodar o app sem chave de API e sem custo. Não é IA.
 */

const OPENINGS = {
  cordial: "Olá! Obrigado pela mensagem.",
  caloroso: "Oi! Que bom receber sua mensagem.",
  direto: "Olá.",
} as const;

const TOPICS: { match: RegExp; text: string }[] = [
  { match: /entreg|frete|prazo|chega/i, text: "Vou confirmar o prazo de entrega para o seu endereço e te respondo em seguida." },
  { match: /pre[çc]o|valor|quanto|custa/i, text: "Vou conferir o valor atualizado e te passo certinho." },
  { match: /troc|devol|defeito|quebr/i, text: "Sinto pelo problema. Me envia uma foto do produto e o número do pedido para eu resolver a troca." },
  { match: /hor[áa]rio|abert|funciona/i, text: "Vou confirmar o horário de funcionamento e já te aviso." },
  { match: /estoque|tem |dispon/i, text: "Vou verificar a disponibilidade e te retorno." },
];

const CLOSINGS = {
  cordial: "Qualquer dúvida, estou à disposição.",
  caloroso: "Fico no aguardo, viu? Vai ser um prazer te atender.",
  direto: "Aguardo seu retorno.",
} as const;

export function mockReply(input: ReplyInput): string {
  const topic =
    TOPICS.find((t) => t.match.test(input.customerMessage))?.text ??
    "Recebi sua mensagem e vou verificar o que você precisa.";
  return [OPENINGS[input.tone], topic, CLOSINGS[input.tone]].join(" ");
}
