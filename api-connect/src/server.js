/**
 * API Connect — Ponto de entrada da aplicação
 * ------------------------------------------
 * Este arquivo é o coração do servidor HTTP. Nele:
 *   1) Importamos o framework Express.
 *   2) Instanciamos a aplicação.
 *   3) Registramos o middleware global de parsing JSON, que converte
 *      o corpo (body) das requisições em objetos JavaScript.
 *   4) Colocamos o servidor em modo de escuta (listen) em uma porta
 *      específica, ficando disponível para receber requisições HTTP.
 */

const express = require('express');
const userRoutes = require('./routes/user.routes');

// Instanciação da aplicação Express
const app = express();

// Definição da porta — pode ser sobrescrita por variável de ambiente
const PORT = process.env.PORT || 3000;

// Middleware global: converte o corpo das requisições em JSON
// Sem ele, req.body chegaria como `undefined` em qualquer POST/PUT/PATCH.
app.use(express.json());

// Rota raiz — healthcheck simples para validar que o servidor está de pé
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'API Connect — servidor ativo',
    version: '1.0.0',
    status: 'ok',
  });
});

// Rotas de negócio — versão inicial (será expandida nas próximas etapas)
app.use('/users', userRoutes);

// Middleware de tratamento de rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    path: req.originalUrl,
    method: req.method,
  });
});

// Coloca o servidor em modo de escuta na porta definida
app.listen(PORT, () => {
  console.log(`🚀 API Connect rodando em http://localhost:${PORT}`);
});

module.exports = app;
