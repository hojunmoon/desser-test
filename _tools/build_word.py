"""오늘의 단어(단어 유사도 게임) 데이터 생성기 — GitHub Actions에서 실행.
fastText 한국어 단어 벡터(cc.ko.300, CC BY-SA 3.0, Facebook AI Research)를 앞부분만 받아
명사 사전(kword/vocab.json)과 날짜별 유사도 파일(kword/YYYYMMDD.json)을 만든다."""
import gzip, io, json, os, random, base64, datetime, urllib.request, re
import numpy as np
from kiwipiepy import Kiwi

URL = 'https://dl.fbaipublicfiles.com/fasttext/vectors-crawl/cc.ko.300.vec.gz'
READ, VOCAB, ANS_POOL, DAYS_AHEAD = 300_000, 40_000, 6_000, 30
OUT, START = 'kword', datetime.date(2026, 12, 14)
BAN = set('''자살 살인 성폭행 강간 마약 시체 폭탄 테러 섹스 성관계 포르노 학살 사망 죽음 장례 유족 범죄 피해자 가해자 폭행 납치 고문 전쟁 총기 자해 노출 성기 음란 혐오 장애인 장애 질병 코로나 환자 정당 대통령 종교'''.split())
HANGUL = re.compile(r'^[가-힣]{1,5}$')

def main():
    os.makedirs(OUT, exist_ok=True)
    kiwi = Kiwi()
    words, vecs = [], []
    with urllib.request.urlopen(URL) as r, gzip.GzipFile(fileobj=r) as g:
        f = io.TextIOWrapper(g, encoding='utf-8'); next(f)
        for i, line in enumerate(f):
            if i >= READ or len(words) >= VOCAB: break
            p = line.rstrip().split(' '); w = p[0]
            if not HANGUL.match(w): continue
            t = kiwi.tokenize(w)
            if len(t) != 1 or t[0].form != w or t[0].tag not in ('NNG', 'NNP'): continue
            words.append((w, t[0].tag)); vecs.append(np.asarray(p[1:], dtype=np.float32))
    V = np.vstack(vecs); V /= np.linalg.norm(V, axis=1, keepdims=True)
    with open(f'{OUT}/vocab.json', 'w', encoding='utf-8') as fp:
        json.dump([w for w, _ in words], fp, ensure_ascii=False, separators=(',', ':'))
    idx = {w: i for i, (w, _) in enumerate(words)}
    want = open('_tools/answers.txt', encoding='utf-8').read().split()
    pool = [idx[w] for w in dict.fromkeys(want) if w in idx and w not in BAN]
    print('answer list', len(want), '-> in vocab', len(pool), 'missing:', [w for w in want if w not in idx][:80])
    random.Random(20261214).shuffle(pool)
    today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date()
    keep = set()
    for k in range(-1, DAYS_AHEAD):
        d = today + datetime.timedelta(days=k); n = (d - START).days
        if n < 0: continue
        s = np.round(V @ V[pool[n % len(pool)]] * 10000).astype('<i2')
        name = d.strftime('%Y%m%d') + '.json'; keep.add(name)
        with open(f'{OUT}/{name}', 'w') as fp:
            json.dump({'v': len(words), 's': base64.b64encode(s.tobytes()).decode()}, fp, separators=(',', ':'))
    for f in os.listdir(OUT):
        if re.match(r'^\d{8}\.json$', f) and f not in keep: os.remove(f'{OUT}/{f}')
    print('vocab', len(words), 'answers', len(pool))

if __name__ == '__main__':
    main()
