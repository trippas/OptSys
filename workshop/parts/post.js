// Ø10 post in a Ø25 post holder: generic hardware with a printed M4 thumbscrew, drawn by src/scene.js
part('poste', {
  n: L('Post with holder', 'Post con portapost'),
  fam: 'structure',
  ord: 4,
  kw: 'post holder portaposte',
  P: [],
  d: {},
  at: () => ['m6'],
  root: 'post',
  post: () => [0, 0, 0],
  bare: 1,
  sk: () => [{ k: 'punta', kind: 'ptop', m: T(0, 0, 0), n: L('Top of the post', 'Punta del post') }],
});
