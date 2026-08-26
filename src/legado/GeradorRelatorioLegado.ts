// =================================================================
// CÓDIGO LEGADO - NAO REFATORADO
// Mantido neste arquivo apenas para fins de comparação e referência
// histórica na documentação (README.md). NÃO é usado pelo index.ts.
// =================================================================
class MySQLConnection {
  public buscarDadosFinanceiros(): string[] {
    console.log("[INFRA] Conectando ao MySQL e buscando lançamentos...");
    return ["Receita: R$ 15.000,00", "Despesa: R$ 8.200,00", "Lucro: R$ 6.800,00"];
  }
}

class SmtpEmailSender {
  public enviarEmail(destino: string, mensagem: string): void {
    console.log(`[INFRA] Enviando e-mail via SMTP para ${destino}: ${mensagem}`);
  }
}

export class GeradorRelatorioLegado {
  public processarEMandar(destino: string): void {
    // VIOLACAO: Acoplamento rígido via operador 'new'
    const banco = new MySQLConnection();
    const emailSender = new SmtpEmailSender();

    // VIOLACAO: Baixa coesão (orquestra regra de negócio e infraestrutura)
    const dados = banco.buscarDadosFinanceiros();
    const relatorioFormatado = `--- RELATÓRIO FINANCEIRO ---\n${dados.join("\n")}`;
    emailSender.enviarEmail(destino, relatorioFormatado);
  }
}
