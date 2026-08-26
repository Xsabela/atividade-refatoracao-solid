# Atividade Prática: Refatoração de Arquitetura de Software

**Aluno(a):** [Nome do Aluno]
**Matrícula:** [Número de Matrícula]
**Disciplina:** Arquitetura de Software — Prof.ª Jacqueline Teixeira
**Curso:** Bacharelado em Engenharia de Software — UEPA
**Linguagem:** TypeScript (Node.js)

---

## 1. Análise do Código Legado e Violações Encontradas

No código original fornecido (`GeradorRelatorioLegado`), a classe é responsável por gerar um
relatório financeiro e enviá-lo por e-mail. Apesar de funcionar, sua estrutura interna concentra
responsabilidades e cria dependências rígidas que comprometem a manutenção, a extensão e o
teste do sistema. Os problemas identificados foram:

### Alto Acoplamento Concreto
`GeradorRelatorioLegado` instancia diretamente `new MySQLConnection()` e
`new SmtpEmailSender()` dentro do método `processarEMandar`. A classe de regra de negócio
"conhece" detalhes concretos de infraestrutura (protocolo de banco, protocolo de e-mail), quando
deveria conhecer apenas *o que* precisa ser feito, não *como* é feito.

### Violação do DIP (Dependency Inversion Principle)
O princípio da Inversão de Dependência diz que módulos de alto nível (regras de negócio) não
devem depender de módulos de baixo nível (infraestrutura); ambos devem depender de
abstrações. No código legado ocorre o oposto: `GeradorRelatorioLegado` (alto nível) depende
diretamente das classes concretas `MySQLConnection` e `SmtpEmailSender` (baixo nível). Isso
torna impossível trocar o banco de dados ou o meio de notificação sem alterar o código da
classe principal.

### Violação do OCP (Open/Closed Principle)
Uma classe deve estar aberta para extensão, mas fechada para modificação. No código legado,
para adicionar um novo canal de envio (por exemplo, Slack ou WhatsApp), seria necessário abrir
`GeradorRelatorioLegado` e alterar seu método interno — o que aumenta o risco de regressão em
uma funcionalidade que já estava estável e testada (o envio por e-mail).

### Violação do SRP (Single Responsibility Principle)
A classe acumula responsabilidades de naturezas diferentes: (1) buscar dados no banco,
(2) formatar a regra de negócio do relatório e (3) orquestrar o protocolo de envio de e-mail. Isso
gera baixa coesão — a classe passa a ter mais de um motivo para mudar (uma alteração na regra
de negócio do relatório e uma alteração na infraestrutura de e-mail afetam a mesma classe).

### Impossibilidade de Testes Unitários Isolados
Como `banco` e `emailSender` são criados internamente com `new`, não há como substituí-los por
*mocks* ou *stubs* em um teste. Qualquer teste da classe exigiria uma conexão real com MySQL e
o envio real de um e-mail, o que é inviável em um pipeline de Integração Contínua (CI).

---

## 2. Mudanças Efetuadas e Justificativa Técnica

### 1. Criação de Contratos (Interfaces)

Foram criadas duas abstrações em `src/interfaces/`:

- **`IDataSource`**, com o método `buscarDadosFinanceiros(): string[]`.
- **`INotifier`**, com o método `enviar(destino: string, mensagem: string): void`.

**Justificativa:** essas interfaces representam *o que* o sistema precisa (buscar dados, enviar
mensagem), sem amarrar o código a *como* isso é feito. Elas são o mecanismo que permite à
regra de negócio depender de uma abstração estável, e não de uma implementação concreta e
volátil — resolvendo diretamente a violação do DIP.

### 2. Injeção de Dependência (DI)

A classe `GeradorRelatorio` (antes `GeradorRelatorioLegado`) não usa mais `new` internamente.
Suas dependências (`IDataSource` e `INotifier`) são recebidas via **constructor injection**:

```typescript
constructor(
  private readonly dataSource: IDataSource,
  private readonly notifier: INotifier
) {}
```

As implementações concretas (`MySQLDataSource`, `PostgresDataSource`, `SmtpNotifier`,
`SlackNotifier`) passaram a implementar essas interfaces e ficam isoladas na pasta `src/infra/`.
Quem decide *qual* implementação concreta será usada é o **Composition Root**
(`src/index.ts`), o único ponto do sistema que efetivamente instancia classes concretas com
`new` e as "amarra" na classe consumidora.

