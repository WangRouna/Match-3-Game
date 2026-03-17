# Tech Stack

## Runtime & Language
- Vanilla JavaScript (ES Modules, `"type": "module"`)
- No build step — files are served directly in the browser
- No frameworks or UI libraries

## Testing
- **Vitest** `^2.0.0` — test runner
- **fast-check** `^3.0.0` — property-based testing (PBT)
- Tests run in `node` environment (not jsdom)

## Deployment
- Hosted on **Netlify** (see `netlify.toml`)

## Common Commands

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```
