## ADDED Requirements

### Requirement: Solicitação de Permissão de Câmera
O aplicativo DEVE solicitar explicitamente a permissão de acesso à câmera do dispositivo utilizando o `expo-camera`.

#### Scenario: Permissão de câmera concedida com sucesso
- **DADO** que o usuário abre a tela de registro de danos pela primeira vez
- **QUANDO** a solicitação de permissão de câmera é exibida na tela e o usuário seleciona "Permitir"
- **ENTÃO** o aplicativo DEVE inicializar e exibir a tela de preview da câmera

#### Scenario: Recusa de permissão de câmera pelo usuário
- **DADO** que o usuário abre a tela de registro de danos pela primeira vez
- **QUANDO** a solicitação de permissão de câmera é exibida na tela e o usuário seleciona "Recusar"
- **ENTÃO** o aplicativo DEVE bloquear a visualização da câmera e exibir uma mensagem explicativa contendo instruções para habilitar a permissão manualmente nas configurações do celular

### Requirement: Captura Visual Offline de Danos
O aplicativo DEVE permitir ao usuário capturar uma foto do dano na rodovia e extrair a URI da imagem salva temporariamente no sistema de arquivos do aparelho, ignorando qualquer upload de rede ou envio de dados externo imediato.

#### Scenario: Captura de foto com sucesso sem rede
- **DADO** que a tela de preview da câmera está ativa e o dispositivo está sem conexão à internet
- **QUANDO** o usuário clica no botão de captura de foto
- **ENTÃO** o aplicativo DEVE registrar a imagem, extrair a URI local gerada no sistema de arquivos do dispositivo e disponibilizar o caminho absoluto do arquivo para o registro, sem exibir telas de bloqueio (spinners) nem tentar fazer o upload
