# Evidence Desk retrieval explorer

[Open Evidence Desk](https://jayant13042004.github.io/evidence-desk-explorer/) to search 80 synthetic passages, select local TXT or CSV files, or inspect 300 recorded rankings. The browser uses BM25 with simple token normalization and a minimum keyword overlap rule. Names on the product sheets scope sample searches. Files stay in memory in your tab. The full application adds FastAPI, PostgreSQL, Qdrant, embeddings, optional reranking and Gemini or Groq for cited answers. Those components run locally in the separate project.

The data in `corpus.json` was created specifically for this portfolio project. Each of ten product sheets has eight facts. No external documents, credentials or private uploads are included.

For a preview, run `python -m http.server 8001 --bind 127.0.0.1` from the folder containing index.html and open http://127.0.0.1:8001. [Read the methodology](BENCHMARK.md) or [download the recorded results](v1-results.json).

## Measured benchmark

| Method | Recall@5 | MRR@5 | Mean retrieval time |
|---|---:|---:|---:|
| Dense | 98.33% | 0.912 | 18.5 ms |
| Hybrid | 96.67% | 0.862 | 20.4 ms |
| Hybrid with reranking | 100% | 0.976 | 172.3 ms |

The benchmark used 100 template questions and 80 passages. Ninety questions had evidence, including ten that required two documents. It is a controlled synthetic baseline, so it does not establish quality on real company documents. The full benchmark report and per-case output are in the main project repository.
