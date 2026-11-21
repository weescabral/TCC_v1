-- Sensus 5S - Responsável obrigatório por setor e autoria correta das auditorias
-- Execute UMA vez no banco Railway, após revisar o pré-check abaixo.
-- Esta migration NÃO atribui responsáveis automaticamente: isso evita designar
-- um usuário incorreto. Primeiro atribua um administrador/auditor a cada setor.

-- 1) Verifique setores sem responsável ou com usuário inválido/inativo/de outra empresa.
SELECT s.id, s.nome, s.empresa_id, s.auditor_id,
       u.nome AS auditor_atual, u.perfil, u.ativo
FROM setores s
LEFT JOIN usuarios u ON u.id = s.auditor_id
WHERE s.auditor_id IS NULL
   OR u.id IS NULL
   OR u.empresa_id <> s.empresa_id
   OR u.ativo <> 1
   OR u.perfil NOT IN ('auditor', 'administrador');

-- Se a consulta acima retornar linhas, corrija a atribuição de cada setor na
-- aplicação (edite o setor e selecione um auditor ativo ou o próprio administrador).
-- Só prossiga quando a consulta não retornar registros.

-- 2) Formaliza a relação: cada setor deve ter exatamente um usuário responsável.
ALTER TABLE setores
  MODIFY COLUMN auditor_id INT NOT NULL;

ALTER TABLE setores
  ADD INDEX idx_setores_auditor (auditor_id);

ALTER TABLE setores
  ADD CONSTRAINT fk_setores_auditor
  FOREIGN KEY (auditor_id) REFERENCES usuarios(id)
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- 3) Auditorias.usuario_id já referencia quem executou a auditoria.
-- Nenhuma alteração estrutural é necessária nessa coluna.
-- O backend corrigido grava o ID do usuário autenticado, não setores.auditor_id.
