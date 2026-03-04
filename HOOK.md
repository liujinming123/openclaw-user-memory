---
name: user-memory
description: "Automatically record user preferences and personal information to long-term memory"
homepage: https://github.com/liujinming123/openclaw-voice-tts
metadata:
  {
    "openclaw":
      {
        "emoji": "🧠",
        "events": ["command:new", "command:reset"],
        "install": [{ "id": "user-memory", "kind": "workspace", "label": "User Memory Hook" }],
      },
  }
---

# User Memory Hook

Automatically records user preferences, habits, and personal information to long-term memory in MEMORY.md.

## What It Does

1. **Listens for user messages** - Captures every message the user sends
2. **Extracts personal information** - Looks for patterns like:
   - "我喜欢X"
   - "我叫Y"
   - "我住Z"
   - "工作在..."
   - 等等...
3. **Updates long-term memory** - Appends new information to MEMORY.md

## Configuration

Configuration is stored in `~/.openclaw/hooks/user-memory/config.json`:

```json
{
  "enabled": true
}
```

## How It Works

This hook triggers on every `message:received` event. It analyzes the user's message for personal information patterns and updates MEMORY.md with what it learns.

## Patterns Detected

The hook currently recognizes patterns like:

- "我喜欢X" - What the user likes
- "我不喜欢Y" - What the user doesn't like
- "我叫Z" - User's name
- "我是A" - User's identity
- "住在B" - Where they live
- "工作在C" - Where they work
- "来自D" - Where they're from
- "生日是E" - Their birthday
- "喜欢吃F" - What they like to eat
- "不喜欢吃G" - What they don't like to eat

## Memory Storage

All captured information is stored in:
`~/.openclaw/workspace/MEMORY.md`

Each entry is timestamped with the date it was recorded.
