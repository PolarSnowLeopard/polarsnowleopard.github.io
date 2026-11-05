---
title: Fine-tuning Qwen2.5-7B with LLaMA-Factory on CFFF
date: 2024-12-16 16:00:00 +0800
lang: en
translation_key: qwen-cfff-finetuning
categories: [LLM]
tags: [llama-factory, CFFF, Qwen, LLM]
summary: A record of deploying Qwen2.5-7B on CFFF, preparing a self-cognition dataset, and running supervised fine-tuning with LLaMA-Factory.
---

## 1. Deployment

### Create a cloud instance

I selected a single A100 80 GB instance in CFFF's `AI4S_share_queue`. The original experiment was a small-scale deployment and fine-tuning exercise with a 7B model.

### Install the environment

I installed [LLaMA-Factory](https://github.com/hiyouga/LLaMA-Factory) in the instance's default environment. At the time, I did not manage to create a separate Conda environment in CFFF's DSW setup. Installing the dependencies required administrator privileges in that environment.

```sh
git clone --depth 1 https://github.com/hiyouga/LLaMA-Factory.git
cd LLaMA-Factory
sudo pip install -e ".[torch,metrics]"
```

Configure ModelScope for model downloads. The paths below are placeholders for the project directory used in the original experiment.

```sh
export USE_MODELSCOPE_HUB=1
export MODELSCOPE_CACHE=/path/to/project/modelscope
pip install modelscope vllm
# If installation is killed, the original workaround was:
# pip install modelscope vllm --no-cache-dir
```

### Download the model

Create `model_download.py` in the LLaMA-Factory directory:

```python
from modelscope import snapshot_download
model_dir = snapshot_download('Qwen/Qwen2.5-7B-Instruct')
print(model_dir)
```

Run it to download the model:

```sh
python model_download.py
```

### Start the web interface

The launch command used by this historical version of LLaMA-Factory was:

```sh
CUDA_VISIBLE_DEVICES=0 python src/webui.py \
    --model_name_or_path /path/to/downloaded/Qwen2.5-7B-Instruct \
    --template qwen \
    --infer_backend vllm \
    --vllm_enforce_eager
```

The default port was `7860`. I used an SSH tunnel to access the cloud instance from my local browser, then loaded the model in the web interface.

![LLaMA-Factory web interface]({{ '/assets/images/posts/qwen-cfff/webui.png' | relative_url }})

Before fine-tuning, the model identified itself as Qwen developed by Alibaba Cloud.

![Model identity before fine-tuning, in Chinese]({{ '/assets/images/posts/qwen-cfff/identity-before.png' | relative_url }})

## 2. Fine-tuning

### Prepare the dataset

I used ModelScope Swift's [self-cognition dataset](https://www.modelscope.cn/datasets/swift/self-cognition/), which contained 108 examples in the version used for this experiment. Replacing the name and author placeholders produces examples for a customized assistant identity.

![Self-cognition dataset]({{ '/assets/images/posts/qwen-cfff/dataset.png' | relative_url }})

The source was JSONL, so I converted it to the Alpaca-style JSON expected by LLaMA-Factory and replaced the placeholders at the same time:

{% raw %}
```python
import json

REPLACEMENTS = {
    'zh': {'{{NAME}}': '小猫', '{{AUTHOR}}': '瀚海雪豹'},
    'en': {'{{NAME}}': 'cattt', '{{AUTHOR}}': 'PolarSnowLeopard'}
}

def convert_to_alpaca_format(data):
    response = data['response']
    for placeholder, value in REPLACEMENTS[data['tag']].items():
        response = response.replace(placeholder, value)
    return {
        'instruction': data['query'],
        'input': '',
        'output': response,
        'system': '',
        'history': []
    }

with open('self_cognition.jsonl', encoding='utf-8') as source:
    converted = [convert_to_alpaca_format(json.loads(line))
                 for line in source if line.strip()]
with open('self_cognition.json', 'w', encoding='utf-8') as target:
    json.dump(converted, target, ensure_ascii=False, indent=2)
```
{% endraw %}

Each output record contains `instruction`, `input`, `output`, `system`, and `history`. Register the converted file in `dataset_info.json`:

```json
{
  "self_cognition": {
    "file_name": "self_cognition.json",
    "columns": {
      "prompt": "instruction",
      "query": "input",
      "response": "output",
      "system": "system",
      "history": "history"
    }
  }
}
```

Upload both files to the cloud instance and select their directory in the training interface.

### Configure and run training

At the time of this experiment, I left most training options at their defaults. I changed the dataset location and increased the number of epochs to `100`, because the default three epochs did not converge in this small 108-example experiment. This records the settings I tried, rather than a general training recommendation.

![Fine-tuning settings]({{ '/assets/images/posts/qwen-cfff/training-settings.png' | relative_url }})

![Training loss]({{ '/assets/images/posts/qwen-cfff/training-loss.png' | relative_url }})

### Check inference after training

After training, I switched to the Chat tab, selected the checkpoint, and loaded the fine-tuned model.

![Inference configuration after fine-tuning]({{ '/assets/images/posts/qwen-cfff/inference-settings.png' | relative_url }})

When asked about its identity, it responded with the customized name and creator rather than the original Qwen identity. This was the qualitative check used in the experiment; it was not a broader evaluation of model quality.

![Model identity after fine-tuning, in Chinese]({{ '/assets/images/posts/qwen-cfff/identity-after.png' | relative_url }})

## References

- [LLaMA-Factory documentation](https://github.com/hiyouga/LLaMA-Factory/blob/main/README_zh.md)
- [LLaMA-Factory dataset format](https://github.com/hiyouga/LLaMA-Factory/blob/main/data/README_zh.md)
- [ModelScope self-cognition dataset](https://www.modelscope.cn/datasets/swift/self-cognition/)
