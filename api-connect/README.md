# API Connect — MVP REST

API RESTful desenvolvida como MVP (Minimum Viable Product) para integração de uma startup.
Disponibiliza um CRUD completo de usuários com persistência em arquivo JSON,
validação de entrada, códigos de status HTTP padronizados e envelope de resposta determinístico.

---

## 🎯 Objetivo

Fornecer uma API HTTP simples, legível e padronizada para gerenciamento de usuários
(criação, listagem, consulta, atualização e remoção), servindo como base técnica
para a evolução do produto em produção.

---

## 🚀 Tecnologias Utilizadas

| Categoria    | Tecnologia       | Versão   |
| ------------ | ---------------- | -------- |
| Runtime      | Node.js          | ≥ 20.x   |
| Framework    | Express          | 5.1.0    |
| Linguagem    | JavaScript       | —        |
| Persistência | Arquivo JSON     | nativo   |
| Versionamento| Git              | ≥ 2.30   |
| Plataforma   | GitHub           | —        |

---

## 📁 Estrutura do Projeto

```
api-connect/
├── data/
│   └── users.json              # Estado persistido (nextId + lista de usuários)
├── src/
│   ├── server.js               # Bootstrap do Express
│   ├── routes/
│   │   └── user.routes.js      # Mapeamento método/path → controller
│   ├── controllers/
│   │   └── user.controller.js  # Validação + envelope de resposta
│   └── database/
│       └── database.js         # Persistência (findAll, findById, create, update, remove)
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Instalação e Execução Local

### Pré-requisitos
- **Node.js** 20 ou superior — [https://nodejs.org](https://nodejs.org)
- **npm** (já vem com o Node)
- **Git** — [https://git-scm.com](https://git-scm.com)

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/<seu-usuario>/api-connect-nome-sobrenome.git

# 2. Entre na pasta
cd api-connect-nome-sobrenome

# 3. Instale as dependências
npm install

# 4. Inicie o servidor
node src/server.js
```

### Saída esperada no terminal
```
🚀 API Connect rodando em http://localhost:3000
```

### Teste rápido
Abra o navegador ou o Postman e acesse:
```
GET http://localhost:3000/users
```

---

## 📡 Endpoints

URL base: `http://localhost:3000`

| Verbo    | Rota           | Descrição                          | Status de Sucesso |
| -------- | -------------- | ---------------------------------- | ----------------- |
| `GET`    | `/users`       | Lista todos os usuários            | `200 OK`          |
| `POST`   | `/users`       | Cria um novo usuário               | `201 Created`     |
| `GET`    | `/users/:id`   | Retorna um usuário pelo ID         | `200 OK`          |
| `PUT`    | `/users/:id`   | Atualiza um usuário existente      | `200 OK`          |
| `DELETE` | `/users/:id`   | Remove um usuário                  | `204 No Content`  |

---

## 📦 Exemplos de Requisição (Request)

### 1. `GET /users` — Listar todos
```http
GET /users HTTP/1.1
Host: localhost:3000
```

**Resposta `200 OK`:**
```json
{
  "data": [
    { "id": 1, "name": "Maria Silva",   "email": "maria.silva@apiconnect.dev"   },
    { "id": 2, "name": "João Pereira",  "email": "joao.pereira@apiconnect.dev"  },
    { "id": 3, "name": "Ana Costa",     "email": "ana.costa@apiconnect.dev"     }
  ]
}
```

### 2. `POST /users` — Criar usuário
```http
POST /users HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "name": "Ana Costa",
  "email": "ana.costa@apiconnect.dev"
}
```

**Resposta `201 Created`:**
```json
{
  "data": { "id": 3, "name": "Ana Costa", "email": "ana.costa@apiconnect.dev" }
}
```

### 3. `POST /users` — Validação (campos inválidos)
```http
POST /users HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{ "name": "", "email": "sem-nome" }
```

**Resposta `400 Bad Request`:**
```json
{
  "error": "Não foi possível criar o usuário: um ou mais campos são inválidos.",
  "details": ["O campo \"name\" não pode estar vazio."]
}
```

### 4. `GET /users/:id` — Buscar por ID existente
```http
GET /users/1 HTTP/1.1
Host: localhost:3000
```

**Resposta `200 OK`:**
```json
{
  "data": { "id": 1, "name": "Maria Silva", "email": "maria.silva@apiconnect.dev" }
}
```

### 5. `GET /users/:id` — Buscar por ID inexistente
```http
GET /users/9999 HTTP/1.1
Host: localhost:3000
```

**Resposta `404 Not Found`:**
```json
{
  "error": "Usuário não encontrado.",
  "details": ["Nenhum usuário com id=9999 foi encontrado na base."]
}
```

### 6. `PUT /users/:id` — Atualizar
```http
PUT /users/3 HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "name": "Ana C. Costa",
  "email": "ana.costa@apiconnect.dev"
}
```

**Resposta `200 OK`:**
```json
{
  "data": { "id": 3, "name": "Ana C. Costa", "email": "ana.costa@apiconnect.dev" }
}
```

### 7. `DELETE /users/:id` — Remover
```http
DELETE /users/3 HTTP/1.1
Host: localhost:3000
```

**Resposta `204 No Content`** *(sem corpo)*

---

## 📐 Convenções de Resposta

A API adota um **envelope determinístico** em todas as respostas:

| Situação      | Formato                                                 |
| ------------- | ------------------------------------------------------- |
| Sucesso       | `{ "data": <recurso> | [recursos] }`                     |
| Erro simples  | `{ "error": "<mensagem>" }`                             |
| Erro validado | `{ "error": "<mensagem>", "details": ["motivo", ...] }` |

### Códigos HTTP utilizados

| Código | Significado                                              |
| ------ | -------------------------------------------------------- |
| `200`  | Requisição processada com sucesso (GET, PUT)             |
| `201`  | Recurso criado (POST)                                    |
| `204`  | Recurso removido, sem corpo (DELETE)                     |
| `400`  | Requisição malformada / dados inválidos                  |
| `404`  | Recurso inexistente para o ID informado                  |

---

## 🧪 Testando a API (Postman)

1. Abra o **Postman**.
2. Configure a URL: `http://localhost:3000/users`.
3. Escolha o verbo (`GET`, `POST`, `PUT`, `DELETE`).
4. Em **Body → raw → JSON** (para POST/PUT), envie o payload.
5. Clique em **Send** e observe a resposta.

---

## 📚 Conceitos Aplicados

- **Arquitetura REST** com verbos HTTP semânticos.
- **Separação de Responsabilidades (SoC)**: rotas → controllers → banco.
- **Validação de entrada** centralizada no controller.
- **Persistência simulada** em arquivo JSON com mirror em memória RAM.
- **Status codes padronizados** conforme o protocolo HTTP.
- **Envelope de resposta** determinístico (`data` / `error` / `details`).

---

## ✍️ Autor

Projeto desenvolvido como MVP acadêmico para a disciplina de **Desenvolvimento Back-End**.
# projetoAtividadeBackend
