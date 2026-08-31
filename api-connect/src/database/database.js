/**
 * API Connect — Módulo de Persistência Simulada
 * ----------------------------------------------
 * Este arquivo é a camada de dados da aplicação. Ele é responsável
 * por:
 *   1) Carregar o estado inicial dos usuários a partir do arquivo
 *      JSON estático localizado em data/users.json.
 *   2) Manter, em memória RAM, um array de usuários enquanto o
 *      servidor está em execução, evitando I/O de disco a cada
 *      requisição (ganho de performance no MVP).
 *   3) Persistir cada alteração de volta no arquivo JSON, garantindo
 *      que os dados não sejam perdidos quando o processo for
 *      reiniciado.
 *   4) Gerar IDs numéricos incrementais e únicos para cada novo
 *      usuário cadastrado, utilizando o campo `nextId` armazenado
 *      no próprio arquivo de estado.
 *
 * Observação arquitetural: trata-se de uma simulação local de banco
 * de dados, conforme a estratégia definida para o MVP. Em produção,
 * esta camada seria substituída por um driver de banco real
 * (PostgreSQL, MongoDB, etc.) sem impacto nas camadas de rota e
 * controller, graças à separação de responsabilidades (SoC).
 */

const fs = require('fs');
const path = require('path');

// Resolve o caminho absoluto do arquivo JSON de estado.
// O uso de path.resolve torna o módulo imune ao diretório
// a partir do qual o processo foi iniciado (cwd).
const DATA_FILE = path.resolve(__dirname, '..', '..', 'data', 'users.json');

/**
 * Lê o arquivo JSON do disco e devolve o estado atual.
 * Em caso de arquivo inexistente, inicializa com um estado vazio.
 */
function loadState() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    // Estado padrão (cold start) caso o arquivo não exista
    return { nextId: 1, users: [] };
  }
}

/**
 * Grava o estado atual no arquivo JSON do disco de forma
 * síncrona (writeFileSync), garantindo que a operação termine
 * antes da próxima requisição depender dos dados.
 */
function saveState(state) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

// Estado em memória — carregado uma única vez na inicialização
// do módulo e mantido em RAM durante toda a execução do servidor.
let state = loadState();

module.exports = {
  /**
   * Retorna a lista completa de usuários.
   */
  findAll() {
    return state.users;
  },

  /**
   * Busca um usuário pelo seu ID numérico.
   * Retorna `undefined` caso não exista.
   */
  findById(id) {
    return state.users.find((u) => u.id === Number(id));
  },

  /**
   * Retorna o índice (posição) do usuário no array em memória,
   * ou -1 caso o ID não exista. A busca por índice é o passo
   * fundamental para operações de atualização e remoção.
   */
  findIndex(id) {
    return state.users.findIndex((u) => u.id === Number(id));
  },

  /**
   * Gera um ID incremental único a partir do contador `nextId`
   * armazenado no estado. Após cada chamada, o contador é
   * incrementado e o estado é persistido em disco.
   */
  generateId() {
    const newId = state.nextId;
    state.nextId += 1;
    saveState(state);
    return newId;
  },

  /**
   * Insere um novo usuário no estado em memória e persiste
   * o array completo no arquivo JSON.
   */
  create(user) {
    const newUser = {
      id: this.generateId(),
      name: user.name,
      email: user.email,
    };
    state.users.push(newUser);
    saveState(state);
    return newUser;
  },

  /**
   * Atualiza um usuário existente, sobrescrevendo apenas os
   * campos recebidos (suporta tanto PUT quanto PATCH). Retorna
   * o usuário atualizado ou `null` se o ID não existir.
   */
  update(id, partial) {
    const index = this.findIndex(id);
    if (index === -1) return null;

    // Merge raso: preserva o `id` e sobrescreve o restante
    state.users[index] = { ...state.users[index], ...partial, id: Number(id) };
    saveState(state);
    return state.users[index];
  },

  /**
   * Remove um usuário pelo ID. Retorna `true` se a remoção
   * ocorreu e `false` caso o ID não tenha sido encontrado.
   */
  remove(id) {
    const index = this.findIndex(id);
    if (index === -1) return false;

    state.users.splice(index, 1);
    saveState(state);
    return true;
  },
};
