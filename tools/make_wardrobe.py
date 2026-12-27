"""Writes wardrobe.json: what the app knows about each piece. python3 tools/make_wardrobe.py CUTOUTS_FOLDER

Columns: id, name, brand, kind, colour, pattern, pattern strength 0-3, dressiness 1-10, warmth (clo), fit, extra.
A capital first letter that must stay inside a sentence is marked with ^ at the start of the name.
"""
import json, os, sys

SRC = sys.argv[1]
WEB = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'web')
T = [
    # polos
    ('p01', 'Black polo', '', 'polo', 'black', 'plain', 0, 4.5, .10, 'right'),
    ('p02', 'Oatmeal polo', '', 'polo', 'cream', 'plain', 0, 4.5, .10, 'right'),
    ('p03', 'Charcoal diamond polo', '', 'polo', 'charcoal', 'print', 1, 4.5, .10, 'loose'),
    ('p04', 'Navy tipped polo', '', 'polo', 'navy', 'plain', 0, 4.7, .10, 'loose'),
    ('p05', 'Light grey slub polo', '', 'polo', 'lightgrey', 'plain', 0, 4.2, .09, 'right'),
    ('p06', '^Rainforest blue polo', 'Rainforest', 'polo', 'midblue', 'plain', 0, 4.3, .10, 'right'),
    ('p07', '^Orn black polo', 'Orn', 'polo', 'black', 'plain', 0, 4.0, .12, 'right'),
    ('p08', '^Calvin Klein blue polo', 'Calvin Klein', 'polo', 'midblue', 'plain', 0, 4.6, .10, 'snug'),
    ('p09', 'Burgundy knit polo', '', 'polo', 'burgundy', 'plain', 0, 5.2, .14, 'snug'),
    ('p10', 'Pink tipped polo', '', 'polo', 'pink', 'plain', 0, 4.5, .10, 'right'),
    ('p11', 'Navy long sleeve polo', '', 'polo', 'navy', 'plain', 0, 4.8, .16, 'right', {'long': 1}),
    # tees
    ('t01', 'Royal blue tee', '', 'tee', 'royal', 'plain', 0, 3.0, .08, 'right'),
    ('t02', '^Khabib tee', '', 'tee', 'black', 'graphic', 1, 2.4, .08, 'right'),
    ('t03', 'Black tee', '', 'tee', 'black', 'plain', 0, 3.2, .08, 'right'),
    ('t04', 'White camo adidas tee', 'adidas', 'tee', 'white', 'graphic', 2, 2.2, .08, 'right'),
    ('t05', 'Black Top Gun tee', '', 'tee', 'black', 'graphic', 3, 2.0, .08, 'right'),
    ('t06', 'Green tee', '', 'tee', 'green', 'plain', 0, 3.0, .08, 'right'),
    ('t07', 'Black anime tee', '', 'tee', 'black', 'graphic', 2, 2.0, .08, 'right'),
    ('t08', 'White Top Gun tee', '', 'tee', 'white', 'graphic', 2, 2.0, .08, 'right'),
    # shirts
    ('s01', 'Blue gingham shirt', 'Charcoal', 'shirt', 'lightblue', 'check', 1, 5.6, .15, 'right', {'long': 1}),
    ('s02', 'Blue chambray shirt', 'Arizona', 'shirt', 'midblue', 'plain', 0, 4.8, .16, 'loose', {'long': 1, 'denim': 1}),
    ('s03', 'Navy check shirt', 'Club Room', 'shirt', 'navy', 'check', 2, 4.8, .16, 'right', {'long': 1}),
    ('s04', 'Navy star print shirt', '', 'shirt', 'navy', 'print', 1, 5.2, .15, 'right', {'long': 1}),
    ('s05', 'Grey check shirt', 'Timberland', 'shirt', 'beige', 'check', 1, 4.8, .16, 'right', {'long': 1}),
    ('s06', 'Grey windowpane shirt', 'Van Heusen', 'shirt', 'grey', 'check', 1, 5.6, .15, 'right', {'long': 1}),
    ('s07', 'Charcoal melange shirt', 'St Johns Bay', 'shirt', 'charcoal', 'plain', 0, 5.2, .17, 'right', {'long': 1}),
    ('s08', 'Light grey twill shirt', 'Marks and Spencer', 'shirt', 'lightgrey', 'plain', 0, 6.2, .15, 'right', {'long': 1}),
    ('s09', 'Blue and white gingham shirt', 'Sonoma', 'shirt', 'royal', 'check', 2, 5.0, .15, 'right', {'long': 1}),
    ('s10', 'Burgundy grid shirt', 'Chaps', 'shirt', 'burgundy', 'check', 1, 5.3, .15, 'right', {'long': 1}),
    ('s11', 'Red check shirt', 'Chase Up', 'shirt', 'red', 'check', 1, 5.0, .15, 'right', {'long': 1}),
    ('s12', 'Royal blue elbow patch shirt', 'Charcoal', 'shirt', 'royal', 'plain', 0, 5.0, .15, 'right', {'long': 1}),
    ('s13', 'Red stripe shirt', 'Nautica', 'shirt', 'pink', 'stripe', 1, 5.2, .15, 'right', {'long': 1}),
    ('s14', 'Rust stripe shirt', 'Jack and Jones', 'shirt', 'rust', 'stripe', 3, 3.6, .10, 'right', {'loud': 1}),
    ('s15', 'Plum check shirt', 'Arrow', 'shirt', 'plum', 'check', 1, 4.6, .10, 'right'),
    ('s16', 'Navy micro gingham shirt', 'Tallia', 'shirt', 'midblue', 'check', 1, 6.0, .15, 'right', {'long': 1}),
    ('s17', 'Maroon check shirt', '', 'shirt', 'burgundy', 'check', 2, 5.0, .15, 'right', {'long': 1}),
    ('s18', 'Peach shirt', 'Croft and Barrow', 'shirt', 'peach', 'plain', 0, 4.8, .10, 'right'),
    ('s19', 'Blue check shirt', 'Dockers', 'shirt', 'midblue', 'check', 2, 4.4, .10, 'right'),
    ('s20', 'White shirt', 'Marks and Spencer', 'shirt', 'white', 'plain', 0, 7.0, .14, 'right', {'long': 1}),
    ('s21', '^Uniworth black shirt', 'Uniworth', 'shirt', 'black', 'plain', 0, 6.4, .15, 'right', {'long': 1}),
    ('s22', 'Charcoal and maroon stripe shirt', 'Marks and Spencer', 'shirt', 'charcoal', 'stripe', 1, 6.0, .15, 'right', {'long': 1}),
    ('s23', 'Plum shirt', 'Moss Esq', 'shirt', 'plum', 'plain', 0, 6.2, .15, 'right', {'long': 1}),
    ('s24', 'Blue mini gingham shirt', 'Marks and Spencer', 'shirt', 'lightblue', 'check', 1, 6.2, .15, 'right', {'long': 1}),
    ('s25', 'Blue twill shirt', 'Moss Esq', 'shirt', 'midblue', 'plain', 0, 6.3, .15, 'right', {'long': 1}),
    ('s26', '^Ciro Citterio white shirt', 'Ciro Citterio', 'shirt', 'white', 'plain', 0, 6.9, .14, 'snug', {'long': 1}),
    ('s27', '^Uniworth white shirt', 'Uniworth', 'shirt', 'white', 'plain', 0, 7.0, .14, 'right', {'long': 1}),
    ('s28', '^Debenhams black shirt', 'Debenhams', 'shirt', 'black', 'plain', 0, 6.5, .15, 'right', {'long': 1}),
    ('s29', 'White easy-iron shirt', 'Marks and Spencer', 'shirt', 'white', 'plain', 0, 7.0, .14, 'right', {'long': 1}),
    ('s30', 'Blue and white stripe shirt', 'Marks and Spencer', 'shirt', 'lightblue', 'stripe', 1, 7.2, .15, 'right', {'long': 1}),
    # scarves
    ('x01', 'Maroon scarf', 'Polo Ralph Lauren', 'scarf', 'burgundy', 'plain', 0, 5.5, .12, 'right'),
    ('x02', 'Black and white check scarf', '', 'scarf', 'black', 'check', 2, 4.8, .12, 'right'),
    ('x03', 'Charcoal scarf', 'Daniel Hechter', 'scarf', 'charcoal', 'plain', 0, 6, .12, 'right'),
    # layers
    ('j01', 'Light grey hooded jacket', '', 'jacket', 'lightgrey', 'plain', 0, 3.4, .30, 'right', {'rain': 1, 'hood': 1}),
    ('j02', 'Navy rain jacket', 'Dunnes', 'jacket', 'navy', 'plain', 0, 3.4, .24, 'right', {'rain': 2, 'hood': 1}),
    ('j03', 'Blue linen blazer', 'Marks and Spencer', 'blazer', 'midblue', 'plain', 0, 6.4, .22, 'right', {'linen': 1}),
    ('j04', 'Navy wool blazer', 'Skopes', 'blazer', 'navy', 'plain', 0, 6.9, .34, 'right'),
    ('j05', 'Grey houndstooth blazer', 'Stafford', 'blazer', 'grey', 'check', 1, 6.3, .34, 'right'),
    ('j06', 'Charcoal tweed blazer', '', 'blazer', 'charcoal', 'plain', 0, 6.2, .42, 'right'),
    ('j07', 'Stone linen blazer', 'Marks and Spencer', 'blazer', 'beige', 'plain', 0, 6.3, .22, 'right', {'linen': 1}),
    ('w01', 'Black waistcoat', '', 'waistcoat', 'black', 'plain', 0, 7.0, .16, 'right'),
    ('h01', 'Navy zip hoodie', '', 'hoodie', 'navy', 'plain', 0, 3.0, .34, 'right', {'zip': 1}),
    ('j08', 'Maroon track jacket', '', 'jacket', 'burgundy', 'plain', 0, 2.3, .26, 'right', {'sport': 1, 'loud': 1}),
    ('j09', 'Olive bomber jacket', '', 'jacket', 'olive', 'plain', 0, 4.3, .30, 'right'),
    ('j10', 'Dark olive bomber', 'Cougar', 'jacket', 'olive', 'plain', 0, 3.3, .36, 'right', {'rough': 1}),
    ('j11', 'Brown fleece-lined jacket', 'Wanlisidun', 'jacket', 'brown', 'plain', 0, 3.6, .55, 'right', {'rough': 1}),
    ('j12', 'Maroon reversible jacket', '', 'jacket', 'burgundy', 'plain', 0, 3.7, .34, 'right', {'side': 'j13'}),
    ('j13', 'Navy reversible jacket', '', 'jacket', 'navy', 'plain', 0, 4.3, .34, 'right', {'side': 'j12', 'same': 'j12'}),
    ('j14', 'Olive quilted bomber', 'G-Star Raw', 'jacket', 'olive', 'plain', 0, 3.9, .46, 'right'),
    ('j15', 'Navy quilted jacket', 'Polo Ralph Lauren', 'jacket', 'navy', 'plain', 0, 5.0, .42, 'right'),
    ('j16', 'Desert camo jacket', '', 'jacket', 'beige', 'print', 3, 2.6, .50, 'right', {'loud': 1}),
    ('j17', 'Maroon and black puffer', 'Cougar', 'jacket', 'burgundy', 'plain', 0, 3.4, .62, 'right', {'hood': 1, 'loud': 1}),
    ('k01', 'Navy stripe sweater', 'Cedarwood State', 'sweater', 'navy', 'stripe', 2, 4.3, .28, 'right'),
    ('k02', 'Navy basket weave sweater', 'LC Waikiki', 'sweater', 'navy', 'plain', 0, 4.9, .30, 'right'),
    ('k03', 'Light grey sweater', 'Basic House', 'sweater', 'lightgrey', 'plain', 0, 5.1, .27, 'right'),
    ('k04', 'Mustard sweatshirt', 'Splash', 'sweater', 'mustard', 'plain', 0, 3.9, .30, 'right', {'over': 'tee', 'sweatshirt': 1}),
    ('k05', 'Grey button-neck sweater', 'Randist', 'sweater', 'charcoal', 'plain', 0, 4.5, .34, 'right', {'over': 'tee'}),
    ('k06', 'Maroon V-neck sweater', 'Marks and Spencer', 'sweater', 'burgundy', 'plain', 0, 5.4, .25, 'right', {'over': 'shirt'}),
    ('k07', 'Navy crew neck sweater', 'LC Waikiki', 'sweater', 'navy', 'plain', 0, 5.3, .25, 'right'),
    ('k08', 'Marl cable knit sweater', 'LCW Casual', 'sweater', 'grey', 'plain', 0, 4.6, .42, 'right'),
    ('k09', 'Burgundy sweater with navy shoulders', 'LC Waikiki', 'sweater', 'burgundy', 'plain', 0, 4.9, .29, 'right'),
    ('k10', 'Grey and navy block stripe sweater', 'LC Waikiki', 'sweater', 'lightgrey', 'stripe', 2, 4.5, .28, 'right'),
    ('k11', 'Grey sweater with navy stripes', 'Splash', 'sweater', 'grey', 'stripe', 1, 4.8, .26, 'right'),
    ('k12', 'Off-white textured sweater', 'LCW Casual', 'sweater', 'cream', 'plain', 0, 5.0, .29, 'right'),
    ('k13', 'Navy raglan sweatshirt', 'Engine', 'sweater', 'navy', 'plain', 0, 3.9, .31, 'right', {'over': 'tee', 'sweatshirt': 1}),
    ('k14', 'Chunky blue marl sweater', 'LCW Casual', 'sweater', 'navy', 'stripe', 2, 4.4, .44, 'right'),
    ('k15', 'Navy lambswool sweater', 'Marks and Spencer', 'sweater', 'navy', 'plain', 0, 5.5, .31, 'right'),
    ('k16', 'Olive sweatshirt with yellow stripe', 'Engine', 'sweater', 'olive', 'stripe', 1, 3.6, .28, 'right', {'over': 'tee', 'sweatshirt': 1}),
    ('h02', 'White Leclerc hoodie', 'Daigen', 'hoodie', 'white', 'graphic', 3, 2.2, .34, 'right', {'loud': 1}),
    ('h03', 'Grey print hoodie', 'Jack and Jones', 'hoodie', 'lightgrey', 'graphic', 1, 2.8, .34, 'right'),
    ('h04', 'Grey hoodie with green hood', 'H&M', 'hoodie', 'lightgrey', 'graphic', 1, 2.8, .35, 'right'),
    ('h05', 'Blue logo hoodie', 'Under Armour', 'hoodie', 'navy', 'graphic', 2, 2.3, .34, 'loose', {'loud': 1, 'gym': 1}),
    ('h06', 'Blue logo hoodie', 'adidas', 'hoodie', 'midblue', 'graphic', 2, 2.3, .32, 'right', {'loud': 1, 'gym': 1}),
    ('h07', 'Navy and grey hoodie', 'H&M', 'hoodie', 'navy', 'plain', 0, 3.1, .35, 'right', {'lab': [24, 6, -20]}),
    ('h08', 'Teal and black hoodie', 'Under Armour', 'hoodie', 'teal', 'graphic', 1, 2.3, .34, 'loose', {'loud': 1, 'gym': 1}),
    ('c01', 'Grey check coat', 'Candidman', 'coat', 'grey', 'check', 1, 6.2, .58, 'right'),
    ('c02', 'Charcoal cashmere coat', 'Facis', 'coat', 'charcoal', 'plain', 0, 7.2, .66, 'right'),
    ('c03', 'Navy wool coat', 'Lyle and Scott', 'coat', 'navy', 'plain', 0, 6.2, .60, 'right'),
    # bottoms
    ('u01', 'Grey suit', 'Marks and Spencer', 'suit', 'grey', 'plain', 0, 8.0, .48, 'right'),
    ('u02', 'Charcoal suit', '', 'suit', 'charcoal', 'plain', 0, 8.2, .56, 'right'),
    ('b01', 'Grey jeans', 'Diesel', 'jeans', 'greydenim', 'plain', 0, 4.2, .28, 'right'),
    ('b02', 'Sage green cargos', '', 'cargo', 'olive', 'plain', 0, 3.2, .24, 'loose', {'easy': 1}),
    ('b03', 'Charcoal trousers', 'Weatherproof', 'chino', 'charcoal', 'plain', 0, 5.6, .25, 'right'),
    ('b04', 'Navy trousers', 'English Laundry', 'chino', 'navy', 'plain', 0, 5.4, .24, 'right'),
    ('b05', 'Olive brown chinos', 'American Eagle', 'chino', 'olive', 'plain', 0, 4.4, .24, 'right', {'cond': 'rough'}),
    ('b06', 'Dark blue jeans', 'BOSS', 'jeans', 'indigo', 'plain', 0, 4.6, .28, 'right'),
    ('b07', 'Light blue jeans', 'BOSS', 'jeans', 'midblue', 'plain', 0, 3.6, .28, 'right'),
    ('b08', 'Navy cargos', '', 'cargo', 'navy', 'plain', 0, 3.2, .24, 'loose', {'easy': 1}),
    ('b09', 'Stone chinos', 'Fila', 'chino', 'beige', 'plain', 0, 5.2, .22, 'right'),
    ('b10', 'Mid blue jeans', 'Normal Denim', 'jeans', 'midblue', 'plain', 0, 4.0, .28, 'right'),
    ('b11', 'Black trousers', '', 'chino', 'black', 'plain', 0, 5.6, .25, 'right'),
    ('b12', 'Dark navy trousers', 'English Laundry', 'chino', 'navy', 'plain', 0, 5.5, .24, 'loose'),
    ('b13', 'Navy dress trousers', '', 'dress', 'navy', 'plain', 0, 7.0, .24, 'right'),
    ('b14', 'Grey dress trousers', 'Next Tailoring', 'dress', 'grey', 'plain', 0, 6.8, .24, 'right'),
    ('b16', 'Beige dress trousers', '', 'dress', 'beige', 'plain', 0, 6.3, .23, 'right'),
    ('b17', 'Light stone chinos', 'Alesbury', 'chino', 'beige', 'plain', 0, 5.2, .22, 'right'),
    ('b18', 'Slate dress trousers', '', 'dress', 'charcoal', 'plain', 0, 6.7, .23, 'right'),
    ('b19', 'Grey pleated trousers', 'Jack Reid', 'dress', 'grey', 'plain', 0, 6.6, .24, 'right'),
    ('b20', 'Navy pleated trousers', 'Marks and Spencer', 'dress', 'navy', 'plain', 0, 6.8, .25, 'right'),
    ('b21', 'Charcoal check trousers', 'Splash', 'dress', 'charcoal', 'plain', 0, 6.7, .24, 'right'),
    # shoes
    ('f01', 'Black running shoes', 'ASICS', 'runner', 'black', 'plain', 0, 2.0, 0, 'right'),
    ('f02', 'Grey running shoes', 'HOKA', 'runner', 'grey', 'plain', 0, 2.2, 0, 'right'),
    ('f03', 'Navy slip-ons', 'Skechers', 'slipon', 'navy', 'plain', 0, 3.0, 0, 'right'),
    ('f04', 'Navy knit shoes', 'Robert Wood', 'casualshoe', 'navy', 'plain', 0, 5.0, 0, 'right'),
    ('f05', 'Brown lace-up boots', '', 'boot', 'brown', 'plain', 0, 5.6, 0, 'right', {'leather': 1}),
    ('f06', 'Black cap toe Oxfords', '', 'oxford', 'black', 'plain', 0, 8.0, 0, 'right', {'leather': 1}),
]
LAB_SHOES = {'black': [16, 0, 0], 'grey': [48, 0, -1], 'navy': [27, 3, -13], 'brown': [26, 10, 12]}


