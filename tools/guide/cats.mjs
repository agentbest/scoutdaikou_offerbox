// tools/guide/cats.mjs … 実務ガイド（/guide/）の9分類。build.mjs・check.mjs・tools/media/generate.mjs が使う。
export const GUIDE_NAME = '中小企業採用ラボ 実務ガイド';
export const CATS = [
  { key: 'job', name: '職種別', short: '職種', cta: 'base', by: '職種', note: '営業・施工管理・機械設計・ITエンジニア・介護など、採りたい職種ごとに、検索条件からオファー文、面談、内定承諾までを1問ずつ解説します。' },
  { key: 'fac', name: '学部・専攻別', short: '学部', cta: 'dr', by: '学部・専攻', note: '会いたい学生の学部・専攻から探せます。学びの中身と自社の仕事をどうつなげて伝えるかをまとめています。' },
  { key: 'exp', name: '学生の経験別', short: '経験', cta: 'dr', by: '経験', note: '部活動・留学・長期インターン・アルバイト・研究など、学生の経験をどう読み、何を聞くかをまとめています。' },
  { key: 'type', name: '学生の志向・状況別', short: '志向', cta: 'issue', by: '志向・状況', note: '地元志向、大手志向、公務員と迷っている、就活に出遅れたなど、学生の今の状況に合わせた向き合い方をまとめています。' },
  { key: 'month', name: '月別の運用', short: '月', cta: 'dr', by: '月', note: 'その月に学生の側で起きやすいことと、採用担当者が手をつけることを月ごとにまとめています。' },
  { key: 'co', name: '会社の状況別', short: '会社の状況', cta: 'base', by: '会社の状況', note: '初めて新卒を採る、人事が1人、家族経営、工業団地にあるなど、自社の状況から採用の進め方を探せます。' },
  { key: 'naibu', name: '社内を動かす', short: '社内', cta: 'issue', by: '相手', note: '社長・役員・管理職・先輩社員・面接官に、採用で何をどう頼むかをまとめています。' },
  { key: 'qa', name: '学生の質問への答え方', short: '学生の質問', cta: 'base', by: '', note: '残業・配属・給与など、面談で学生から出やすい質問に、数字がない場合も含めてどう答えるかをまとめています。' },
  { key: 'rei', name: '連絡の例文', short: '例文', cta: 'dr', by: '', note: '承認のお礼、面談の案内、見送り、内定など、学生への連絡にそのまま使える例文をまとめています。' },
];
export const CAT_BY_NAME = new Map(CATS.map((c) => [c.name, c]));
export const CAT_BY_KEY = new Map(CATS.map((c) => [c.key, c]));
