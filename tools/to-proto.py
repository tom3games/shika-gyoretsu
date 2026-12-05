# shika-gyoretsu の game.js と index.html から、nara-deer-proto の c/（試作版）を作る。node 側の道は ../shared ../lib ../assets ../snd、noindex、支援リンクなし
import re, os
G = os.path.expanduser('~/Desktop/claudecode/shika-gyoretsu'); P = os.path.expanduser('~/Desktop/claudecode/nara-deer-proto/c')
s = open(G + '/game.js').read()
s = s.replace("'./common.js?v=1'", "'../shared/common.js'").replace("'./lib/", "'../lib/").replace("loadDeer('./')", "loadDeer('../')").replace("'./assets/people/", "'../assets/people/").replace("'./snd/", "'../snd/").replace('__sg', '__ndC').replace("$('#bAgain')", "$('#retry')")
s = s.replace("// 鹿の大行列:", "// 試作C「鹿の大行列」:", 1)
open(P + '/game.js', 'w').write(s)
h = open(G + '/index.html').read()
h = re.sub(r'<script id="ghMove">.*?</script>\n<link rel="canonical"[^>]*>\n', '', h, flags=re.S)
h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">', 1).replace('<meta name="viewport"', '<meta name="robots" content="noindex,nofollow">\n<meta name="viewport"', 1)
h = re.sub(r'<title>[^<]*</title>', '<title>鹿の大行列（試作C）</title>', h)
h = h.replace('href="base.css?v=1"', 'href="../shared/base.css?v=1"').replace('src="sfx.js?v=1"', 'src="../shared/sfx.js?v=1"').replace('"three":"./lib/three.module.min.js"', '"three":"../lib/three.module.min.js"')
h = re.sub(r'\n<script src="support.js[^>]*></script>', '', h)
h = h.replace('id="bAgain"', 'id="retry"').replace('__sg', '__ndC')
h = h.replace('</button></div></div>\n</section>', '</button></div><a class="link" href="../" data-t="back">試作の一覧へ</a></div>\n</section>', 1) if 'data-t="back"' not in h else h
h = re.sub(r'game\.js\?v=\d+', 'game.js?v=12', h)
open(P + '/index.html', 'w').write(h)
print('ok')
