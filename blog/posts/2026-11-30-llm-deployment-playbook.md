---
title: "Why Your 70B Model Crashed at 10 Users: A Practical Playbook for Production LLM Serving"
slug: "llm-deployment-playbook"
date: "2026-11-30"
tags: ["llm-serving", "vllm", "mlops", "gpu-memory", "quantization"]
excerpt: "You bought four A100 GPUs, spun up Llama 3 70B, and watched it OOM the moment ten people opened a chat. Here is the story of GPU memory bottlenecks, the KV cache trap, and how vLLM turns a fragile prototype into a production system."
draft: false
---

Imagine this: you are tasked with rolling out an internal customer-support assistant powered by **Llama 3 70B**. You do the quick napkin math—70 billion parameters at 16-bit precision needs roughly 140 GB of memory. So you provision **four NVIDIA A100 80 GB GPUs** (320 GB of total VRAM), load the weights, and send a test prompt.

It flies. You feel like a wizard.

Then you share the link with ten coworkers at once. Within seconds, the server throws an `OutOfMemoryError` and dies.

What just happened? You had 180 GB of "spare" VRAM! How did ten chat sessions burn through it before serving a single real customer?

The culprit wasn't the model weights—it was the **temporary memory created during the conversation itself**. Here is the story of what actually happens inside a GPU when an LLM generates text, why naive deployments fall over at tiny traffic volumes, and how modern serving engines like **vLLM** solve it.

---

## 1. First: Why Host a Model Yourself Instead of Calling an API?

Before wrangling GPU clusters, it is worth asking why teams self-host at all when hosted APIs are one `pip install` away. In practice, self-hosting usually comes down to four things:

1. **Predictable Economics at Scale:** Hosted APIs charge per token—forever. Self-hosting shifts you toward fixed hardware costs, which often wins once request volume climbs.
2. **Data Privacy & Compliance:** Regulated industries rarely want sensitive records leaving their private VPC.
3. **Version Stability:** Public APIs deprecate models and tweak safety filters on their schedule, not yours. A local weights file never silently changes behavior overnight.
4. **Deep Customization:** You own the weights, meaning you can fine-tune on proprietary terminology, workflows, and internal documentation.

> **Real-World Scenario:** A hospital wants an AI assistant to summarize patient intake notes. Sending unredacted medical charts to a third-party API creates massive privacy and compliance exposure. By deploying an open-weights model on private hardware (say, a $15,000 server), the hospital processes millions of records inside its own network with zero per-token fees.

---

## 2. The Restaurant Analogy: Three Layers of Inference

Every single prompt sent to an LLM travels through three distinct layers. The easiest way to picture them is a busy restaurant:

```text
┌─────────────────────────────────────────────────────────────┐
│  1. HARDWARE (The Kitchen)                                  │
│     Examples: NVIDIA A100, H100 GPUs                        │
│     Job: Provides raw counter space (VRAM) & compute power. │
├─────────────────────────────────────────────────────────────┤
│  2. INFERENCE SERVER (The Kitchen Manager)                  │
│     Examples: vLLM, TGI                                     │
│     Job: Schedules orders, manages memory, avoids gridlock. │
├─────────────────────────────────────────────────────────────┤
│  3. THE MODEL (The Recipe)                                  │
│     Examples: Llama 3, Mistral                              │
│     Job: The learned weights that turn prompts into tokens. │
└─────────────────────────────────────────────────────────────┘
```

Most beginners spend 95% of their energy picking **the Recipe** (the model) and 5% thinking about **the Kitchen Manager** (the inference server). In production, the Kitchen Manager is usually what decides whether your system scales or melts down.

---

## 3. The Hidden Speed Limit: Why GPUs Wait More Than They Compute

A GPU does not have just one pool of memory—it has a three-tier hierarchy. Knowing how data moves between them explains why LLMs feel fast or sluggish:

| Memory Tier | Typical Capacity | Bandwidth | Restaurant Equivalent |
| :--- | :--- | :--- | :--- |
| **CPU DRAM** | Terabytes | Slow (~12 GB/s) | Storage warehouse across town |
| **GPU HBM** | 40–80 GB | Fast (~1.5 TB/s) | Walk-in refrigerator inside the kitchen |
| **GPU SRAM** | ~20 MB | Blazing (~19 TB/s) | The cutting board right next to the chef |

