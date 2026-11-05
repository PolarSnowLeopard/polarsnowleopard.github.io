---
title: GraphRAG setup notes and Chinese-language adaptation
date: 2024-12-09 16:00:00 +0800
lang: en
translation_key: graphrag-notes
categories: [RAG, LLM, Agent]
tags: [RAG, LLM, Agent]
summary: Building a GraphRAG 0.1.1 index, adapting chunking and prompts for Chinese, and importing the results into Neo4j.
---

This experiment used **GraphRAG 0.1.1**, **Neo4j Community 3.5.22**, and **JDK 8**. I initially tried GraphRAG 0.5.0, but the examples I was following targeted the earlier API. The version choices here describe that experiment, not a recommendation to install old releases today.

## 1. Build the GraphRAG index

Create a Python environment and install the version used by the examples:

```sh
conda create -n graphrag python=3.12
conda activate graphrag
pip install graphrag==0.1.1
```

Create a `novel/input` directory under the project root. My test corpus consisted of the first 20 chapters of the Chinese novel *Battle Through the Heavens*, stored as `novel.txt`:

```text
graphrag-demo/
└── novel/
    └── input/
        └── novel.txt
```

Initialize the project:

```sh
python -m graphrag.index --init --root ./novel
```

This creates `.env` and `settings.yaml`. Set `GRAPHRAG_API_KEY` in `.env` to your API key. I selected `gpt-4o` in `settings.yaml` for this experiment, then built the index:

```sh
python -m graphrag.index --root ./novel
```

For this particular 20-chapter corpus, indexing took several minutes and cost approximately **$1.30 at the time of the experiment**.

After indexing, test a global query:

```sh
python -m graphrag.query --root ./novel --method global "这个故事的主题是什么？"
```

## 2. Adapt the pipeline for Chinese

I followed [graphrag-practice-chinese](https://github.com/Airmomo/graphrag-practice-chinese) for the model configuration, text splitting, and prompt changes.

### Model and embedding configuration

The Chinese-language configuration used Zhipu AI's `glm-4-flash` and `embedding-3`. The relevant parts of `settings.yaml` were:

```yaml
encoding_model: cl100k_base
skip_workflows: []
llm:
  api_key: YOUR_API_KEY
  type: openai_chat
  model: glm-4-flash
  model_supports_json: false
  max_tokens: 4000
  request_timeout: 180.0
  api_base: https://open.bigmodel.cn/api/paas/v4

embeddings:
  async_mode: threaded
  llm:
    api_key: YOUR_API_KEY
    type: openai_embedding
    model: embedding-3
    api_base: https://open.bigmodel.cn/api/paas/v4
```

### Chinese-aware text splitting

In this setup, splitting by token count could produce broken Chinese characters at chunk boundaries. The referenced implementation instead split by Chinese character count, drawing on the approach used in Langchain-ChatChat.

Install the dependencies from the referenced project's `requirements.txt`, then use its [splitter/tokens.py](https://github.com/Airmomo/graphrag-practice-chinese/blob/main/splitter/tokens.py) to replace `graphrag/index/verbs/text/chunk/strategies/tokens.py` in the installed package.

```sh
conda activate graphrag
pip install -r requirements.txt
```

### Chinese prompts

The four prompt files created during initialization were written in English and requested English output. I used `gpt-4o` to translate the prompts into Chinese and ask for Chinese output.

The prompts can be customized further, but keep their filenames and required output fields and formatting intact. Otherwise, GraphRAG may fail to parse the model's responses.

## 3. Visualize the results in Neo4j

For importing and visualizing the graph, I followed [Tomaz Bratanic's GraphRAG notebook](https://github.com/tomasonjo/blogs/blob/master/msft_graphrag/ms_graphrag_retriever.ipynb). Its GraphRAG code also targeted an early release, which was another reason I returned to 0.1.1.

The notebook appeared to target Neo4j 4.x, while my server ran Neo4j Community 3.5.22. I adjusted the affected Cypher statements and imported the GraphRAG output into Neo4j for visualization. Further prompt optimization remained an open task in the original experiment.

## References

- [From Local to Global: A Graph RAG Approach to Query-Focused Summarization](https://arxiv.org/abs/2404.16130)
- [graphrag-practice-chinese](https://github.com/Airmomo/graphrag-practice-chinese)
- [GraphRAG and Dify integration](https://github.com/brightwang/graphrag-dify)
- [Tomaz Bratanic's notebooks](https://github.com/tomasonjo/blogs)
