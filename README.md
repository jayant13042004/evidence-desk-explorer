# Evidence Desk retrieval explorer

This public, static site lets a reviewer search 80 synthetic sample passages and inspect the measured retrieval results. It runs entirely in the browser. Search here is a simple lexical ranker. The full Evidence Desk application uses FastAPI, PostgreSQL, Qdrant, local embeddings, BM25, optional reranking and Gemini or Groq for cited answers. That full stack is currently verified locally and is not hosted on this site.

The data in `corpus.json` was created specifically for this portfolio project. Each of ten product sheets has eight facts. No external documents, credentials or private uploads are included.

For a preview, serve this folder with `python -m http.server 8001 --directory demo` and open http://127.0.0.1:8001. GitHub Pages serves the same files from the public `evidence-desk-explorer` repository.

## Measured benchmark

| Method | Recall@5 | MRR@5 | Mean retrieval time |
|---|---:|---:|---:|
| Dense | 98.33% | 0.912 | 18.5 ms |
| Hybrid | 96.67% | 0.862 | 20.4 ms |
| Hybrid with reranking | 100% | 0.976 | 172.3 ms |

The benchmark used 100 template questions and 80 passages. Ninety questions had evidence, including ten that required two documents. It is a controlled synthetic baseline, so it does not establish quality on real company documents. The full benchmark report and per-case output are in the main project repository.
