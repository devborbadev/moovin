# Moovin

Aplicação web de organização financeira pessoal, desenvolvida para permitir que usuários gerenciem suas receitas e despesas em um só lugar.

O projeto utiliza HTML, CSS e JavaScript no frontend, Node.js e Express no backend e PostgreSQL como banco de dados.

## Funcionalidades

- Cadastro de usuários.
- Login com autenticação JWT.
- Registro de receitas e despesas.
- Listagem de movimentações financeiras.
- Exclusão de transações.
- Separação das movimentações por usuário.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Node.js
- Express
- PostgreSQL
- JSON Web Token (JWT)

## Requisitos

- Node.js
- npm
- PostgreSQL
- Visual Studio Code
- Extensão Live Server

## Instalação

1. Clone o repositório:

   ```bash
   git clone https://github.com/devborbadev/moovin.git
   ```

2. Entre na pasta do projeto:

   ```bash
   cd moovin
   ```

3. Instale as dependências:

   ```bash
   npm install
   ```

4. Configure as variáveis de ambiente:

   ```bash
   cp server/.env.example server/.env
   ```

5. Preencha as credenciais do PostgreSQL e configure um valor seguro para `JWT_SECRET` no arquivo `server/.env`.

6. Crie o banco de dados `moovin` e execute o esquema SQL abaixo.

## Banco de dados

```sql
CREATE DATABASE moovin;
```

Após criar o banco, conecte-se a ele e execute:

```sql
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    description VARCHAR(150) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    type VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
    category VARCHAR(50) NOT NULL,
    transaction_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Executando o projeto

Inicie o backend:

```bash
npm run dev
```

Depois, abra o projeto no Visual Studio Code e inicie o arquivo `index.html` utilizando o Live Server.

A API estará disponível em:

`http://localhost:3000`

O frontend utiliza a porta `5500` do Live Server.

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/register` | Cadastro |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Dados do usuário autenticado |
| GET | `/api/transactions` | Listar transações |
| POST | `/api/transactions` | Criar transação |
| DELETE | `/api/transactions/:id` | Excluir transação |
| GET | `/api/status` | Verificar API e banco |

As rotas de usuário e transações que exigem autenticação utilizam JWT.

## Segurança

O arquivo `server/.env` contém informações privadas e não deve ser publicado no GitHub. Utilize o arquivo `server/.env.example` como referência para configurar o ambiente local.
