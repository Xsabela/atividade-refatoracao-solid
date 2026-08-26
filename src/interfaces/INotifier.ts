/**
 * Contrato (abstração) para qualquer canal de notificação/envio.
 *
 * Qualquer novo canal (SMTP, Slack, WhatsApp, SMS, etc.) só precisa
 * implementar este contrato. Isso é o que permite ao sistema ser
 * ABERTO PARA EXTENSÃO (novos canais) e FECHADO PARA MODIFICAÇÃO
 * (a classe GeradorRelatorio nunca muda), atendendo ao OCP.
 */
export interface INotifier {
  enviar(destino: string, mensagem: string): void;
}
