## ADDED Requirements

### Requirement: Gravação Instantânea Offline-First
O aplicativo DEVE permitir a gravação de registros de danos de forma instantânea (espera de 0ms para o usuário), persistindo os dados localmente no banco de dados sem depender de rede e sem exibir telas ou spinners de carregamento à espera de resposta da internet.

#### Scenario: Registro de dano em Modo Avião com 0ms de espera
- **DADO** que o dispositivo está totalmente desconectado da rede (Modo Avião ativo)
- **QUANDO** o usuário confirma o registro do dano na rodovia com uma foto e coordenadas capturadas
- **ENTÃO** o aplicativo DEVE persistir imediatamente as informações no banco local, liberar o usuário instantaneamente para registrar a próxima ocorrência sem exibir nenhum spinner de carregamento, e manter o registro armazenado de forma persistente e íntegra

### Requirement: Persistência Relacional com IDs Soberanos via SQLite WAL
O aplicativo DEVE utilizar `expo-sqlite` configurado em modo WAL (Write-Ahead Logging) e Drizzle ORM para persistência dos dados relacionais locais. A geração de chaves primárias (IDs) para a entidade `DanoRodovia` DEVE ocorrer de forma soberana no lado do cliente utilizando UUID (v4 ou v7) gerado no aplicativo.

#### Scenario: Transação de banco com relacionamentos no SQLite WAL
- **DADO** que a foto foi salva localmente e as coordenadas foram obtidas assincronamente com o ID UUID de DanoRodovia pré-gerado pelo aplicativo
- **QUANDO** a transação de persistência local é executada pelo Drizzle ORM no banco SQLite com o modo WAL ativo
- **ENTÃO** o sistema DEVE inserir simultaneamente o registro nas tabelas relacionais `DanoRodovia`, `EvidenciaDano` (contendo o caminho absoluto do arquivo da foto) e `CoordenadaBuraco` (com latitude, longitude e precisão), validando as restrições de chave estrangeira perfeitamente e sem bloqueio de concorrência
