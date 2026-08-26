import { IDataSource } from "../interfaces/IDataSource";

/**
 * Fonte de dados alternativa (PostgreSQL).
 *
 * Esta classe é a PROVA PRÁTICA da resolução do DIP e do OCP:
 * para trocar o banco de dados usado pelo sistema, basta criar esta
 * nova classe implementando IDataSource e injetá-la no lugar de
 * MySQLDataSource — SEM ALTERAR UMA LINHA de GeradorRelatorio.
 */
export class PostgresDataSource implements IDataSource {
  public buscarDadosFinanceiros(): string[] {
    console.log("[INFRA] Conectando ao PostgreSQL e buscando lançamentos...");
    return [
      "Receita: R$ 22.500,00",
      "Despesa: R$ 9.750,00",
      "Lucro: R$ 12.750,00",
    ];
  }
}
