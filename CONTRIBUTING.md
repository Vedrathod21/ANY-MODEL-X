# Contributing Guidelines

Thank you for your interest in contributing to **ANY-MODEL-X**!

---

## How to Contribute

1. Fork the repository.
2. Clone your fork:
   ```bash
   git clone https://github.com/<your-username>/ANY-MODEL-X.git
   ```
3. Create a new branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
4. Make your changes.
5. Test your changes (`npm run lint` and `npm run build`).
6. Commit your changes with a clear, descriptive message.
7. Open a Pull Request explaining what changed and why.

---

## Code Guidelines

- Write clean and readable TypeScript and React code.
- Follow existing coding conventions (strict TypeScript, Zod validation on API boundaries, Tailwind CSS v4 tokens).
- Add comments where non-obvious rationale or invariants exist.
- Update documentation (`README.md`, `FAQ.md`, or the in-app **Guide**) when adding or changing endpoints or workflows.
- Test before submitting changes and never commit `.env` files or model weights (`*.gguf`).

---

## Reporting Issues

Use GitHub Issues (and the template at [.github/ISSUE_TEMPLATE/bug_report.md](.github/ISSUE_TEMPLATE/bug_report.md)) to report bugs or suggest features.

Thank you for helping improve this project!
