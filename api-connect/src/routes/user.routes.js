/**
 * API Connect — Rotas de Usuários
 * -------------------------------
 * Camada fina que mapeia método HTTP + caminho para a função
 * correspondente do controller. O controller cuida da lógica;
 * aqui só declaramos os verbos e os paths.
 */

const express = require('express');
const router = express.Router();

const {
  listUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/user.controller');

router.get('/', listUsers);
router.post('/', createUser);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
