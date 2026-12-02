jest.mock('../src/repositories/posts.repository');

const request = require('supertest');
const app = require('../src/app');
const postsRepository = require('../src/repositories/posts.repository');
const { signToken } = require('../src/services/token.service');

const token = signToken({ id: 1, name: 'Prof. Ana', email: 'ana@escola.com' });
const auth = { Authorization: `Bearer ${token}` };

const samplePost = {
  id: 1,
  title: 'Aula de Matematica',
  content: 'Conteudo sobre fracoes',
  author: 'Prof. Ana',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

afterEach(() => {
  jest.clearAllMocks();
});

describe('GET /posts', () => {
  it('retorna a lista de posts', async () => {
    postsRepository.findAll.mockResolvedValue([samplePost]);

    const res = await request(app).get('/posts');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([samplePost]);
  });
});

describe('GET /posts/search', () => {
  it('retorna 400 quando o termo de busca nao e informado', async () => {
    const res = await request(app).get('/posts/search');

    expect(res.status).toBe(400);
    expect(postsRepository.search).not.toHaveBeenCalled();
  });

  it('retorna os posts que contem o termo buscado', async () => {
    postsRepository.search.mockResolvedValue([samplePost]);

    const res = await request(app).get('/posts/search').query({ q: 'fracoes' });

    expect(res.status).toBe(200);
    expect(postsRepository.search).toHaveBeenCalledWith('fracoes');
    expect(res.body).toEqual([samplePost]);
  });
});

describe('GET /posts/:id', () => {
  it('retorna o post quando encontrado', async () => {
    postsRepository.findById.mockResolvedValue(samplePost);

    const res = await request(app).get('/posts/1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(samplePost);
  });

  it('retorna 404 quando o post nao existe', async () => {
    postsRepository.findById.mockResolvedValue(null);

    const res = await request(app).get('/posts/999');

    expect(res.status).toBe(404);
  });
});

describe('POST /posts', () => {
  it('cria um post com sucesso', async () => {
    postsRepository.create.mockResolvedValue(samplePost);

    const res = await request(app).post('/posts').set(auth).send({
      title: samplePost.title,
      content: samplePost.content,
      author: samplePost.author,
    });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(samplePost);
  });

  it('retorna 401 sem token', async () => {
    const res = await request(app).post('/posts').send({
      title: samplePost.title,
      content: samplePost.content,
      author: samplePost.author,
    });

    expect(res.status).toBe(401);
    expect(postsRepository.create).not.toHaveBeenCalled();
  });

  it('retorna 400 quando faltam campos obrigatorios', async () => {
    const res = await request(app).post('/posts').set(auth).send({ title: 'Sem conteudo' });

    expect(res.status).toBe(400);
    expect(postsRepository.create).not.toHaveBeenCalled();
  });
});

describe('PUT /posts/:id', () => {
  it('atualiza um post existente', async () => {
    const updated = { ...samplePost, title: 'Titulo atualizado' };
    postsRepository.update.mockResolvedValue(updated);

    const res = await request(app).put('/posts/1').set(auth).send({
      title: updated.title,
      content: samplePost.content,
      author: samplePost.author,
    });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updated);
  });

  it('retorna 404 quando o post a ser atualizado nao existe', async () => {
    postsRepository.update.mockResolvedValue(null);

    const res = await request(app).put('/posts/999').set(auth).send({
      title: 'x',
      content: 'y',
      author: 'z',
    });

    expect(res.status).toBe(404);
  });

  it('retorna 400 quando faltam campos obrigatorios', async () => {
    const res = await request(app).put('/posts/1').set(auth).send({ title: 'Sem conteudo' });

    expect(res.status).toBe(400);
    expect(postsRepository.update).not.toHaveBeenCalled();
  });
});

describe('DELETE /posts/:id', () => {
  it('remove um post existente', async () => {
    postsRepository.remove.mockResolvedValue(true);

    const res = await request(app).delete('/posts/1').set(auth);

    expect(res.status).toBe(204);
  });

  it('retorna 404 quando o post a ser removido nao existe', async () => {
    postsRepository.remove.mockResolvedValue(false);

    const res = await request(app).delete('/posts/999').set(auth);

    expect(res.status).toBe(404);
  });
});
