import { GeradorRelatorio } from "./GeradorRelatorio";
import { MySQLDataSource } from "./infra/MySQLDataSource";
import { PostgresDataSource } from "./infra/PostgresDataSource";
import { SmtpNotifier } from "./infra/SmtpNotifier";
import { SlackNotifier } from "./infra/SlackNotifier";

/**
 * COMPOSITION ROOT
 *
 * É o único lugar do projeto onde as implementações concretas
 * (MySQLDataSource, SmtpNotifier, etc.) são de fato instanciadas
 * com 'new' e "amarradas" (injetadas) na classe que as consome.
 *
 * Trocar infraestrutura passa a ser uma troca de UMA LINHA aqui,
 * sem tocar em GeradorRelatorio.
 */

console.log("========== CENÁRIO 1: MySQL + E-mail (SMTP) ==========");
const gerador1 = new GeradorRelatorio(
  new MySQLDataSource(),
  new SmtpNotifier()
);
gerador1.processarEMandar("financeiro@empresa.com");

console.log("\n========== CENÁRIO 2: Postgres + Slack (extensão via OCP) ==========");
const gerador2 = new GeradorRelatorio(
  new PostgresDataSource(),
  new SlackNotifier()
);
gerador2.processarEMandar("#financeiro");
