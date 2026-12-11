# Pricing Sources

Not started. I add prices on Day 2, copying each number from the official pricing page during submission week and writing down the date I actually checked it.

Every price in the engine traces back to a line in this file.

One section per provider, in this shape:

```markdown
## Anthropic
- <model>: input $X / output $Y per 1M tokens - <pricing URL> - checked YYYY-MM-DD
- Prompt caching: write $X / read $Y per 1M tokens - <URL> - checked YYYY-MM-DD
```

The angle brackets above are the format the brief asks for. They get replaced with real model names, real prices and real URLs on Day 2.
