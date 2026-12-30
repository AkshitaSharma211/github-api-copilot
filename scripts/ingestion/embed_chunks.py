import json
import numpy as np
from fastembed import TextEmbedding

chunks = json.load(open('data/processed/chunks.json'))
model = TextEmbedding('BAAI/bge-small-en-v1.5')
embeddings = np.array(list(model.embed([c['text'] for c in chunks])))

print(embeddings.shape)
np.save('data/processed/chunk_embeddings.npy', embeddings)