---
title: Fixing tiktoken download timeouts with an offline cache
date: 2024-11-24 20:43:12 +0800
lang: en
translation_key: tiktoken-offline
categories: [Python, tiktoken]
tags: [Python, tiktoken]
summary: Download vocabulary files manually and configure a local cache to initialize tiktoken without a network connection.
---

While reading *Build a Large Language Model (From Scratch)*, I encountered a timeout when creating the tokenizer used in Chapter 2:

```python
import tiktoken
tokenizer = tiktoken.get_encoding("gpt2")
```

The error was a `ConnectTimeout` while accessing `openaipublic.blob.core.windows.net`. The tokenizer initialization needed to download vocabulary files, but the connection failed. I worked around it by downloading the required files manually and making them available through tiktoken's local cache.

## 1. Find the vocabulary URLs

Inspect the encoding constructor in the installed version of `tiktoken_ext.openai_public`. The GPT-2 constructor in my environment required both `vocab.bpe` and `encoder.json`. Other encodings may require different files.

```python
import inspect
import tiktoken_ext.openai_public

print(dir(tiktoken_ext.openai_public))
print(inspect.getsource(tiktoken_ext.openai_public.gpt2))
```

In that constructor, the two URLs were:

```text
https://openaipublic.blob.core.windows.net/gpt-2/encodings/main/vocab.bpe
https://openaipublic.blob.core.windows.net/gpt-2/encodings/main/encoder.json
```

The constructor also defined the expected hashes, the vocabulary size, the token pattern, and special tokens. Use the URLs from your installed version rather than assuming every encoding uses these two files.

## 2. Download the files

Download each vocabulary file using a working network connection. Create a directory such as `.tiktoken` and copy the downloaded files into it.

## 3. Rename each file to its cache key

The cache filename is the SHA-1 digest of the source URL, not the digest of the downloaded file's contents:

```python
import hashlib

blobpath = "https://openaipublic.blob.core.windows.net/gpt-2/encodings/main/encoder.json"
cache_key = hashlib.sha1(blobpath.encode()).hexdigest()
print(cache_key)
```

For `encoder.json`, this produces:

```text
6c7ea1a7e38e3a7f062df639a5b80947f075ffe6
```

Rename the downloaded `encoder.json` to that exact value, without a `.json` extension. Repeat the process for `vocab.bpe` using its own URL.

## 4. Configure the cache directory

Set the environment variable before initializing the tokenizer. Ensure the same setting is available in each process that uses tiktoken.

```python
import os

tiktoken_cache_dir = "path_to_folder_containing_tiktoken_files"
os.environ["TIKTOKEN_CACHE_DIR"] = tiktoken_cache_dir
assert os.path.exists(os.path.join(tiktoken_cache_dir, cache_key))
```

## 5. Test the tokenizer

```python
encoding = tiktoken.get_encoding("gpt2")
print(encoding.encode("Hello, world"))
# [15496, 11, 995]
```

With the required files cached, initialization succeeded without downloading them again.

## References

- [tiktoken issue #281](https://github.com/openai/tiktoken/issues/281)
- [Using tiktoken offline](https://stackoverflow.com/questions/76106366/how-to-use-tiktoken-in-offline-mode-computer)
