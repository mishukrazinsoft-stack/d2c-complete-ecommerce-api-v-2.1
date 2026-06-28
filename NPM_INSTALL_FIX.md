# NPM install fix

This package removes the old lock file that pointed some dependencies to a private/internal registry and adds `.npmrc` to force the public NPM registry.

Run these commands from the project root on Windows CMD:

```bash
npm config set registry https://registry.npmjs.org/
npm cache clean --force
rmdir /s /q node_modules 2>nul
del package-lock.json 2>nul
npm install
```

PowerShell version:

```powershell
npm config set registry https://registry.npmjs.org/
npm cache clean --force
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm install
```

Then run:

```bash
npm run dev
```

For Docker:

```bash
docker compose up --build
```
