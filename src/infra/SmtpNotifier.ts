import { INotifier } from "../interfaces/INotifier";

/**
 * Implementação concreta de envio via protocolo SMTP.
 * Passa a ser apenas mais um "plugin" de notificação,
 * intercambiável através do contrato INotifier.
 */
export class SmtpNotifier implements INotifier {
  public enviar(destino: string, mensagem: string): void {
    console.log(`[INFRA] Enviando e-mail via SMTP para ${destino}: ${mensagem}`);
  }
}
