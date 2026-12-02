INSERT INTO users (name, email, password_hash)
VALUES (
  'Professora Demo',
  'professor@escola.com',
  'scrypt$c115951ebf818e457472a2e09fbdd8d2$b7f66b38deb30eb15a43dc0e1e17befd1a75551db45823aeff93768a9d6aad71e247232b36a02742bd2ccd8c06954cd7535e89978590ecced96cb1b71d0431e4'
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO posts (title, content, author, created_at, updated_at)
SELECT v.title, v.content, v.author, v.created_at, v.created_at
FROM (
  VALUES
    (
      'Frações equivalentes no dia a dia',
      E'Nesta aula vamos entender por que 1/2, 2/4 e 4/8 representam a mesma quantidade.\n\nUse uma pizza ou uma barra de chocolate para visualizar: dividir em mais pedaços não muda o quanto você come, só o tamanho de cada pedaço.\n\nAtividade: encontre três frações equivalentes a 3/5 e explique como chegou nelas.',
      'Prof. Ana Lima',
      NOW() - INTERVAL '6 days'
    ),
    (
      'O ciclo da água explicado',
      E'A água da Terra está sempre em movimento: evapora dos rios e oceanos, condensa formando nuvens e volta ao solo como chuva.\n\nEtapas principais: evaporação, condensação, precipitação e infiltração.\n\nPara casa: desenhe o ciclo da água e indique onde cada etapa acontece na sua cidade.',
      'Prof. Carlos Souza',
      NOW() - INTERVAL '4 days'
    ),
    (
      'Independência do Brasil: além do grito',
      E'O 7 de setembro de 1822 é a data simbólica, mas a independência foi um processo longo, com conflitos em várias províncias que duraram até 1824.\n\nVamos discutir o papel da Bahia, do Maranhão e do Pará nesse processo e por que a data de 2 de julho é feriado na Bahia.',
      'Profa. Beatriz Rocha',
      NOW() - INTERVAL '3 days'
    ),
    (
      'Como escrever um bom parágrafo dissertativo',
      E'Um parágrafo dissertativo tem três partes: tópico frasal (a ideia principal), desenvolvimento (argumentos e exemplos) e conclusão.\n\nDica: comece cada parágrafo com uma frase que, sozinha, já resuma o que você vai defender.\n\nExercício: reescreva o parágrafo do texto de apoio aplicando essa estrutura.',
      'Prof. Ana Lima',
      NOW() - INTERVAL '2 days'
    ),
    (
      'Biomas brasileiros: Cerrado',
      E'O Cerrado é o segundo maior bioma do Brasil e é conhecido como a "caixa-d''água" do país, pois abriga nascentes de grandes bacias hidrográficas.\n\nVamos conhecer sua vegetação adaptada ao fogo e à seca, e discutir os impactos do desmatamento.',
      'Prof. Carlos Souza',
      NOW() - INTERVAL '1 day'
    )
) AS v(title, content, author, created_at)
WHERE NOT EXISTS (SELECT 1 FROM posts);

INSERT INTO comments (post_id, author, content, created_at)
SELECT p.id, c.author, c.content, c.created_at
FROM (
  VALUES
    ('Frações equivalentes no dia a dia', 'Lucas (7º ano)', 'A explicação da pizza ajudou muito, obrigado!', NOW() - INTERVAL '5 days'),
    ('Frações equivalentes no dia a dia', 'Marina (7º ano)', 'Encontrei 6/10, 9/15 e 12/20 para 3/5.', NOW() - INTERVAL '5 days' + INTERVAL '2 hours'),
    ('O ciclo da água explicado', 'Pedro (6º ano)', 'Professor, a neblina também faz parte da condensação?', NOW() - INTERVAL '3 days')
) AS c(post_title, author, content, created_at)
JOIN posts p ON p.title = c.post_title
WHERE NOT EXISTS (SELECT 1 FROM comments);
