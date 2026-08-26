import { IDataSource } from "../interfaces/IDataSource";

/**
 * Implementação concreta de acesso a dados via MySQL.
 * Continua existindo, mas agora é um "detalhe de infraestrutura"
 * substituível, pois implementa o contrato IDataSource.
 */
export class MySQLDataSource implements IDataSource {
  public buscarDadosFinanceiros(): string[] {
    console.log("[INFRA] Conectando ao MySQL e buscando lançamentos...");
    return [
      "Receita: R$ 15.000,00",
      "Despesa: R$ 8.200,00",
      "Lucro: R$ 6.800,00",
    ];
  }
}
