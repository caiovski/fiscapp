## Context

Inspetores de trânsito precisam de uma ferramenta eficiente e à prova de falhas para registrar buracos e deslizamentos em áreas sem cobertura de internet. O aplicativo precisa rodar em dispositivos móveis Android e iOS usando Expo e React Native, oferecendo uma experiência de salvamento instantâneo (0ms) e retendo as mídias e geolocalização no armazenamento local de forma robusta e persistente.

## Goals / Non-Goals

**Goals:**
- **Operação Offline Plena**: Registro completo (fotos e localização) sem sinal de rede.
- **Salvar com Tempo de Resposta Zero (0ms)**: Nenhuma tela de carregamento bloqueante para o usuário no momento do clique de salvamento.
- **Modelagem Relacional Rígida**: Modelagem precisa com Drizzle ORM sobre SQLite no modo WAL.
- **IDs Soberanos**: Evitar colisões e permitir inserção assíncrona gerando UUIDs v4/v7 no cliente.
- **Testabilidade**: Garantir cobertura de testes unitários mockando o hardware (câmera e GPS).

**Non-Goals:**
- Implementação de mapas interativos offline complexos.
- Upload ou sincronização com servidores externos em nuvem.

## Decisions

### 1. Configuração e Permissões do Expo
- **Expo Camera (`expo-camera`)**: Solicitar permissão de câmera (`CAMERA`).
- **Expo Location (`expo-location`)**: Solicitar permissões de localização precisa em primeiro plano (`ACCESS_FINE_LOCATION`) e permitir requisição assíncrona sem travar a thread de UI utilizando `Location.getCurrentPositionAsync` ou `Location.getLastKnownPositionAsync`.

### 2. Modelagem Relacional e Persistência Local (Drizzle + SQLite WAL)
Utilizaremos o `expo-sqlite` ativando o modo Write-Ahead Logging (WAL) para habilitar leituras e escritas simultâneas de forma performática. A modelagem local é definida da seguinte forma:

```typescript
// Esquema do Drizzle ORM

import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';

export const danoRodovia = sqliteTable('dano_rodovia', {
  id: text('id').primaryKey(), // UUID v4/v7 gerado no cliente
  descricao: text('descricao').notNull(),
  dataCriacao: text('data_criacao').notNull()
});

export const evidenciaDano = sqliteTable('evidencia_dano', {
  id: text('id').primaryKey(), // UUID v4/v7
  danoId: text('dano_id').references(() => danoRodovia.id, { onDelete: 'cascade' }).notNull(),
  uriFotoLocal: text('uri_foto_local').notNull() // Caminho absoluto no FileSystem do Expo
});

export const coordenadaBuraco = sqliteTable('coordenada_buraco', {
  id: text('id').primaryKey(), // UUID v4/v7
  danoId: text('dano_id').references(() => danoRodovia.id, { onDelete: 'cascade' }).notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  precisao: real('precisao').notNull() // Precisão (accuracy) em metros
});
```

### 3. Gerenciamento e Armazenamento de Mídia Local (FileSystem)
- **Armazenamento de Imagem Local**: As fotos tiradas via `expo-camera` serão gravadas no sistema de arquivos do dispositivo através do `FileSystem.documentDirectory` (diretório persistente de documentos da aplicação).
- **Tratamento de Mídia**: O aplicativo irá extrair o caminho temporário gerado e mover a foto de forma assíncrona para uma pasta permanente (ex: `${FileSystem.documentDirectory}/evidencias/`), garantindo que o arquivo não seja limpo pelo sistema operacional e que o caminho absoluto registrado em `evidencia_dano` permaneça válido.

### 4. Estrutura da UI/UX em Componentes React Native e Navegação
- **Estrutura de Navegação**:
  - `Home`: Exibe a lista de todos os danos registrados localmente de forma simples e direta.
  - `MapeamentoDano`: Interface híbrida com preview da câmera e botões flutuantes para registrar ocorrência.
  - `FormularioDano`: Permite preencher a descrição rápida da ocorrência e exibe a miniatura e o status das coordenadas GPS capturadas.
- **Componentes Chave**:
  - `<CameraPreview />`: Componente estilizado que gerencia o estado da câmera e exibe guias visuais para o inspetor.
  - `<LocationStatus />`: Componente indicador não-bloqueante na tela de formulário que mostra as coordenadas obtidas ou um indicador visual caso a busca GPS ainda esteja em andamento em segundo plano.

### 5. Arquitetura de Testes Unitários (Jest + @testing-library/react-native)
- **GPS Mocking**: Mockar a resposta de `expo-location` para que retorne imediatamente coordenadas geográficas fictícias e garanta o comportamento de não bloqueio.
- **Camera Mocking**: Mockar o componente `CameraView` do `expo-camera` para renderizar uma view alternativa no ambiente do Jest e simular a chamada de captura retornando um caminho local estático (`file:///tmp/mock-photo.jpg`).
- **SQLite Mocking**: O banco de dados SQLite será testado utilizando uma base em memória (`:memory:`) via Drizzle para certificar que a inserção relacional complexa das três tabelas integradas ocorra com perfeição nas transações locais.

## Risks / Trade-offs

- **[Risco] Falha no GPS em túneis ou locais extremamente fechados** → **Mitigação**: O sistema permitirá salvar o registro mesmo com precisão baixa ou sem localização disponível, sinalizando no formulário que as coordenadas foram aproximadas ou não encontradas.
- **[Risco] Armazenamento cheio no celular** → **Mitigação**: As imagens salvas localmente serão redimensionadas e comprimidas no momento da captura antes de gravar no filesystem local.
