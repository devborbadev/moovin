# Moovin

Aplicação de organização financeira pessoal com frontend em HTML, CSS e JavaScript, API Node.js/Express e banco PostgreSQL.

## Requisitos

- Node.js e npm
- PostgreSQL

## Instalação

1. Instale as dependências com `npm install`.
2. Copie `server/.env.example` para `server/.env`.
3. Preencha as credenciais do PostgreSQL e gere um valor aleatório para `JWT_SECRET`.
4. Crie o banco `moovin` e as tabelas `users` e `transactions` conforme o esquema abaixo.
5. Inicie a API com `npm run dev`.
6. Abra a pasta do projeto no VS Code e inicie `index.html` pelo Live Server na porta 5500.

## Banco de dados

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

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (JWT)
- `GET /api/transactions` (JWT)
- `POST /api/transactions` (JWT)
- `DELETE /api/transactions/:id` (JWT)
- `GET /api/status`

O frontend utiliza `http://localhost:3000` para a API e permite o Live Server em `http://127.0.0.1:5500` ou `http://localhost:5500`.