Here is the catch: **to generate a single output token, the GPU has to stream the model's weights out of HBM (the fridge) onto SRAM (the cutting board), run the matrix math, and repeat for the very next token.**

The arithmetic inside SRAM is absurdly fast. The bottleneck is hauling gigabytes of weights across the memory bus over and over again. That is why LLM token generation is overwhelmingly **memory-bandwidth bound**, not compute bound.

---

## 4. The Memory Monster: Inside the KV Cache

LLMs generate text one token at a time, left to right. To predict token #5, the model has to attend back to tokens #1, #2, #3, and #4 using intermediate vectors called **Keys (K)** and **Values (V)**.

Recomputing Keys and Values for the entire chat history on every new word would be painfully slow. Instead, the server caches them in GPU VRAM—a structure called the **KV Cache**.

Think of the KV Cache like a writer's continuity notebook: as your novel grows longer, you don't re-read Chapter 1 from scratch before writing every sentence, you keep notes. The catch? **The notebook gets thicker with every word—and every concurrent user gets their own notebook.**

Now let's revisit our opening crash on **4 × A100 80 GB GPUs (320 GB total)** running **Llama 3 70B**:

* **Model weights (16-bit):** ~140 GB (fixed cost)
* **1 user with a 128K-token context:** ~40 GB of KV Cache
* **10 concurrent users with long contexts:** `10 × 40 GB = 400 GB` of KV Cache
* **Total VRAM required:** `140 GB + 400 GB = 540 GB`

On a 320 GB cluster, you hit a wall at **4–6 users** and crash long before user #10 finishes their prompt.

---

## 5. The Iron Triangle of LLM Serving

Every production LLM deployment lives inside a classic three-way trade-off:

```text
               Accuracy (Answer Quality)
                          /\
                         /  \
                        /    \
                       /      \
                      /        \
                     /__________\
     Cost (Hardware $)            Performance (Speed / Scale)
```

You get to optimize for two corners, and the third pushes back:

* **High Accuracy + High Performance = High Cost:** Buy big GPUs and run full-precision weights.
* **High Accuracy + Low Cost = Low Performance:** Run full-precision weights on modest hardware and accept slower latency or lower concurrency.
* **High Performance + Low Cost = Lower Accuracy:** Compress the model aggressively to fit smaller, faster hardware.

> **Real-World Scenario:** A legal-tech platform needs zero hallucinated contract clauses (**High Accuracy**) while serving 100 lawyers simultaneously during business hours (**High Performance**). Something has to give—and in law, it won't be accuracy, so they pay the **High Cost** for enterprise GPU capacity.

---

## 6. Shrinking the Giant: Quantization Without Breaking the Brain

Standard models store each weight as a 16-bit floating-point number (2 bytes). **Quantization** packs those weights into smaller integers so they take less VRAM and move faster from HBM to SRAM:

* **INT8 (8-bit):** 1 byte per weight → **50% smaller** memory footprint.
* **INT4 (4-bit):** 0.5 bytes per weight → **75% smaller** memory footprint.

Not all quantization is created equal, though:

* **Naive Quantization:** Blindly rounds every number to the nearest integer bucket. Fast to run, often devastating to reasoning quality.
* **Calibrated Quantization (GPTQ, AWQ):** Runs a small calibration dataset through the model first to identify the small fraction of "salient" weights that carry the most signal, protecting them while compressing the rest. Done well, 4-bit calibrated models routinely retain **95%+** of their 16-bit accuracy at a quarter of the weight size.

---

## 7. How vLLM Cheats Physics (Sort Of)

Buying bigger GPUs is the brute-force fix. Using an inference engine like **vLLM** is the engineering fix—via three core techniques:

### 1. Continuous Batching (The Conveyor-Belt Sushi Bar)
Older servers grouped requests into rigid static batches. If Alice asked a 10-word question and Bob asked for a 2,000-word essay in the same batch, Alice's slot sat idle waiting for Bob to finish.