def main():
    raw = {d['id']: d for k in ('tops', 'shirts', 'bottoms', 'shoes') for d in json.load(open(f'{SRC}/wardrobe_{k}.json'))}
    sizes = json.load(open(f'{WEB}/pics.json'))
    out = []
    for row in T:
        i, name, brand, kind, colour, pattern, bold, dress, warm, fit = row[:10]
        extra = dict(row[10]) if len(row) > 10 else {}
        r = raw[i]
        size = (r.get('label_size') or '').replace(' / ', '/' if i[0] in 'bu' else ' or ')
        views = {'boot': ['', '-angle', '-pair'], 'chino': ['', '-folded']}
        v = [t for t in ('', '-angle', '-pair', '-folded') if i + t in sizes]
        if '' not in v:
            v = v[:1]
        out.append(dict(id=i, name=name.lstrip('^'), **({'proper': 1} if name[0] == '^' else {}), brand=brand, size=size, kind=kind, colour=colour,
                        lab=extra.pop('lab', None) or [round(x) for x in (r.get('lab') or LAB_SHOES[colour])], pattern=pattern, bold=bold, dress=dress, warm=warm, fit=fit,
                        views=[i + t for t in v], **extra))
    ids = [o['id'] for o in out]
    assert sorted(ids) == sorted(raw) and len(set(ids)) == len(ids), set(raw) ^ set(ids)
    with open(f'{WEB}/wardrobe.json', 'w') as f:
        f.write('[\n' + ',\n'.join(json.dumps(o) for o in out) + '\n]\n')
    print(len(out), 'pieces')


main()
