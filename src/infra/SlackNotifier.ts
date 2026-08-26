import { INotifier } from "../interfaces/INotifier";

/**
 * NOVO CANAL DE NOTIFICAÇÃO — SLACK.
 *
 * Esta classe é a demonstração prática do OCP (Open/Closed Principle):
 * foi criada para estender o comportamento do sistema (um novo meio de
 * envio) sem que fosse necessário abrir e modificar GeradorRelatorio,
 * SmtpNotifier ou qualquer outra classe já existente e testada.
 *
 * O sistema está "aberto para extensão, fechado para modificação".
 */
export class SlackNotifier implements INotifier {
  public enviar(destino: string, mensagem: string): void {
    console.log(`[INFRA] Enviando mensagem via Slack para o canal ${destino}: ${mensagem}`);
  }
}
