/**
 * Contrato (abstração) para qualquer fonte de dados financeiros.
 *
 * O GeradorRelatorio depende APENAS desta interface, nunca de uma
 * implementação concreta (ex: MySQL, PostgreSQL, API REST, arquivo CSV...).
 * Isso resolve a violação do DIP (Dependency Inversion Principle) do
 * código legado, onde a classe dependia diretamente de MySQLConnection.
 */
export interface IDataSource {
  buscarDadosFinanceiros(): string[];
}
