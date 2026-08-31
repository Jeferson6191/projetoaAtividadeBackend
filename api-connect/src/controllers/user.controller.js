/**
 * API Connect — Controller de Usuários
 * ------------------------------------
 * Camada responsável por receber as requisições HTTP, aplicar
 * as validações de entrada, falar com a camada de dados e
 * devolver a resposta no formato e status code adequados.
 *
 * Padronização das respostas (envelope determinístico):
 *   Sucesso → { "data": <recurso> | [recursos] }
 *   Erro    → { "error": "<mensagem>", "details": [...] (opcional) }
 *
 * Status codes utilizados:
 *   200 OK              → requisição processada com sucesso (GET, PUT)
 *   201 Created         → recurso criado com sucesso (POST)
 *   204 No Content      → recurso removido com sucesso (DELETE)
 *   400 Bad Request     → requisição malformada / dados inválidos
 *   404 Not Found       → recurso inexistente para o ID informado
 */

const db = require('../database/database');

/**
 * Validador de campos obrigatórios (name e email).
 * Retorna um array de erros; vazio significa que o body é válido.
 */
function validateUserPayload(body) {
  const errors = [];
  const { name, email } = body || {};

  if (name === undefined || name === null) {
    errors.push('O campo "name" é obrigatório.');
  } else if (typeof name !== 'string') {
    errors.push('O campo "name" deve ser uma string.');
  } else if (name.trim() === '') {
    errors.push('O campo "name" não pode estar vazio.');
  }

  if (email === undefined || email === null) {
    errors.push('O campo "email" é obrigatório.');
  } else if (typeof email !== 'string') {
    errors.push('O campo "email" deve ser uma string.');
  } else if (email.trim() === '') {
    errors.push('O campo "email" não pode estar vazio.');
  }

  return errors;
}

// Utilitário: valida e normaliza o ID recebido via parâmetro de rota
function parseId(raw) {
  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) return null;
  return Number(raw);
}

/**
 * GET /users
 * Lista todos os usuários persistidos.
 * Sucesso → 200 { data: [...] }
 */
function listUsers(req, res) {
  const users = db.findAll();
  return res.status(200).json({ data: users });
}

/**
 * POST /users
 * Cria um novo usuário a partir de { name, email }.
 *
 * Fluxo com if/else explícito:
 *   if (body inválido)        → 400 { error, details }
 *   else if (validação falha) → 400 { error, details }
 *   else                      → 201 { data: <novo usuário> }
 */
function createUser(req, res) {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'O corpo da requisição deve ser um objeto JSON válido.',
    });
  }

  const errors = validateUserPayload(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Não foi possível criar o usuário: um ou mais campos são inválidos.',
      details: errors,
    });
  } else {
    const { name, email } = req.body;
    const newUser = db.create({ name: name.trim(), email: email.trim() });
    return res.status(201).json({ data: newUser });
  }
}

/**
 * GET /users/:id
 * Sucesso → 200 { data: <usuário> }
 * ID malformado → 400 { error }
 * ID inexistente → 404 { error }
 */
function getUserById(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      error: 'O parâmetro "id" deve ser um número inteiro positivo.',
    });
  }

  const user = db.findById(id);
  if (!user) {
    return res.status(404).json({
      error: 'Usuário não encontrado.',
      details: [`Nenhum usuário com id=${id} foi encontrado na base.`],
    });
  }

  return res.status(200).json({ data: user });
}

/**
 * PUT /users/:id
 * Atualiza integralmente o usuário localizado. Localiza a posição
 * (findIndex) e subscreve os campos com os dados validados.
 *
 * Sucesso → 200 { data: <usuário atualizado> }
 * ID malformado / body inválido / campos faltando → 400 { error, details }
 * ID inexistente → 404 { error }
 */
function updateUser(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      error: 'O parâmetro "id" deve ser um número inteiro positivo.',
    });
  }

  const index = db.findIndex(id);
  if (index === -1) {
    return res.status(404).json({
      error: 'Usuário não encontrado.',
      details: [`Nenhum usuário com id=${id} foi encontrado na base.`],
    });
  }

  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'O corpo da requisição deve ser um objeto JSON válido.',
    });
  }

  const errors = validateUserPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Não foi possível atualizar o usuário: um ou mais campos são inválidos.',
      details: errors,
    });
  }

  const { name, email } = req.body;
  const updated = db.update(id, { name: name.trim(), email: email.trim() });
  return res.status(200).json({ data: updated });
}

/**
 * DELETE /users/:id
 * Sucesso → 204 (sem corpo)
 * ID malformado → 400 { error }
 * ID inexistente → 404 { error }
 */
function deleteUser(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      error: 'O parâmetro "id" deve ser um número inteiro positivo.',
    });
  }

  const index = db.findIndex(id);
  if (index === -1) {
    return res.status(404).json({
      error: 'Usuário não encontrado.',
      details: [`Nenhum usuário com id=${id} foi encontrado na base.`],
    });
  }

  db.remove(id);
  return res.status(204).send();
}

module.exports = {
  listUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
};
