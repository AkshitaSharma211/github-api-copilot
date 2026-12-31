import json, sys
sys.path.append('scripts/retrieval')
from hybrid_search import chunks, bm25_rank, vector_rank, hybrid_search

golden = json.load(open('data/eval/golden_dataset.json'))
golden = [g for g in golden if g['gold_answer'] != 'NOT_COVERED']
url = {c['chunk_id']: c['source_url'] for c in chunks}

methods = {
    'BM25 only':   lambda q, k: [url[i] for i in bm25_rank(q, k)],
    'Vector only': lambda q, k: [url[i] for i in vector_rank(q, k)],
    'Hybrid':      lambda q, k: [c['source_url'] for c, _ in hybrid_search(q, k)],
}

for name, search in methods.items():
    for k in (5, 8):
        hits = sum(g['source_url'] in search(g['question'], k) for g in golden)
        print(f"{name:12} Recall@{k}: {hits/len(golden):.2%} ({hits}/{len(golden)})")