**Continuous Batching** schedules at the *iteration* (token) level instead of the *request* level. The instant Alice's answer finishes, a waiting user slides into her slot while Bob keeps generating. Like a conveyor-belt sushi restaurant, diners sit down and leave at their own pace—the chef never stops cooking.

### 2. PagedAttention (Stopping Memory Fragmentation)
Naive servers pre-allocate one giant, contiguous chunk of VRAM per user equal to the maximum possible context length. If a user only types "Hello!", 99% of that reserved block sits empty and unusable by anyone else.

Inspired by OS virtual memory, **PagedAttention** splits each user's KV Cache into small fixed-size **pages** and stores them wherever free blocks exist in VRAM:

```text
OLD ALLOCATION (Contiguous & Wasteful):
User 1: [ Data ][ Data ][ Empty ][ Empty ][ Empty ]   <-- Wasted VRAM!

PAGED ATTENTION (Non-Contiguous & Packed):
User 1: [ Data ] ──▶ [ Data ]
User 2: [ Data ] ──▶ [ Data ] ──▶ [ Data ]
(Zero pre-allocated dead space)
```

Think of a smart valet parking lot: you don't reserve an 18-wheeler bay for every motorcycle—you pack vehicles tightly into standard spots and keep a small lookup table of where each one sits.

### 3. Prefix Caching (Stop Re-Reading the Same Document)
Suppose 50 employees ask questions about the exact same 40-page HR policy PDF—or every request shares the same 3,000-token system prompt. Without caching, the GPU recomputes the KV values for those identical prefix tokens 50 separate times.

**Prefix Caching** computes the shared prefix KV blocks *once*, caches them, and jumps straight to the user's unique question on every subsequent request—like giving a talk where you explain the background once instead of repeating it before every Q&A question.

---

## 8. Trust, But Benchmark: Testing Before Launch

Never ship a quantized or tuned deployment on vibes alone. Measure two axes before opening the floodgates:

1. **Measure Speed with `GuideLLM`:**
   * **Time to First Token (TTFT):** How fast the user sees the first word (aim for **< 200 ms** for snappy chat UX).
   * **Inter-Token Latency (ITL):** The streaming cadence between tokens (aim for **< 50 ms** so text reads faster than human reading speed).
   * **Watch `p99`, not just the mean:** Averages hide pain. If your mean TTFT is 150 ms but your slowest 1% (`p99`) waits 20 seconds, your power users are still bouncing.
2. **Measure Quality with `lm_eval`:**
   * Run standard evaluation benchmarks comparing your quantized model against the original 16-bit baseline. A solid production rule of thumb is retaining **at least 95%** of baseline benchmark accuracy before signing off.

---

## 9. Putting It All Together: Cutting a Hardware Bill in Half

Let's apply the whole playbook to a concrete target: **serving 50 concurrent users on Llama 3 8B**.

* **Unoptimized Setup (16-bit weights + naive KV allocation):**
  * Model weights: **16 GB**
  * KV Cache for 50 concurrent users: **~65 GB**
  * Total VRAM needed: **81 GB** → *Spills past a single 80 GB GPU; forces you onto **2 × A100s**.*
* **Optimized Setup (INT4 Quantization + PagedAttention + Continuous Batching):**
  * Model weights (4-bit): **~4–5 GB**
  * KV Cache for 50 users (PagedAttention removes fragmentation waste): **~55 GB**
  * Total VRAM needed: **~60 GB** → *Fits comfortably on **1 × A100 80 GB** with ~20 GB of headroom.*

By combining calibrated quantization with vLLM's memory and scheduling engine, you **cut your GPU hardware bill in half** while keeping tail latency low for every concurrent user.

---

## TL;DR for Your Next Deployment

1. **Weights are rarely your real memory bottleneck at scale**—the KV Cache grows with every concurrent user and every extra token of context.
2. **Pair calibrated quantization (AWQ/GPTQ) with vLLM** (Continuous Batching, PagedAttention, Prefix Caching) before reaching for more GPUs.
3. **Gate every release on `p99` latency (`GuideLLM`) and accuracy retention (`lm_eval`)** so you never trade reliability silently for cost savings.
