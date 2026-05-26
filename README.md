<img style="width:100%" src="https://capsule-render.vercel.app/api?type=waving&color=22C55E&section=header" />

<div align="center">
  <img src="assets/banner.svg" alt="Fiscalização de Rodovias Banner" width="100%" />
</div>

<h1 align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=600&size=19&pause=1000&color=22C55E&width=750&height=50&lines=Seja+muito+bem-vindo+ao+meu+projeto+de+Fiscaliza%C3%A7%C3%A3o%2C+Leitor%21" alt="Welcome Typing SVG" />
  </a>
</h1>

<div align="center">

[![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Jest 100% Coverage](https://img.shields.io/badge/Jest_100%25_Coverage-22C55E?style=for-the-badge&logo=jest&logoColor=white)](https://jestjs.io/)

</div>

---

# 🛣️ Fiscalização de Rodovias — Sistema Móvel Offline-First

Seja muito bem-vindo ao repositório do **Fiscalização de Rodovias**, um aplicativo móvel de alta performance e resiliência projetado para permitir que inspetores de infraestrutura mapeiem com precisão buracos, rachaduras, deslizamentos e danos estruturais em rodovias estaduais remotas, mesmo sob condições de conectividade totalmente inexistente de rede.

---

## 👨💻 Sobre o Desenvolvedor

<div align="justify">

Olá, Leitor! Meu nome é **Caio Magalhães**, tenho 21 anos e sou graduando em **Sistemas de Informação** no **CEFET-MG** (*Centro Federal de Educação Tecnológica de Minas Gerais*). Como um jovem desenvolvedor fascinado por engenharia de banco de dados, interfaces reativas e desempenho móvel, o **Fiscalização de Rodovias** representa o meu primeiro grande marco prático na consolidação de conceitos avançados como transações de banco de dados locais ACID, persistência local baseada em **SQLite com modo Write-Ahead Logging (WAL)**, mapeamento relacional de dados com **Drizzle ORM**, e desenvolvimento guiado a testes unitários (**TDD**) rigorosos.

Este projeto reflete minha dedicação em criar soluções resilientes que resolvem problemas reais com excelência comercial e operacional, seguindo padrões limpos de design de código (Clean Code) e facilitação de escalabilidade.

</div>

---

## 💡 Motivação e Características do Domínio

O mapeamento de danos em rodovias estaduais frequentemente ocorre em áreas rurais e de serra, caracterizadas por sombras crônicas de sinal das operadoras celulares. Um inspetor de rodovias não pode ter seu trabalho interrompido por falta de internet.

### 🌟 Diferenciais Técnicos do App:
- **Offline-First Absoluto:** O aplicativo foi desenhado para operar 100% desconectado. Todas as escritas e leituras ocorrem no banco de dados local com latência de **0ms**, sem travamento de tela ou loaders pendentes.
- **Transações Atômicas Locais:** O registro da infraestrutura avariada, o caminho da imagem de evidência física salva localmente e os dados espaciais de GPS são consolidados em uma única transação atômica síncrona no aparelho.
- **Coleta de Coordenadas de GPS Multicamada:** Captura assíncrona de latitude, longitude e precisão espacial em metros executada em segundo plano, mantendo o preview da câmera e disparo fluidos.
- **Fallback Tolerante a Falhas:** Caso o GPS do aparelho esteja desativado ou sem sinal de satélite, o sistema aplica fallbacks automáticos com dados zerados mantendo a integridade referencial, permitindo a finalização do registro do dano.

---

## 🛠 Tech Stack

<table align="center">
   <tr>
      <td align="center">
         <img alt="TypeScript" height="35" width="45" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" />
         <br /><sub>TypeScript</sub>
      </td>
      <td align="center">
         <img alt="React Native" height="35" width="45" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" />
         <br /><sub>React Native</sub>
      </td>
      <td align="center">
         <img alt="Expo" height="35" width="45" src="https://www.vectorlogo.zone/logos/expoio/expoio-icon.svg" />
         <br /><sub>Expo</sub>
      </td>
   </tr>
   <tr>
      <td align="center">
         <img alt="Drizzle ORM" height="35" width="45" src="https://images.opencollective.com/drizzle-orm/bb9947f/logo/256.png" />
         <br /><sub>Drizzle ORM</sub>
      </td>
      <td align="center">
         <img alt="SQLite" height="35" width="45" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/sqlite/sqlite-original.svg" />
         <br /><sub>SQLite (WAL)</sub>
      </td>
      <td align="center">
         <img alt="Jest" height="35" width="45" src="https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jest/jest-plain.svg" />
         <br /><sub>Jest (TDD)</sub>
      </td>
   </tr>
</table>

---

## 📱 Estrutura e Fluxo de Dados (Arquitetura)

O aplicativo gerencia a coleta de dados de mídia e localização georreferenciada de forma robusta e persistente utilizando uma arquitetura relacional em SQLite:

```mermaid
graph TD
    subgraph AppContainer [Aplicativo de Fiscalização]
        C1[Câmera Offline - expo-camera] --> C2[Extração de URI Local - 0ms]
        L1[GPS Assíncrono - expo-location] --> L2[Latitude, Longitude & Precisão]
        C2 & L2 --> F1[Formulário de Confirmação]
    end
    F1 -->|Persistência Transacional Instantânea 0ms| DB[(SQLite WAL + Drizzle ORM)]
    DB -->|Cascade Delete| E[Evidência Removida]
```

### 🛣️ Entidades Relacionais Modeladas (SQLite):
1. **`dano_rodovia` (DanoRodovia):** Armazena a descrição da ocorrência, data de criação e possui um UUID soberano gerado no cliente (`id`).
2. **`evidencia_dano` (EvidenciaDano):** Contém o caminho absoluto (`uriFotoLocal`) da foto retida localmente no sistema de arquivos do aparelho.
3. **`coordenada_buraco` (CoordenadaBuraco):** Guarda as coordenadas espaciais decimais (`latitude`, `longitude`) e a precisão do GPS (`precisao`) em metros.

---

## 🛠️ Arquitetura de Engenharia Offline-First

Três grandes pilares técnicos garantem a estabilidade extrema e performance militar do aplicativo:

### 1. SQLite WAL (Write-Ahead Logging) Ativo
Ao inicializar o banco de dados local do Expo, ativamos via query o modo **WAL** (`PRAGMA journal_mode = WAL;`). Isso permite escrita paralela eficiente e leitura concorrente rápida mesmo se o aplicativo estiver salvando grandes volumes de dados geográficos ou registros com alta frequência, eliminando travamentos de UI.

### 2. Geração de UUIDs Soberanos e Cascade Delete
Utilizamos geração local de UUIDs v4 soberanos no cliente. Desta forma, os registros são vinculados instantaneamente de forma íntegra no dispositivo antes mesmo de tocar qualquer servidor, com integridade referencial configurada para exclusão em cascata (`onDelete: 'cascade'`).

### 3. Testabilidade e Isolamento de Componentes
O design de componentes do formulário e da câmera foi desenhado para isolar responsabilidades de hardware, permitindo mocking completo e controle fino de estados em ambientes de testes sem a necessidade de componentes físicos.

---

## 🧪 Qualidade de Código & Cobertura 100% de Testes Unitários

O projeto adota de ponta a ponta a filosofia **TDD (Test-Driven Development)**. Desenvolvemos mocks detalhados para o hardware nativo de câmera, localização, e driver do SQLite. 

Conquistamos a marca impecável de **100% de cobertura geral em todas as suítes de testes**, garantindo a ausência de regressões:

```bash
PASS src/db/__tests__/db.test.ts
PASS src/services/__tests__/locationService.test.ts
PASS src/components/__tests__/CameraViewComponent.test.tsx
PASS src/__tests__/App.test.tsx
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |     100 |      100 |     100 |     100 |
 App.tsx           |     100 |      100 |     100 |     100 | 
 CameraViewComp... |     100 |      100 |     100 |     100 | 
 dbService.ts      |     100 |      100 |     100 |     100 | 
 schema.ts         |     100 |      100 |     100 |     100 | 
 locationService.ts|     100 |      100 |     100 |     100 | 
-------------------|---------|----------|---------|---------|-------------------
Test Suites: 4 passed, 4 total
Tests:       31 passed, 31 total
Snapshots:   0 total
Time:        2.729 s
Ran all test suites.
```

---

## 🤝 Agradecimento

Muito obrigado por dedicar seu tempo para conhecer o meu projeto **Fiscalização de Rodovias**! Este repositório reflete horas de estudo, refinamento de arquiteturas resilientes e dedicação ao desenvolvimento móvel de alta fidelidade técnica. Sinta-se à vontade para propor melhorias no código ou entrar em contato!

---

## 📞 Contato & Redes Sociais

Caso queira acompanhar minha jornada de desenvolvimento de perto, ver novidades sobre projetos ou discutir parcerias profissionais:

<div align="center">

<a href="https://wa.me/5535998906096" target="_blank">
  <img src="https://img.shields.io/badge/WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="Caio Magalhães WhatsApp" style="border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin-right: 10px;" />
</a>
<a href="https://www.instagram.com/caio.json/" target="_blank">
  <img src="https://img.shields.io/badge/Instagram-caio.json-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Caio Magalhães Instagram" style="border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);" />
</a>

</div>

---

<div align="center">
  <sub>© 2026 Caio Magalhães. Todos os direitos reservados. Projetado e construído com 💻, 🧠 e ☕ em Varginha, MG.</sub>
</div>

<img style="width:100%" src="https://capsule-render.vercel.app/api?type=waving&color=22C55E&section=footer" />
