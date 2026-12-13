const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = require('../server');
const UsuarioModel = require('../models/UsuarioModel');
const AuthModel = require('../models/AuthModel');
const { classificarPercentual } = require('../utils/classificacao');

const JWT_SECRET = process.env.JWT_SECRET || 'sensus_dev_secret';

function gerarTokenTeste(payload = {}, opcoes = {}) {
  return jwt.sign(
    {
      id: 1,
      empresa_id: 10,
      nome: 'Usuário Teste',
      email: 'teste@sensus5s.com',
      perfil: 'administrador',
      ...payload,
    },
    JWT_SECRET,
    { expiresIn: '1h', ...opcoes }
  );
}

describe('Segurança, Controle de Acesso e Validação de Entradas (Sensus 5S)', () => {
  afterEach((t) => {
    t.mock.restoreAll();
  });

  // 1. AUTENTICAÇÃO JWT (CT01 a CT04)

  it('CT01 - Deve recusar requisição a rota protegida sem token (HTTP 401)', async () => {
    const res = await request(app).get('/api/setores');
    assert.equal(res.status, 401);
  });

  it('CT02 - Deve recusar requisição com token malformado (HTTP 401)', async () => {
    const res = await request(app)
      .get('/api/setores')
      .set('Authorization', 'Bearer token.malformado.invalido');
    assert.equal(res.status, 401);
  });

  it('CT03 - Deve recusar requisição com token expirado (HTTP 401)', async () => {
    const tokenExpirado = gerarTokenTeste({}, { expiresIn: '-10s' });
    const res = await request(app)
      .get('/api/setores')
      .set('Authorization', `Bearer ${tokenExpirado}`);
    assert.equal(res.status, 401);
  });

  it('CT04 - Deve recusar requisição com token assinado com outro segredo (HTTP 401)', async () => {
    const tokenOutroSegredo = jwt.sign(
      { id: 1, empresa_id: 10, perfil: 'administrador' },
      'segredo_totalmente_diferente',
      { expiresIn: '1h' }
    );
    const res = await request(app)
      .get('/api/setores')
      .set('Authorization', `Bearer ${tokenOutroSegredo}`);
    assert.equal(res.status, 401);
  });

  // 2. CONTROLE DE ACESSO BASEADO EM PERFIL / RBAC (CT05 a CT08)

  it('CT05 - Deve bloquear auditor ao tentar cadastrar usuário (HTTP 403)', async () => {
    const tokenAuditor = gerarTokenTeste({ id: 2, perfil: 'auditor' });
    const res = await request(app)
      .post('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAuditor}`)
      .send({
        nome: 'Novo Usuário',
        email: 'novo@empresa.com',
        senha: 'SenhaForte123',
        perfil: 'auditor',
      });
    assert.equal(res.status, 403);
  });

  it('CT06 - Deve bloquear auditor ao tentar criar setor (HTTP 403)', async () => {
    const tokenAuditor = gerarTokenTeste({ id: 2, perfil: 'auditor' });
    const res = await request(app)
      .post('/api/setores')
      .set('Authorization', `Bearer ${tokenAuditor}`)
      .send({ nome: 'Almoxarifado Central' });
    assert.equal(res.status, 403);
  });

  it('CT07 - Deve bloquear auditor ao tentar excluir setor definitivamente (HTTP 403)', async () => {
    const tokenAuditor = gerarTokenTeste({ id: 2, perfil: 'auditor' });
    const res = await request(app)
      .delete('/api/setores/1/definitivo')
      .set('Authorization', `Bearer ${tokenAuditor}`);
    assert.equal(res.status, 403);
  });

  it('CT08 - Deve bloquear auditor ao tentar acessar a configuração inicial da empresa (HTTP 403)', async () => {
    const tokenAuditor = gerarTokenTeste({ id: 2, perfil: 'auditor' });
    const res = await request(app)
      .get('/api/onboarding')
      .set('Authorization', `Bearer ${tokenAuditor}`);
    assert.equal(res.status, 403);
  });

  
  // 3. VALIDAÇÃO DE ENTRADAS E UPLOAD DE ARQUIVOS (CT09 a CT14)

  it('CT09 - Deve rejeitar cadastro de usuário com e-mail inválido (HTTP 400)', async () => {
    const tokenAdmin = gerarTokenTeste({ perfil: 'administrador' });
    const res = await request(app)
      .post('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nome: 'Usuário E-mail Inválido',
        email: 'email-sem-arroba.com',
        senha: 'SenhaForte123',
        perfil: 'auditor',
      });
    assert.equal(res.status, 400);
  });

  it('CT10 - Deve rejeitar cadastro de usuário com senha de 7 caracteres (HTTP 400)', async () => {
    const tokenAdmin = gerarTokenTeste({ perfil: 'administrador' });
    const res = await request(app)
      .post('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nome: 'Usuário Senha Curta',
        email: 'valido@empresa.com',
        senha: '1234567',
        perfil: 'auditor',
      });
    assert.equal(res.status, 400);
  });

  it('CT11 - Deve rejeitar cadastro de usuário com perfil inexistente (HTTP 400)', async () => {
    const tokenAdmin = gerarTokenTeste({ perfil: 'administrador' });
    const res = await request(app)
      .post('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nome: 'Usuário Perfil Inválido',
        email: 'perfil@empresa.com',
        senha: 'SenhaForte123',
        perfil: 'superadmin_inexistente',
      });
    assert.equal(res.status, 400);
  });

  it('CT12 - Deve rejeitar cadastro de empresa sem campos obrigatórios (HTTP 400)', async () => {
    const tokenAdmin = gerarTokenTeste({ perfil: 'administrador' });
    const res = await request(app)
      .post('/api/empresas')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ cnpj: '00.000.000/0001-00' });
    assert.equal(res.status, 400);
  });

  it('CT13 - Deve rejeitar envio de evidência com extensão .exe (HTTP 400)', async () => {
    const tokenAuditor = gerarTokenTeste({ id: 2, perfil: 'auditor' });
    const res = await request(app)
      .post('/api/evidencias/auditorias/1')
      .set('Authorization', `Bearer ${tokenAuditor}`)
      .attach('arquivo', Buffer.from('MZ fake executable content'), {
        filename: 'malicioso.exe',
        contentType: 'application/x-msdownload',
      });
    assert.equal(res.status, 400);
  });

  it('CT14 - Deve rejeitar envio de evidência com mais de 10 MB (HTTP 413)', async () => {
    const tokenAuditor = gerarTokenTeste({ id: 2, perfil: 'auditor' });
    const bufferMaiorQue10MB = Buffer.alloc(10 * 1024 * 1024 + 1024, 'a');
    const res = await request(app)
      .post('/api/evidencias/auditorias/1')
      .set('Authorization', `Bearer ${tokenAuditor}`)
      .attach('arquivo', bufferMaiorQue10MB, {
        filename: 'evidencia_grande.jpg',
        contentType: 'image/jpeg',
      });
    assert.equal(res.status, 413);
  });

  // 4. CASOS DE SUCESSO E CREDENCIAIS COM DUBLÊS DE PERSISTÊNCIA (CT15 a CT17)

  it('CT15 - Deve cadastrar usuário válido (HTTP 201) gravando senha apenas como hash bcrypt', async (t) => {
    let dadosPersistidos = null;

    t.mock.method(UsuarioModel, 'criar', async (dados) => {
      dadosPersistidos = dados;
      return {
        id: 99,
        empresa_id: dados.empresa_id,
        nome: dados.nome,
        email: dados.email,
        perfil: dados.perfil,
        ativo: 1,
      };
    });

    const tokenAdmin = gerarTokenTeste({ perfil: 'administrador' });
    const senhaPlana = 'SenhaSegura@2026';

    const res = await request(app)
      .post('/api/usuarios')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        nome: 'Auditor Válido',
        email: 'auditor.valido@empresa.com',
        senha: senhaPlana,
        perfil: 'auditor',
      });

    assert.equal(res.status, 201);
    assert.ok(dadosPersistidos, 'A função de persistência UsuarioModel.criar deveria ter sido chamada');
    assert.notEqual(dadosPersistidos.senhaHash, senhaPlana);
    assert.match(dadosPersistidos.senhaHash, /^\$2[aby]\$/);
    assert.equal(await bcrypt.compare(senhaPlana, dadosPersistidos.senhaHash), true);
  });

  it('CT16 - Deve recusar login com senha incorreta (HTTP 401)', async (t) => {
    const hashReal = await bcrypt.hash('SenhaCorreta123', 10);

    t.mock.method(AuthModel, 'buscarPorEmail', async () => ({
      id: 1,
      empresa_id: 10,
      nome: 'Admin Teste',
      email: 'admin@empresa.com',
      senha: hashReal,
      perfil: 'administrador',
      ativo: 1,
    }));

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@empresa.com',
        senha: 'SenhaErrada999',
      });

    assert.equal(res.status, 401);
  });

  it('CT17 - Deve autenticar login com senha correta (HTTP 200), retornar token com expiração e omitir senha', async (t) => {
    const senhaCorreta = 'SenhaCorreta123';
    const hashReal = await bcrypt.hash(senhaCorreta, 10);

    t.mock.method(AuthModel, 'buscarPorEmail', async () => ({
      id: 1,
      empresa_id: 10,
      nome: 'Admin Teste',
      email: 'admin@empresa.com',
      senha: hashReal,
      perfil: 'administrador',
      ativo: 1,
    }));

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@empresa.com',
        senha: senhaCorreta,
      });

    assert.equal(res.status, 200);
    assert.ok(res.body.token, 'Deveria retornar um token JWT');
    assert.equal(res.body.usuario.senha, undefined, 'A resposta não deve conter o campo senha');

    const decoded = jwt.decode(res.body.token);
    assert.ok(decoded.exp, 'O token JWT deve possuir claim de expiração (exp)');
    assert.ok(decoded.exp > decoded.iat, 'A expiração deve ser posterior à emissão');
  });

  // 5. REGRA DE NEGÓCIO: CLASSIFICAÇÃO DE DESEMPENHO 5S (CT18)

  it('CT18 - Deve classificar corretamente os percentuais limítrofes de desempenho 5S', () => {
    const entradas = [20, 49.99, 50, 69.99, 70, 84.99, 85, 100];
    const esperados = [
      'critico',
      'critico',
      'atencao',
      'atencao',
      'regular',
      'regular',
      'excelente',
      'excelente',
    ];

    const obtidos = entradas.map((valor) => classificarPercentual(valor));
    assert.deepEqual(obtidos, esperados);
  });
});