**Justificativa:** ao inverter o controle da criação das dependências (de "a classe cria o que
usa" para "a classe recebe o que usa"), a regra de negócio deixa de conhecer detalhes de
infraestrutura. Isso resolve o DIP, restaura o SRP (a classe volta a ter uma única
responsabilidade: orquestrar a regra de negócio do relatório) e viabiliza a testabilidade, pois
em testes é possível injetar implementações falsas (mocks/stubs) das interfaces, como
demonstrado em `src/__tests__/GeradorRelatorio.test.ts`, sem qualquer dependência de
infraestrutura real.

### 3. Extensão via Princípio Aberto/Fechado (OCP)

Foi criada a classe `SlackNotifier`, um novo canal de notificação, implementando o contrato
`INotifier`. Da mesma forma, `PostgresDataSource` foi criada como uma segunda fonte de dados,
implementando `IDataSource`. Nenhuma dessas adições exigiu qualquer alteração em
`GeradorRelatorio`.

**Justificativa:** isso comprova na prática que o sistema está aberto para extensão (novos
canais/fontes podem ser adicionados a qualquer momento) e fechado para modificação (o código
já existente e testado permanece intocado), eliminando o risco de regressão descrito na análise
do código legado. Basta trocar a implementação injetada no Composition Root para alternar o
comportamento do sistema, como demonstrado nos dois cenários executados em `src/index.ts`.

---

## 3. Estrutura do Projeto

```
atividade/
├── src/
│   ├── interfaces/
│   │   ├── IDataSource.ts       # Contrato para fontes de dados
│   │   └── INotifier.ts         # Contrato para canais de notificação
│   ├── infra/
│   │   ├── MySQLDataSource.ts   # Implementação concreta (MySQL)
│   │   ├── PostgresDataSource.ts# Implementação concreta alternativa (Postgres)
│   │   ├── SmtpNotifier.ts      # Implementação concreta (SMTP/e-mail)
│   │   └── SlackNotifier.ts     # Extensão OCP: novo canal (Slack)
│   ├── legado/
│   │   └── GeradorRelatorioLegado.ts  # Código original, mantido só como referência
│   ├── __tests__/
│   │   └── GeradorRelatorio.test.ts   # Teste unitário isolado, com mocks/stubs
│   ├── GeradorRelatorio.ts      # Classe refatorada (SRP + DI)
│   └── index.ts                 # Composition Root
├── package.json
├── tsconfig.json
└── README.md
```

---

## 4. Como Executar o Projeto

```bash
# Instalar dependências
npm install

# Compilar e executar o código refatorado
npx ts-node src/index.ts

# Executar os testes unitários (com mocks/stubs, sem infraestrutura real)
npx ts-node src/__tests__/GeradorRelatorio.test.ts
```

### Saída esperada de `src/index.ts`

O arquivo demonstra dois cenários compostos por combinações diferentes de dependências
injetadas, sem qualquer alteração em `GeradorRelatorio`:

1. **MySQL + E-mail (SMTP)** — equivalente ao comportamento do código legado, agora
   desacoplado.
2. **PostgreSQL + Slack** — combinação nova, obtida apenas trocando as implementações
   injetadas no Composition Root, provando o OCP e o DIP na prática.

---

## 5. Conclusão

A refatoração aplicada não alterou o comportamento observável original do sistema (o relatório
continua sendo gerado e enviado), mas mudou fundamentalmente sua estrutura interna: a regra de
negócio foi isolada da infraestrutura por meio de contratos (interfaces) e Injeção de
Dependência. Como resultado direto, o sistema passou a:

- Respeitar o **DIP**, pois a classe de alto nível depende de abstrações, não de detalhes.
- Respeitar o **OCP**, pois novos bancos e canais podem ser adicionados sem modificar código
  existente.
- Respeitar o **SRP**, pois `GeradorRelatorio` tem agora um único motivo para mudar: alterações
  na regra de negócio de geração de relatórios.
- Ser **testável de forma isolada**, com mocks/stubs substituindo a infraestrutura real,
  viabilizando testes unitários rápidos e confiáveis em ambientes de Integração Contínua.
