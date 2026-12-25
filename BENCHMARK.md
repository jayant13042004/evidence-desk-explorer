# Retrieval methodology

[Open the interactive comparison](https://jayant13042004.github.io/evidence-desk-explorer/#results) or inspect [all 300 recorded rankings](v1-results.json). The text for each file and section is in [corpus.json](corpus.json).

Each synthetic product sheet has eight sections. For each sheet we asked eight single-source questions, one comparing two products, and one about a missing fact. The labels were created from the same templates as the documents. No independent annotation was performed.

The local backend embedded 80 passages with BAAI/bge-small-en-v1.5 and ranked them by cosine similarity using Qdrant. Hybrid combined the top 20 dense and up to 20 positive BM25 matches by summing 1 / (60 + rank) across lists. Reranking used Xenova/ms-marco-MiniLM-L-6-v2 on the first 20 fused candidates. Every method returned five passages.

Recall@5 measures the fraction of required passages found. Precision@5 divides hits by five. MRR@5 averages the reciprocal of the first correct rank, with zero on a miss. These use the 90 answerable cases. The mean retrieval time covers 100 cases per method, including initial model use and excluding indexing and answer generation. Timing varies with hardware.

In case 2, hybrid returned export information first and missed the relevant user description. In case 19, dense found only one of two sources. Reranking recovered every labelled passage but took about nine times the mean dense retrieval time. These results measure performance on the controlled corpus only. The public site's live BM25 search is separate from this recorded backend experiment.
