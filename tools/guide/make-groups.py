# -*- coding: utf-8 -*-
"""企画表（content-expansion/offerbox-guide/plan.tsv）から、slug の頭→対象名の表 groups.json を作る。
   py tools/guide/make-groups.py [plan.tsv]   … 企画表が変わったときだけ回す"""
import io, json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
plan = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', '..', '..', 'content-expansion', 'offerbox-guide', 'plan.tsv')
groups, angles = {}, []
for i, l in enumerate(io.open(plan, encoding='utf-8')):
    c = l.rstrip('\r\n').split('\t')
    if i == 0 or len(c) < 6:
        continue
    cat, ang, tgt, slug = c[1], c[2], c[3], c[4]
    if not slug.endswith('-' + ang):
        print('slug と切り口が合いません', slug, ang)
    pre = slug[:-len(ang) - 1]
    if pre in groups and groups[pre] != [cat, tgt]:
        print('対象名が割れています', pre, groups[pre], tgt)
    groups.setdefault(pre, [cat, tgt])
io.open(os.path.join(here, 'groups.json'), 'w', encoding='utf-8', newline='\n').write(
    json.dumps(groups, ensure_ascii=False, indent=0) + '\n')
print(len(groups), 'groups')
