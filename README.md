# Sensus 5S
## Sistema Inteligente de Gestão Comercial com Indicadores 5S para Pequenos Negócios

O **Sensus 5S** é uma aplicação web para apoiar a implantação, a execução e o acompanhamento da metodologia 5S em empresas e pequenos negócios. A plataforma reúne, em um único ambiente, o cadastro da organização, a gestão de setores e usuários, a realização de auditorias, o registro de evidências, o acompanhamento de planos de ação e a análise de indicadores.

O sistema foi desenvolvido para substituir controles manuais e planilhas isoladas por um fluxo digital rastreável. Seus resultados permitem acompanhar o desempenho dos setores, identificar pontos que exigem intervenção e apoiar decisões de melhoria contínua.

> **Escopo desta documentação:** este README descreve a implementação presente no repositório analisado. Recursos planejados, não encontrados no código ou dependentes de configuração externa são identificados como tais, para não confundir funcionalidades disponíveis com possibilidades futuras.

---

## Sumário

- [1. Objetivos do sistema](#1-objetivos-do-sistema)
- [2. Metodologia 5S](#2-metodologia-5s)
- [3. Funcionalidades](#3-funcionalidades)
- [4. Fluxo de utilização](#4-fluxo-de-utilização)
- [5. Perfis e regras de acesso](#5-perfis-e-regras-de-acesso)
- [6. Regras de avaliação e indicadores](#6-regras-de-avaliação-e-indicadores)
- [7. Tecnologias utilizadas](#7-tecnologias-utilizadas)
- [8. Arquitetura e organização do projeto](#8-arquitetura-e-organização-do-projeto)
- [9. API e módulos do backend](#9-api-e-módulos-do-backend)
- [10. Banco de dados e migrations](#10-banco-de-dados-e-migrations)
- [11. Configuração do ambiente](#11-configuração-do-ambiente)
- [12. Execução em desenvolvimento](#12-execução-em-desenvolvimento)
- [13. Construção do frontend](#13-construção-do-frontend)
- [14. Serviços externos e armazenamento](#14-serviços-externos-e-armazenamento)
- [15. Segurança e cuidados operacionais](#15-segurança-e-cuidados-operacionais)
- [16. Limitações e pontos de atenção da versão](#16-limitações-e-pontos-de-atenção-da-versão)
- [17. Contexto do projeto](#17-contexto-do-projeto)

---

## 1. Objetivos do sistema

O Sensus 5S tem como objetivo digitalizar o processo de auditoria 5S e transformar as avaliações realizadas nos setores em informações úteis para a gestão.

Entre seus objetivos específicos estão:

- Centralizar os dados da empresa, dos setores, dos usuários e das auditorias.
- Padronizar a avaliação dos cinco sensos por meio de um checklist estruturado.
- Registrar notas, observações e arquivos de evidência associados aos critérios avaliados.
- Calcular automaticamente resultados ponderados e indicadores de desempenho.
- Identificar critérios que precisam de intervenção e gerar planos de ação.
- Acompanhar responsáveis, prioridades, prazos e situação das ações corretivas.
- Manter o histórico das auditorias e permitir a comparação de resultados.
- Apresentar indicadores consolidados e relatórios para apoiar a tomada de decisão.

## 2. Metodologia 5S

A metodologia 5S é formada por cinco sensos que orientam a organização, a padronização e a melhoria contínua do ambiente de trabalho.

| Senso | Termo japonês | Significado | Finalidade |
|---|---|---|---|
| 1S | **Seiri** | Utilização | Separar o necessário do desnecessário e evitar acúmulos. |
| 2S | **Seiton** | Organização | Definir locais e formas adequadas para guardar materiais e recursos. |
| 3S | **Seiso** | Limpeza | Manter ambientes, equipamentos e materiais limpos e em boas condições. |
| 4S | **Seiketsu** | Padronização | Estabelecer padrões para conservar os resultados alcançados. |
| 5S | **Shitsuke** | Disciplina | Incentivar a continuidade das práticas e a melhoria dos hábitos. |

No Sensus 5S, cada senso possui um conjunto de critérios que orienta a avaliação do setor. A aplicação do checklist permite observar o atendimento aos princípios da metodologia de maneira estruturada.

---

## 3. Funcionalidades

### 3.1. Cadastro da empresa e primeiro acesso

- Cadastro inicial da empresa e do usuário administrador.
- Autenticação por e-mail e senha.
- Identificação da empresa vinculada à sessão do usuário.
- Configuração inicial orientada por etapas (*onboarding*).
- Possibilidade de avançar, voltar ou pular as etapas de orientação disponíveis.
- Edição dos dados do perfil do usuário.
- Edição dos dados institucionais da empresa pelo administrador.
- Configuração do nome e das informações institucionais utilizadas nos relatórios.

O cadastro inicial cria a organização e seu primeiro usuário administrador. A partir desse acesso, o administrador pode cadastrar os demais usuários e estruturar os setores da empresa.

### 3.2. Autenticação e recuperação de senha

- Login com validação de credenciais.
- Geração e validação de token JWT para autenticação das requisições protegidas.
- Consulta dos dados do usuário autenticado.
- Atualização do nome e dos dados de perfil.
- Solicitação de recuperação de senha por e-mail.
- Redefinição de senha por token temporário, quando o serviço SMTP estiver configurado.
- Atualização da foto de perfil, com validação de formato e tamanho.

A senha é armazenada por meio de hash com `bcryptjs`; ela não deve ser armazenada em texto puro.

### 3.3. Gestão de setores

O módulo de setores permite organizar os ambientes que serão avaliados pela metodologia 5S.

Funcionalidades implementadas:

- Cadastro de setores com nome e descrição.
- Geração e exibição de identificação/código do setor.
- Edição dos dados cadastrados.
- Associação de um auditor responsável ao setor.
- Definição da periodicidade das auditorias.
- Consulta da próxima data prevista para auditoria.
- Visualização do resultado mais recente do setor.
- Consulta ao histórico de auditorias do setor.
- Inativação de setores sem apagar automaticamente seu histórico.
- Listagem separada de setores ativos e inativos.
- Reativação de setores inativos.
- Exclusão definitiva sujeita às validações de integridade do sistema.

As periodicidades aceitas pelo backend são: semanal, quinzenal, mensal, bimestral, trimestral, semestral e anual.

A associação do auditor ao setor define o escopo de atuação do perfil auditor. A autoria de uma auditoria, por sua vez, é registrada pelo usuário que efetivamente a iniciou/executou.

### 3.4. Gestão de usuários

O módulo de usuários permite ao administrador organizar as pessoas que utilizarão a plataforma.

- Cadastro de usuários.
- Definição do perfil de acesso: administrador ou auditor.
- Edição de nome, e-mail e perfil.
- Definição de senha inicial no cadastro.
- Alteração administrativa de senha.
- Pesquisa de usuários por nome ou e-mail na interface.
- Separação entre usuários ativos e inativos.
- Inativação e reativação de auditores.
- Preservação do histórico relacionado a usuários inativados.
- Exclusão definitiva de auditor inativo, quando as regras de integridade permitirem.
- Exibição da foto de perfil, quando cadastrada.

A aplicação impede algumas operações incompatíveis com a integridade do sistema, como a autoinativação do próprio usuário administrador e a exclusão definitiva de registros que ainda possuem vínculos que precisam ser preservados.

### 3.5. Auditoria 5S

A auditoria é o fluxo central do Sensus 5S. O usuário seleciona um setor e realiza a avaliação dos cinco sensos.

A versão analisada possui:

- Cinco sensos.
- Dez critérios ativos por senso.
- Cinquenta critérios no checklist completo.
- Escala de avaliação de 1 a 5.
- Pesos diferenciados por critério.
- Campo de observação associado à resposta.
- Observação geral da auditoria.
- Identificação do setor e do auditor responsável.
- Auditoria periódica e auditoria extraordinária.
- Campo obrigatório de justificativa para auditoria extraordinária.
- Registro de prazo e data de notificação, conforme o fluxo disponível.
- Acompanhamento do progresso por senso.
- Salvamento das respostas durante a execução.
- Restauração de auditoria em andamento no navegador.
- Aviso de saída durante uma auditoria em andamento.
- Finalização após o preenchimento dos critérios exigidos.
- Bloqueio de alteração das respostas depois da finalização.

**Auditoria periódica:** utiliza a programação e a periodicidade definidas para o setor.

**Auditoria extraordinária:** permite registrar uma avaliação fora do ciclo periódico e exige o preenchimento do motivo correspondente.

O andamento da auditoria é persistido no backend por meio das respostas enviadas e também possui mecanismo de restauração do estado no frontend. O usuário deve manter o mesmo navegador e armazenamento local disponíveis para utilizar a restauração local.

### 3.6. Evidências da auditoria

O módulo de evidências permite anexar arquivos para documentar situações observadas durante a avaliação.

- Inclusão de evidências vinculadas à auditoria.
- Consulta dos arquivos associados a uma auditoria.
- Remoção de evidências, respeitando as validações do backend.
- Exibição das evidências no detalhamento do histórico.
- Envio dos arquivos ao Cloudinary.

Formatos aceitos pelo endpoint de evidências: JPG, JPEG, PNG, WEBP, PDF, DOC, DOCX, XLS e XLSX. O endpoint limita o envio a um arquivo por requisição, com tamanho máximo de 10 MB.

A foto de perfil possui fluxo separado e aceita JPG, PNG e WEBP, com limite de 2 MB.

### 3.7. Cálculo dos resultados e classificação

O resultado considera a nota atribuída ao critério e o peso aplicado a ele. O cálculo é ponderado para que critérios com pesos diferentes tenham influência proporcional no resultado.

A fórmula utilizada é:

\[
\text{Resultado (\%)} =
\frac{\sum(\text{nota} \times \text{peso aplicado})}
{\sum(5 \times \text{peso aplicado})}
\times 100
\]

A pontuação máxima de cada critério é 5 vezes seu peso. O resultado de cada senso e o resultado geral da auditoria são expressos em percentual.

Classificação visual utilizada:

| Percentual | Faixa visual |
|---|---|
| 0% a 49,99% | 🔴 Crítico |
| 50% a 69,99% | 🟠 Atenção |
| 70% a 84,99% | 🟡 Regular |
| 85% a 100% | 🟢 Excelente |

Os pesos aplicados às respostas são registrados no momento da avaliação. Isso permite preservar o cálculo histórico mesmo que o peso de um critério seja alterado posteriormente.

### 3.8. Geração automática de planos de ação

Durante a avaliação, respostas com nota igual ou inferior a 2 são marcadas para gerar plano de ação. Na finalização da auditoria, o sistema cria os planos correspondentes.

O plano é vinculado à auditoria, ao setor e ao critério que originou a necessidade de melhoria.

Na criação automática:

- A descrição utiliza a observação registrada; se não houver observação, é criada uma descrição padrão com o título do critério.
- O responsável inicial é o usuário que executou a auditoria.
- A prioridade inicial deriva do peso do critério:
  - Peso 1: baixa.
  - Peso 2: média.
  - Peso 3: alta.
- O status inicial é pendente.
- O prazo inicial é calculado a partir da periodicidade do setor.

A geração automática ocorre na finalização da auditoria. Os planos podem ser posteriormente atualizados no módulo de gestão de ações.

### 3.9. Gestão de planos de ação

A tela de Planos de Ação apresenta os registros gerados a partir das auditorias e permite acompanhar sua execução.

Recursos disponíveis:

- Indicadores de quantidade total de planos.
- Quantidade de planos pendentes.
- Quantidade em andamento.
- Quantidade concluída.
- Quantidade atrasada.
- Indicador de progresso geral.
- Filtros por status, prioridade e prazo.
- Organização dos planos por auditoria e setor.
- Expansão e recolhimento dos grupos de planos.
- Edição da descrição da ação.
- Definição/alteração da prioridade.
- Atualização do status.
- Definição do prazo de conclusão.
- Registro da causa raiz.
- Registro do resultado esperado.
- Atribuição ou atualização do responsável, conforme as regras do backend.

Status aceitos: pendente, em andamento, concluído e cancelado.

Prioridades aceitas: baixa, média e alta.

O sistema também identifica recorrências relacionadas ao mesmo setor e critério em auditorias diferentes, permitindo observar situações que voltam a exigir intervenção.

### 3.10. Histórico de auditorias

O histórico centraliza as auditorias registradas e permite consultar o andamento e os resultados.

- Listagem de auditorias conforme o escopo de acesso do usuário.
- Identificação por código da auditoria.
- Consulta de setor, data, tipo, status e resultado.
- Filtro por situação e campo de busca.
- Visualização detalhada das respostas por senso.
- Consulta das observações registradas.
- Visualização das evidências anexadas.
- Consulta dos planos de ação associados.
- Identificação de auditorias em andamento.
- Retomada de rascunhos disponíveis.
- Exclusão de rascunhos somente quando as regras do sistema permitem.

Auditorias finalizadas são preservadas para consulta histórica e não podem ter suas respostas alteradas pelo fluxo comum de edição.

### 3.11. Dashboard e indicadores gerenciais

O dashboard reúne indicadores para acompanhar a situação da organização e dos setores.

Entre os elementos presentes na implementação estão:

- Índice atual de desempenho.
- Média das auditorias finalizadas no ano.
- Melhor e pior resultado registrado.
- Cobertura de auditorias por setor.
- Total de auditorias finalizadas.
- Quantidade de planos pendentes.
- Evolução histórica dos resultados.
- Desempenho por senso.
- Gráfico radar dos cinco sensos.
- Ranking de desempenho dos setores.
- Distribuição dos planos por status.
- Setores com auditorias pendentes.
- Diagnóstico textual do desempenho.
- Comparação de resultados entre setores.
- Comparação entre as duas auditorias mais recentes de cada setor, quando houver dados suficientes.

**Índice atual:** no dashboard administrativo, corresponde à média dos resultados da auditoria finalizada mais recente de cada setor ativo incluído no escopo do cálculo. Não representa simplesmente a média de todas as auditorias já realizadas.

O dashboard do auditor é limitado aos setores atribuídos a ele e apresenta indicadores contextualizados a esse conjunto de setores. A interface também adapta textos e componentes conforme o perfil autenticado.

### 3.12. Central de notificações

A central reúne notificações internas relacionadas às atividades que exigem acompanhamento.

A implementação contempla notificações relacionadas a:

- Auditoria finalizada.
- Novos planos de ação gerados.
- Plano de ação atribuído.
- Prazo de plano de ação próximo.
- Plano de ação atrasado.
- Auditoria periódica próxima do vencimento.
- Auditoria periódica atrasada.

A central permite consultar notificações e marcar uma notificação individual ou todas como lidas. As notificações são direcionadas de acordo com a empresa, o usuário e as responsabilidades registradas.

**Importante:** as notificações descritas aqui são notificações internas da aplicação. O envio de e-mail é um fluxo separado e não deve ser confundido com a central de notificações.

### 3.13. Relatórios e exportação

A área de relatórios possui quatro modalidades:

| Relatório | Conteúdo |
|---|---|
| **Auditoria** | Detalhamento dos resultados de uma auditoria finalizada, incluindo os resultados por senso. |
| **Desempenho por setor** | Informações e evolução das auditorias de um setor. |
| **Gerencial** | Visão consolidada dos indicadores da organização; disponível para administrador. |
| **Periódico** | Consolidação de resultados dentro de um intervalo de datas. |

A tela permite selecionar o tipo de relatório, preencher os filtros correspondentes, gerar uma prévia e baixar o documento em PDF.

Também existe fluxo para enviar o PDF por e-mail, desde que o SMTP esteja configurado no backend e o envio seja concluído sem erro.

### 3.14. Guia da metodologia e experiência de uso

A página “Sobre a Gestão” reúne conteúdo explicativo sobre a metodologia e a utilização do sistema.

A interface também contempla:

- Tema claro e tema escuro.
- Layout responsivo.
- Menu lateral de navegação.
- Componentes compartilhados de cabeçalho e perfil.
- Alternância de tema.
- Exibição de notificações.
- Fotos de perfil, quando disponíveis.
- Mensagens de confirmação e erro para operações da interface.

---

## 4. Fluxo de utilização

Um fluxo recomendado para iniciar a utilização do Sensus 5S é:

1. **Cadastrar a empresa:** o primeiro usuário cria a organização e o perfil administrador.
2. **Concluir a configuração inicial:** seguir o onboarding e revisar os dados institucionais.
3. **Cadastrar os setores:** incluir os ambientes que serão avaliados.
4. **Cadastrar os usuários:** criar os auditores e definir seus perfis.
5. **Vincular os responsáveis:** associar cada auditor aos setores sob sua responsabilidade.
6. **Definir a periodicidade:** configurar o ciclo de auditoria de cada setor.
7. **Executar uma auditoria:** selecionar o setor, definir o tipo de auditoria e preencher os cinco sensos.
8. **Registrar evidências:** anexar arquivos que ajudem a documentar os pontos avaliados.
9. **Finalizar a auditoria:** conferir o preenchimento e concluir a avaliação.
10. **Acompanhar os planos de ação:** revisar as ações criadas automaticamente e atualizar sua execução.
11. **Monitorar os indicadores:** consultar dashboard, histórico e notificações.
12. **Emitir relatórios:** selecionar o modelo desejado e exportar o PDF ou utilizar o envio por e-mail configurado.

---

## 5. Perfis e regras de acesso

A aplicação possui dois perfis operacionais principais.

### Administrador

É o perfil responsável pela gestão da organização. Conforme as rotas e regras implementadas, pode:

- Gerenciar os dados da empresa.
- Cadastrar, editar, inativar e reativar usuários.
- Gerenciar setores e responsáveis.
- Definir periodicidades.
- Acompanhar os indicadores consolidados.
- Consultar auditorias e planos de ação da empresa.
- Acessar os relatórios gerenciais.
- Configurar as informações iniciais da organização.

### Auditor

É o perfil responsável pela execução das avaliações nos setores atribuídos. Conforme as regras implementadas, pode:

- Consultar os setores vinculados a ele.
- Realizar auditorias nos setores sob sua responsabilidade.
- Registrar notas, observações e evidências.
- Finalizar auditorias.
- Consultar informações e indicadores dentro do seu escopo.
- Acompanhar planos de ação relacionados aos setores atribuídos.
- Consultar notificações direcionadas a suas responsabilidades.

As permissões são verificadas no backend. Ocultar um item na interface não substitui a validação de autorização realizada nas rotas da API.

---

## 6. Regras de avaliação e indicadores

### Checklist

- 5 sensos.
- 10 critérios ativos por senso.
- 50 critérios no total.
- Notas inteiras de 1 a 5.
- Pesos configurados por critério, com pesos utilizados entre 1 e 3 na configuração documentada.
- Registro do peso aplicado à resposta para preservar o histórico.

### Geração de plano

- Nota igual ou inferior a 2: resposta marcada para gerar plano de ação.
- Peso 1: prioridade baixa.
- Peso 2: prioridade média.
- Peso 3: prioridade alta.
- Status inicial: pendente.
- Responsável inicial: usuário que executou a auditoria.
- Prazo inicial: calculado conforme a periodicidade cadastrada para o setor.

### Periodicidade

| Periodicidade | Intervalo considerado |
|---|---|
| Semanal | 7 dias |
| Quinzenal | 15 dias |
| Mensal | 1 mês |
| Bimestral | 2 meses |
| Trimestral | 3 meses |
| Semestral | 6 meses |
| Anual | 1 ano |

A data prevista é utilizada nos controles de programação e nos alertas de auditoria. O cálculo efetivo de datas considera a lógica implementada no backend e o fuso horário configurado para a aplicação/banco.

---

## 7. Tecnologias utilizadas

### Frontend

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura das páginas. |
| CSS3 | Estilização, temas e responsividade. |
| JavaScript (Vanilla / ES6+) | Interações, validações e comunicação com a API. |
| Vite | Servidor de desenvolvimento e processo de build do frontend. |
| Chart.js | Gráficos e visualização dos indicadores. |
| Lucide Icons | Ícones da interface. |

O frontend **não utiliza React** na versão analisada. A aplicação mantém páginas HTML independentes e scripts JavaScript tradicionais, com componentes compartilhados implementados no próprio projeto.

### Backend

| Tecnologia | Utilização |
|---|---|
| Node.js | Ambiente de execução JavaScript no servidor. |
| Express.js | Servidor HTTP e API REST. |
| MySQL2 | Conexão e consultas ao banco MySQL. |
| MySQL | Banco de dados relacional. |
| JSON Web Token (JWT) | Autenticação das requisições. |
| bcryptjs | Hash de senhas. |
| Multer | Recebimento e validação de arquivos enviados. |
| Cloudinary SDK | Armazenamento de evidências e fotos de perfil. |
| Nodemailer | Envio de recuperação de senha e relatórios por e-mail. |
| CORS | Configuração de acesso entre origens. |
| dotenv | Leitura das variáveis de ambiente. |
| Nodemon | Reinicialização automática do backend durante o desenvolvimento. |

### Serviços e infraestrutura

- **MySQL:** persistência dos dados.
- **Railway:** utilizado como provedor de banco de dados no ambiente do projeto.
- **Cloudinary:** armazenamento remoto de arquivos e imagens.
- **Vite:** execução local e geração dos arquivos de distribuição do frontend.

A hospedagem de produção do frontend e do backend deve ser documentada conforme o ambiente efetivamente utilizado na implantação.

---

## 8. Arquitetura e organização do projeto

O backend utiliza o padrão **MVC (Model–View–Controller)**:

- **Routes:** definem os caminhos HTTP e conectam as requisições aos controladores.
- **Controllers:** validam a entrada, coordenam o fluxo e retornam as respostas HTTP.
- **Models:** concentram as consultas e operações de persistência no MySQL.
- **Middlewares:** executam autenticação, autorização e tratamento de erros.
- **Config:** concentra configurações de banco e serviços externos.
- **Utils:** reúne funções auxiliares.

O frontend é desacoplado do backend e consome a API por requisições HTTP autenticadas.

### Estrutura principal

```text
SENSUSGESTAO/
│
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── database.js
│   ├── controllers/
│   ├── database/
│   │   └── migrations/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── assets/
│   ├── css/
│   ├── dist/
│   ├── js/
│   │   └── services/
│   ├── pages/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── docs/
├── README.md
└── package-lock.json
```

A pasta `frontend/dist/` contém os arquivos gerados pelo processo de build. Em geral, os arquivos de origem devem ser editados em `frontend/js`, `frontend/css` e `frontend/pages`, e não diretamente em `dist`.

---

## 9. API e módulos do backend

A API é montada sob o prefixo `/api`. As rotas protegidas exigem o cabeçalho:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

### Principais grupos de endpoints

| Grupo | Prefixo | Responsabilidade |
|---|---|---|
| Autenticação | `/api/auth` | Cadastro inicial, login, sessão, perfil e recuperação de senha. |
| Empresas | `/api/empresas` | Consulta e gestão dos dados institucionais. |
| Usuários | `/api/usuarios` | Gestão de usuários, perfis, senhas e inativação. |
| Setores | `/api/setores` | Cadastro, edição, histórico, responsáveis e periodicidade. |
| Sensos | `/api/sensos` | Consulta dos cinco sensos. |
| Critérios | `/api/criterios` | Consulta e manutenção de critérios. |
| Auditorias | `/api/auditorias` | Criação, consulta, respostas, finalização e rascunhos. |
| Evidências | `/api/evidencias` | Inclusão, consulta e remoção de arquivos de auditoria. |
| Dashboard | `/api/dashboard` | Indicadores gerenciais. |
| Planos de ação | `/api/planos-acao` | Consulta, resumo e atualização dos planos. |
| Notificações | `/api/notificacoes` | Consulta e marcação de notificações como lidas. |
| Relatórios | `/api/relatorios` | Opções, geração de dados e envio de PDF. |
| Onboarding | `/api/onboarding` | Consulta e atualização da configuração inicial. |

### Endpoints auxiliares do servidor

- `GET /` — retorna informações básicas e o estado do servidor.
- `GET /teste-banco` — testa a conexão com o banco de dados.

O endpoint `/teste-banco` expõe informações de diagnóstico do banco e deve ser avaliado antes de disponibilizar o servidor publicamente. Em produção, prefira restringir ou remover endpoints de diagnóstico que não sejam necessários ao usuário final.

---

## 10. Banco de dados e migrations

O Sensus 5S utiliza MySQL como banco relacional. O projeto contém migrations SQL incrementais em:

```text
backend/database/migrations/
```

### Arquivos presentes no repositório

| Ordem | Arquivo | Finalidade |
|---|---|---|
| 001 | `001_melhorias_setores_auditores.sql` | Ajustes em setores, usuários e auditorias; inclui a estrutura de evidências. |
| 002 | `002_checklist_50_criterios_ponderados.sql` | Configuração do checklist de 50 critérios ponderados. |
| 003 | `003_gestao_planos_acao.sql` | Campos adicionais para gestão dos planos de ação. |
| 004 | `004_recuperacao_senha.sql` | Estrutura de recuperação de senha. |
| 005 | `005_onboarding_empresa.sql` | Estrutura de configuração inicial da empresa. |
| 006 | `006_central_notificacoes.sql` | Estrutura da central de notificações. |
| 007 | `007_fotos_perfil_usuarios.sql` | Campo/estrutura para foto de perfil dos usuários. |
| 008 | `008_programacao_automatica_auditorias.sql` | Campos para programação de auditorias. |
| 009 | `009_responsavel_setor_e_autoria_auditoria.sql` | Ajustes de responsável do setor e autoria das auditorias. |

### Atenção: migrations não são o banco de dados completo

As migrations acima são alterações incrementais sobre uma estrutura preexistente. **O repositório analisado não contém um arquivo único de criação integral do banco (schema inicial/base SQL)**. Portanto, apenas executar os nove arquivos em um MySQL vazio não é suficiente para garantir uma instalação nova.

Antes de distribuir o sistema para outras organizações ou orientar uma instalação do zero, é necessário preparar e versionar uma estrutura-base compatível com a versão atual do banco, além de definir uma estratégia de controle das migrations já aplicadas.

### Se o banco já está atualizado

Se a instância MySQL/Railway utilizada pelo sistema já contém a estrutura atual e os dados de produção:

- Não execute novamente as migrations.
- Não apague tabelas para “recomeçar”.
- Não execute scripts sem conferir previamente o banco de destino.
- Faça backup antes de qualquer alteração estrutural.
- Preserve os arquivos de migration que documentam a evolução do banco.

As migrations não compartilham nem disponibilizam o banco hospedado. Cada instalação precisa configurar suas próprias credenciais e sua própria instância MySQL, a menos que o responsável pelo serviço ofereça formalmente uma aplicação multiempresa hospedada e gerenciada.

### Modelagem de dados

A documentação acadêmica da modelagem deve apresentar os três níveis:

- **Conceitual:** entidades do domínio e relacionamentos em nível abstrato.
- **Lógico:** tabelas, atributos, chaves primárias, chaves estrangeiras e cardinalidades, sem depender dos detalhes específicos do MySQL.
- **Físico:** implementação efetiva no MySQL, com tipos de dados, restrições, índices e demais decisões técnicas.

Os três modelos devem refletir a mesma versão do sistema e permanecer coerentes com o banco implementado.

---

## 11. Configuração do ambiente

### Pré-requisitos

- Node.js em versão compatível com as dependências do projeto.
- npm.
- MySQL local ou instância MySQL acessível.
- Git.
- Conta Cloudinary para os recursos de arquivos e imagens.
- Credenciais SMTP para recuperação de senha e envio de relatórios por e-mail.

### Variáveis de ambiente do backend

O modelo de configuração está em `backend/.env.example`.

Crie `backend/.env` e preencha os valores do seu ambiente:

```env
# Servidor
PORT=3000

# Banco de dados MySQL
DB_HOST=seu_host_mysql
DB_USER=seu_usuario_mysql
DB_PASSWORD=sua_senha_mysql
DB_DATABASE=seu_banco_mysql
DB_PORT=3306

# Autenticação
JWT_SECRET=gere_um_segredo_forte_e_unico
JWT_EXPIRES_IN=8h

# URL do frontend
FRONTEND_URL=http://localhost:5173

# SMTP - recuperação de senha e envio de relatórios
SMTP_HOST=seu_servidor_smtp
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu_usuario_smtp
SMTP_PASS=sua_senha_ou_senha_de_aplicativo
SMTP_FROM=Sensus 5S <seu_email>

# Cloudinary - evidências e fotos de perfil
CLOUDINARY_CLOUD_NAME=seu_cloud_name
CLOUDINARY_API_KEY=sua_api_key
CLOUDINARY_API_SECRET=sua_api_secret
```

**Não copie os valores de um ambiente de produção para um repositório público.** O arquivo `.env` deve permanecer fora do Git. O arquivo `.env.example` deve conter apenas nomes de variáveis e valores demonstrativos.

### Configuração da URL da API no frontend

Na versão analisada, os scripts do frontend possuem referências explícitas ao endereço local `http://localhost:3000`. Antes de publicar o sistema em outro ambiente, será necessário centralizar e ajustar a URL da API para o endereço real do backend.

Não basta alterar somente `FRONTEND_URL` no `.env`: essa variável, por si só, não substitui as URLs que estão escritas nos scripts do frontend.

---

## 12. Execução em desenvolvimento

O repositório não possui um único `package.json` na raiz que inicialize os dois serviços. Backend e frontend devem ser instalados e executados separadamente.

### 12.1. Clonar o repositório

```bash
git clone https://github.com/weescabral/TCC_v1.git
cd TCC_v1
```

### 12.2. Preparar o banco

Configure uma instância MySQL e confirme que ela já possui a estrutura-base compatível com o código atual. Se o banco for uma instalação nova, consulte a seção [Banco de dados e migrations](#10-banco-de-dados-e-migrations): as migrations versionadas não substituem o schema inicial completo.

### 12.3. Instalar e configurar o backend

```bash
cd backend
npm install
```

Crie o arquivo `.env` com base em `.env.example` e preencha as credenciais do banco, JWT e serviços externos.

### 12.4. Iniciar o backend

Em modo de desenvolvimento:

```bash
npm run dev
```

Em execução normal:

```bash
npm start
```

O backend utiliza a porta definida em `PORT`, com padrão `3000`. Na inicialização, tenta estabelecer conexão com o banco antes de iniciar o servidor.

Teste local:

```text
http://localhost:3000/
http://localhost:3000/teste-banco
```

### 12.5. Instalar e iniciar o frontend

Abra outro terminal, retorne à raiz do projeto e execute:

```bash
cd frontend
npm install
npm run dev
```

O Vite está configurado para iniciar o frontend em:

```text
http://localhost:5173
```

A URL efetiva da API precisa apontar para o backend em execução. Na configuração atual do código, o endereço padrão está escrito nos scripts como `http://localhost:3000`.

---

## 13. Construção do frontend

Para gerar a versão de distribuição:

```bash
cd frontend
npm run build
```

O Vite gera os arquivos em:

```text
frontend/dist/
```

Para testar a versão construída localmente:

```bash
npm run preview
```

A pasta `dist` é resultado de build e não deve ser tratada como a fonte principal do frontend. Faça as alterações nos arquivos de origem e gere novamente a distribuição.

A configuração atual do Vite possui entradas para as páginas de login, dashboard, checklist, configuração inicial, histórico, planos de ação, relatórios, setores, guia da metodologia e usuários. Um plugin do projeto copia os scripts legados e os assets para a pasta de distribuição.

---

## 14. Serviços externos e armazenamento

### MySQL / Railway

O banco MySQL armazena os dados da organização, usuários, setores, sensos, critérios, auditorias, respostas, evidências (metadados), planos de ação e notificações.

O Railway foi utilizado como provedor de banco de dados no ambiente do projeto. O código se conecta ao banco por meio das variáveis `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` e `DB_PORT`.

### Cloudinary

O Cloudinary é utilizado para armazenar arquivos enviados pelo sistema, incluindo evidências de auditoria e fotos de perfil.

As credenciais são lidas pelas variáveis:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Os arquivos de evidência são enviados ao Cloudinary pelo backend. O projeto não depende de gravar esses novos arquivos em uma pasta local para concluir o upload.

### SMTP

O Nodemailer utiliza as variáveis SMTP para:

- Enviar instruções de recuperação de senha.
- Enviar relatórios em PDF por e-mail.

O envio depende de credenciais e de um servidor SMTP válido. Sem essa configuração, os fluxos de e-mail não estarão disponíveis, ainda que a aplicação e a central interna de notificações estejam funcionando.

---

## 15. Segurança e cuidados operacionais

Antes de disponibilizar o sistema a usuários reais:

- Mantenha `.env` fora do repositório e de arquivos ZIP compartilhados.
- Utilize um `JWT_SECRET` forte, exclusivo e diferente entre desenvolvimento e produção.
- Não publique credenciais do MySQL, Railway, Cloudinary ou SMTP.
- Utilize HTTPS no ambiente público.
- Restrinja o CORS aos domínios autorizados; a configuração atual do servidor utiliza `cors()` sem uma lista explícita de origens.
- Avalie a remoção ou restrição do endpoint público de diagnóstico `/teste-banco`.
- Configure backups regulares do banco.
- Teste a restauração dos backups.
- Preserve as migrations já aplicadas e registre quais foram executadas em cada ambiente.
- Verifique as permissões dos usuários no backend, não apenas na interface.
- Defina limites e políticas de retenção para evidências e arquivos armazenados.
- Revise logs e mensagens de erro para evitar exposição de dados sensíveis.
- Ajuste a URL da API no frontend antes da implantação.

---

## 16. Limitações e pontos de atenção da versão

Os itens abaixo são importantes para a manutenção e a distribuição do projeto:

1. **Schema inicial do banco:** o repositório contém migrations incrementais, mas não contém um dump/schema completo para criar o banco do zero. É necessário preparar esse artefato antes de oferecer instalação independente.
2. **URL da API:** há endereços `localhost:3000` escritos nos scripts do frontend. A URL deve ser centralizada e configurável para produção.
3. **CORS:** o servidor utiliza a configuração genérica de CORS. Em produção, deve aceitar somente as origens necessárias.
4. **Credenciais:** arquivos `.env` não devem ser incluídos em ZIPs, commits ou materiais de distribuição.
5. **Build:** `frontend/dist` é gerado pelo Vite. Alterações devem ser feitas nos arquivos-fonte e depois compiladas.
6. **Notificações:** a central implementada é interna à aplicação. Ela não equivale a notificações push ou a mensagens automáticas por e-mail.
7. **Hospedagem:** o repositório não define, por si só, uma arquitetura completa de deploy público para frontend e backend. Os domínios, variáveis e serviços de produção precisam ser documentados para cada implantação.

Esses pontos não anulam as funcionalidades descritas, mas precisam ser resolvidos ou documentados antes de uma distribuição independente e de uma implantação pública segura.

---

## 17. Contexto do projeto

O **Sensus 5S — Sistema Inteligente de Gestão Comercial com Indicadores 5S para Pequenos Negócios** é um projeto de desenvolvimento tecnológico que integra conhecimentos de gestão organizacional, desenvolvimento de sistemas, banco de dados e melhoria contínua.

A proposta é utilizar recursos digitais para estruturar auditorias 5S, transformar avaliações em indicadores e apoiar o acompanhamento das ações necessárias para aprimorar a organização dos ambientes de trabalho.

---

<p align="center">
  <strong>Sensus 5S</strong><br>
  Tecnologia aplicada à organização, à gestão e à melhoria contínua.<br><br>
  © 2026 Sensus 5S. Todos os direitos reservados.
</p>
