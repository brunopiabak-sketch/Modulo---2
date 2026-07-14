const pool = require('../../src/config/db');
const postsRepository = require('../../src/repositories/posts.repository');

beforeEach(async () => {
  await pool.query('DELETE FROM posts');
});

afterAll(async () => {
  await pool.end();
});

describe('posts.repository (integration com Postgres real)', () => {
  it('cria um post e permite busca-lo por id', async () => {
    const created = await postsRepository.create({
      title: 'Aula de Fracoes',
      content: 'Conteudo sobre fracoes',
      author: 'Prof. Ana',
    });

    expect(created.id).toBeDefined();

    const found = await postsRepository.findById(created.id);
    expect(found.title).toBe('Aula de Fracoes');
  });

  it('lista todos os posts da mais recente para a mais antiga', async () => {
    await postsRepository.create({ title: 'Primeiro', content: 'c1', author: 'a1' });
    await postsRepository.create({ title: 'Segundo', content: 'c2', author: 'a2' });

    const all = await postsRepository.findAll();

    expect(all).toHaveLength(2);
    expect(all[0].title).toBe('Segundo');
  });

  it('busca posts pelo termo no titulo ou no conteudo', async () => {
    await postsRepository.create({ title: 'Aula de Fracoes', content: 'nada aqui', author: 'a' });
    await postsRepository.create({ title: 'Aula de Geometria', content: 'fala sobre fracoes tambem', author: 'a' });
    await postsRepository.create({ title: 'Sem relacao', content: 'nada', author: 'a' });

    const results = await postsRepository.search('fracoes');

    expect(results).toHaveLength(2);
  });

  it('atualiza um post existente', async () => {
    const created = await postsRepository.create({ title: 'Original', content: 'c', author: 'a' });

    const updated = await postsRepository.update(created.id, {
      title: 'Editado',
      content: 'conteudo editado',
      author: 'a',
    });

    expect(updated.title).toBe('Editado');
    expect(updated.updated_at).not.toBe(created.updated_at);
  });

  it('retorna null ao tentar atualizar um post inexistente', async () => {
    const updated = await postsRepository.update(999999, {
      title: 'x',
      content: 'y',
      author: 'z',
    });

    expect(updated).toBeNull();
  });

  it('remove um post existente', async () => {
    const created = await postsRepository.create({ title: 'Para remover', content: 'c', author: 'a' });

    const removed = await postsRepository.remove(created.id);
    expect(removed).toBe(true);

    const found = await postsRepository.findById(created.id);
    expect(found).toBeNull();
  });

  it('retorna false ao tentar remover um post inexistente', async () => {
    const removed = await postsRepository.remove(999999);
    expect(removed).toBe(false);
  });
});
