import { IDataSource } from "./interfaces/IDataSource";
import { INotifier } from "./interfaces/INotifier";

/**
 * CÓDIGO REFATORADO
 *
 * A classe não conhece mais MySQLConnection nem SmtpEmailSender.
 * Ela depende exclusivamente das abstrações IDataSource e INotifier,
 * recebidas via CONSTRUCTOR INJECTION (Injeção de Dependência).
 *
 * Responsabilidade única (SRP): orquestrar a REGRA DE NEGÓCIO de
 * "montar e enviar um relatório financeiro". Buscar dados e enviar
 * mensagens passaram a ser responsabilidade de outras classes.
 */
export class GeradorRelatorio {
  // As dependências são injetadas via construtor (Dependency Injection),
  // e não mais instanciadas internamente com 'new'.
  constructor(
    private readonly dataSource: IDataSource,
    private readonly notifier: INotifier
  ) {}

  public processarEMandar(destino: string): void {
    const dados = this.dataSource.buscarDadosFinanceiros();
    const relatorioFormatado = this.formatarRelatorio(dados);
    this.notifier.enviar(destino, relatorioFormatado);
  }

  /**
   * Pequeno método privado que isola a regra de FORMATAÇÃO do relatório,
   * mantendo a responsabilidade da classe coesa em torno da regra de
   * negócio de geração/envio de relatórios.
   */
  private formatarRelatorio(dados: string[]): string {
    return `--- RELATÓRIO FINANCEIRO ---\n${dados.join("\n")}`;
  }
}
