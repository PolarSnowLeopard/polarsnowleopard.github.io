---
layout: page
title: GenericAgent
description: A self-organizing, self-evolving general-purpose agent framework
img:
importance: 3
category: work
github: https://github.com/lsdefine/GenericAgent
---

GenericAgent is a general-purpose agent framework developed at A3 Lab (KuaKua Technology × Fudan University). It features a minimalist architecture (~3,300 lines of core code) with 7 atomic tools for system-level control including screen perception, keyboard/mouse operation, and browser control.

My contributions focused on execution efficiency optimization:
- Designed SubAgent delegation mechanism for offloading semantic understanding tasks
- Upgraded Bash tool to stateful REPL environment
- Enabled batch processing and pipeline composition through CLI-wrapped SubAgents

These optimizations compressed multi-turn interactions into single-turn execution, significantly reducing token costs and improving complex task completion rates.
