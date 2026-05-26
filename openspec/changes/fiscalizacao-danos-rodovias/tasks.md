## 1. Configuração do Ambiente e Dependências

- [x] 1.1 Instalar e configurar as dependências principais no Expo (expo-camera, expo-location, expo-sqlite, drizzle-orm).
- [x] 1.2 Configurar o Jest e o React Native Testing Library no projeto.

## 2. Definição dos Mocks e Setup de Testes (TDD)

- [x] 2.1 Criar arquivos de mock para as permissões e funções nativas do `expo-camera`.
- [x] 2.2 Criar arquivos de mock para as respostas de coordenadas e precisão do `expo-location`.
- [x] 2.3 Configurar o mock do banco de dados SQLite local em memória para ambiente de testes Jest.

## 3. Modelagem Relacional do Banco Local com Drizzle ORM

- [x] 3.1 Escrever teste unitário para validar a integridade relacional, chaves estrangeiras e salvamento instantâneo nas tabelas locais (DanoRodovia, EvidenciaDano e CoordenadaBuraco).
- [x] 3.2 Implementar os esquemas (schemas) do Drizzle ORM com IDs UUID soberanos gerados no cliente e habilitar a conexão SQLite com modo WAL ativo.
- [x] 3.3 Executar o teste unitário de banco de dados e garantir que a inserção passe com sucesso.

## 4. Fluxo de Captura Visual Offline (Camera)

- [x] 4.1 Escrever testes de comportamento para a tela de câmera, verificando as reações de sucesso (permissão aceita e URI local gerada) e erro (permissão recusada e tratamento visual).
- [x] 4.2 Desenvolver a tela e lógica de câmera usando `expo-camera`, lidando com a extração da URI temporária da foto e o salvamento em diretório local seguro de forma assíncrona.
- [x] 4.3 Executar os testes de câmera e assegurar que as asserções de captura e recusa de permissão passem.

## 5. Geolocalização Assíncrona em Segundo Plano (GPS)

- [x] 5.1 Escrever testes unitários para o hook ou serviço de geolocalização que simulam a coleta em segundo plano de coordenadas (latitude, longitude, precisão) sem bloquear ou congelar outras ações na tela.
- [x] 5.2 Desenvolver o serviço de localização usando `expo-location` em segundo plano para preenchimento automático das coordenadas com tratamento robusto para o caso do GPS estar desligado ou indisponível.
- [x] 5.3 Executar os testes de localização e validar o fluxo sem travamento na interface.

## 6. Interface de Usuário (UI/UX) e Fluxo de Gravação Instantânea (0ms)

- [x] 6.1 Escrever teste de interface garantindo que, ao confirmar o formulário do dano, os dados são gravados localmente sem exibir spinners ou diálogos de carregamento que aguardam a internet.
- [x] 6.2 Desenvolver as telas de `Home` (listagem local) e `FormularioDano` (comportamento de salvamento imediato e visualização do status).
- [x] 6.3 Validar que o botão de salvamento realiza a transação local instantaneamente (0ms) atualizando a lista na Home.

## 7. Validação e Homologação (Modo Avião)

- [x] 7.1 Colocar o aplicativo em Modo Avião (desconectado).
- [x] 7.2 Registrar manualmente 3 danos fictícios com fotos e descrições no aplicativo.
- [x] 7.3 Apresentar no terminal/console do banco local os 3 registros devidamente armazenados com IDs, caminhos absolutos e coordenadas geográficas, comprovando o sucesso offline.

