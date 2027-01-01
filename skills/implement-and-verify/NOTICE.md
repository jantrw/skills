# Implementation and review sources

AI Toolkit adapts guidance from these MIT-licensed works.

- Matt Pocock's [implement](https://github.com/mattpocock/skills/blob/6d6a5b9072f47ee7ba1d972d8ce0ee98b7ed4394/skills/engineering/implement/SKILL.md) and its variant in `mattpocock-skills` 1.2.3. The implementation steps follow the requested work through test-first changes, focused tests and type checks, final verification and review. Project requirements and impact determine the breadth of verification. Commits require separate authorization.
- Jesse Vincent's [task reviewer prompt](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/task-reviewer-prompt.md) from Superpowers 7.1.0. The review separates requirements from code quality, checks the author's claims against evidence, investigates specific risks and connects findings to their impact and location. The reviewer can work without a prescribed agent or reporting format.
- Lauren Tan's [Attack the Premise](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/principle-attack-the-premise/SKILL.md) and [Explain the Number](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/principle-explain-the-number/SKILL.md) from pstack. The design check asks what evidence would change a decision and tests assumptions shared by competing designs.

## License

```text
MIT License

Copyright (c) 2026 Jan Trautwein
Copyright (c) 2026 Matt Pocock
Copyright (c) 2025 Jesse Vincent
Copyright (c) 2026 Lauren Tan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
