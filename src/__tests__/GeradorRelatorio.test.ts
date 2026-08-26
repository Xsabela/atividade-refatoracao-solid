import { GeradorRelatorio } from "../GeradorRelatorio";
import { IDataSource } from "../interfaces/IDataSource";
import { INotifier } from "../interfaces/INotifier";

/**
 * TESTE UNITÁRIO ISOLADO
 *
 * Antes da refatoração, era IMPOSSÍVEL testar GeradorRelatorioLegado
 * sem uma conexão real com MySQL e sem enviar um e-mail real via SMTP,
 * pois as dependências eram criadas internamente com 'new'.
 *
 * Agora, graças à Injeção de Dependência, injetamos DUBLÊS DE TESTE
 * (mocks/stubs) que implementam os mesmos contratos (IDataSource e
 * INotifier), permitindo testar a regra de negócio 100% isolada,
 * sem infraestrutura real — ideal para pipelines de Integração Contínua.
 */

class DataSourceFalso implements IDataSource {
  buscarDadosFinanceiros(): string[] {
    return ["Receita: R$ 100,00", "Despesa: R$ 40,00", "Lucro: R$ 60,00"];
  }
}

class NotifierFalso implements INotifier {
  public destinoRecebido = "";
  public mensagemRecebida = "";

  enviar(destino: string, mensagem: string): void {
    this.destinoRecebido = destino;
    this.mensagemRecebida = mensagem;
  }
}

function testar(nome: string, fn: () => void): void {
  try {
    fn();
    console.log(`✅ PASSOU: ${nome}`);
  } catch (e) {
    console.error(`❌ FALHOU: ${nome}`);
    console.error(e);
    process.exitCode = 1;
  }
}

function assertIguais(atual: unknown, esperado: unknown, msg: string): void {
  if (atual !== esperado) {
    throw new Error(`${msg}\nEsperado: ${esperado}\nRecebido: ${atual}`);
  }
}

function assertContem(texto: string, trecho: string, msg: string): void {
  if (!texto.includes(trecho)) {
    throw new Error(`${msg}\nTexto: ${texto}\nDeveria conter: ${trecho}`);
  }
}

testar("deve montar o relatório com os dados vindos do dataSource injetado", () => {
  const dataSource = new DataSourceFalso();
  const notifier = new NotifierFalso();
  const gerador = new GeradorRelatorio(dataSource, notifier);

  gerador.processarEMandar("teste@empresa.com");

  assertIguais(notifier.destinoRecebido, "teste@empresa.com", "Destino incorreto");
  assertContem(notifier.mensagemRecebida, "RELATÓRIO FINANCEIRO", "Cabeçalho ausente");
  assertContem(notifier.mensagemRecebida, "Lucro: R$ 60,00", "Dado do stub ausente");
});

testar("deve funcionar com qualquer implementação de INotifier (ex: Slack)", () => {
  const dataSource = new DataSourceFalso();
  const notifier = new NotifierFalso();
  const gerador = new GeradorRelatorio(dataSource, notifier);

  gerador.processarEMandar("#canal-slack");

  assertIguais(notifier.destinoRecebido, "#canal-slack", "Destino incorreto para Slack");
});
