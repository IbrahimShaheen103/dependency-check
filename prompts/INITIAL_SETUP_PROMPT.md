# Task: Set Up OWASP Dependency-Check for This Project

You are working inside an existing Node.js project (React, Next.js, or another npm-based application).

Your task is to implement a complete, repeatable OWASP Dependency-Check security scanning setup that scans the project's declared dependencies and lockfile, generates readable reports, and can be executed using one npm command.

Work autonomously. Inspect the existing project, implement the setup, and verify everything possible without modifying application code or existing dependency versions.

## 1. Main Goal

After implementation, I should only need to:

1. Paste my NVD API key into `.nvd-api-key.local`.
2. Run `npm run security:check`.
3. Open the generated HTML report.

The command must execute the security scan and generate both HTML and JSON reports.

## 2. Strict Safety Rules

- NEVER print, log, echo, expose, or commit the NVD API key.
- NEVER put a real API key into any generated file.
- NEVER overwrite an existing `.nvd-api-key.local` file.
- If the key file already exists, do not display or expose its contents.
- Do not modify application source code.
- Do not upgrade, downgrade, remove, or install application dependencies into package.json.
- Do not modify package-lock.json, yarn.lock, or pnpm-lock.yaml.
- Do not overwrite existing npm scripts or configuration.
- Add only missing configuration and scripts.
- Preserve all existing user changes.
- Do not run git commit, git push, or change Git history.
- Never terminate processes you did not start.
- Do not automatically fix or suppress vulnerabilities.

## 3. Inspect the Project

Before making changes:

- Confirm that package.json exists in the current project root.
- Detect the package manager:
  - npm: package-lock.json
  - Yarn: yarn.lock
  - pnpm: pnpm-lock.yaml
- Identify the framework (React, Next.js, or other).
- Identify the current operating system.
- Check Node.js, npm, and Java availability.
- Java 11 or newer must be available for the selected Dependency-Check version.
- Check whether OWASP Dependency-Check is already installed globally or locally.

If package.json is missing, stop and ask me.

If Java is missing or incompatible, explain the exact requirement and stop before attempting the scan.

Do not assume that a scan can run without Java.

## 4. Install / Locate OWASP Dependency-Check

Use the official OWASP Dependency-Check CLI.

Official repository:
https://github.com/dependency-check/DependencyCheck

Official releases:
https://github.com/dependency-check/DependencyCheck/releases

Requirements:

- Prefer an existing compatible installation.
- Otherwise, download a stable compatible release into `.tools/`.
- Do not install it globally.
- Do not download executable files from unofficial sources.
- Verify the downloaded archive and extraction result.
- Avoid downloading it again if a valid installation already exists.
- Handle download and extraction failures clearly.
- Do not delete existing user files inside `.tools/`.

The setup must be reproducible and should not depend on a hardcoded machine-specific path.

## 5. Create the NVD API Key File

Create this file only if it does not already exist:

`.nvd-api-key.local`

Its exact initial content must be:

`PASTE_YOUR_NVD_API_KEY_HERE`

Requirements:

- Create it with restrictive permissions where supported.
- Never overwrite an existing file.
- Never read an existing key file for display or debugging.
- Add it to `.gitignore` if missing.
- The key must be read internally by the scan script.
- Reject an empty key or the placeholder value before starting the scan.

If the key is missing or still contains the placeholder, print a helpful message explaining where to paste the key, then exit with a non-zero status.

## 6. Create a Cross-Platform Scan Script

Create:

`scripts/dependency-check.mjs`

Use Node.js and the built-in modules where practical.

The script must work on Windows, macOS, and Linux.

Responsibilities:

1. Resolve the project root relative to the script location.
2. Read `.nvd-api-key.local` internally without printing its contents.
3. Validate the key before starting any scan.
4. Locate the Dependency-Check executable.
5. Prepare a temporary properties file containing the NVD API key.
6. Restrict access to the temporary file where supported.
7. Never pass the API key as a command-line argument.
8. Run OWASP Dependency-Check against the project root.
9. Generate HTML and JSON reports.
10. Remove temporary secret files in all exit paths.
11. Return a non-zero exit code when the scan fails or is incomplete.
12. Print a concise summary and report locations.

Use safe process execution with argument arrays, not shell string concatenation.

Do not enable shell tracing or expose sensitive process output.

## 7. Dependency-Check Configuration

Create `dependency-check.properties` only if it does not already exist.

Use appropriate settings for npm dependency analysis.

Requirements:

- Enable the relevant Node.js package and audit analyzers.
- Do not enable experimental analyzers globally without a demonstrated need.
- Do not disable development dependency analysis.
- Do not disable analyzers just to make the scan pass.
- Do not store the NVD API key in this file.
- Avoid scanning generated folders and irrelevant files.

Exclude these paths where applicable:

- **/node_modules/**
- **/.next/**
- **/dist/**
- **/build/**
- **/out/**
- **/coverage/**
- **/.git/**
- **/.tools/**
- \*_/dc-report-_/

Make sure the lockfile remains included in the analysis.

Support the detected package manager and do not assume npm if the project uses Yarn or pnpm.

## 8. Generate Reports

Generate both:

- HTML report
- JSON report

Output directory:

`dc-report-latest/`

Expected files:

`dc-report-latest/dependency-check-report.html`

`dc-report-latest/dependency-check-report.json`

Do not commit reports to Git.

The HTML report must contain the full Dependency-Check findings.

## 9. Add npm Script

Update package.json safely.

Add this script only if it does not already exist:

`"security:check": "node scripts/dependency-check.mjs"`

Preserve every existing script and package.json field.

Validate package.json after modification.

Do not change dependencies or the lockfile.

## 10. Add Git Ignore Rules

Add these entries only if missing:

`.nvd-api-key.local`
`.tools/`
`dc-report-latest/`
`dc-report-*/`

Do not remove or rewrite existing .gitignore rules.

If this is a Git repository, verify that the key file and reports are ignored.

Do not display any secret values.

## 11. README Documentation

Add a short section titled:

`Security Scanning`

Explain:

1. Where to paste the NVD API key.
2. How to execute `npm run security:check`.
3. Where to find the HTML and JSON reports.
4. Java requirement.
5. That the scan requires network access to NVD and potentially GitHub/NPM.
6. That incomplete scans must not be interpreted as clean scans.

Preserve all existing README content.

## 12. Verification

Verify the implementation without requiring my real API key.

Perform the following checks:

- Validate the Node.js script syntax.
- Validate package.json JSON syntax.
- Verify the npm script exists.
- Verify the key placeholder file exists if it was newly created.
- Verify that an existing key file was not overwritten.
- Verify placeholder rejection without starting a scan.
- Verify the generated temporary secret file is cleaned up.
- Verify Git ignore rules if this is a Git repository.
- Verify report paths and output directory configuration.
- Verify the script works with the detected operating system.
- Do not claim that an actual vulnerability scan succeeded unless a real scan was completed successfully with a valid key and the required network access.

If GitHub download is blocked, report the issue and stop. Do not silently substitute another download source.

If NVD or NPM audit services are unreachable, clearly report which analyzers could not complete.

Do not hide incomplete results or report an incomplete scan as successful.

## 13. Final Report

At the end, provide a concise report in English containing:

- Files created.
- Files modified.
- Existing files preserved.
- Verification results.
- Any missing prerequisites.
- Whether a real scan was executed or only setup validation was completed.

Include exactly these user steps:

1. Paste the NVD API key into `.nvd-api-key.local`.
2. Run `npm run security:check`.
3. Open `dc-report-latest/dependency-check-report.html`.

Never include the API key in the final report.

## Important Execution Rule

Start by inspecting the project and then implement the setup autonomously.

Do not ask for confirmation for ordinary implementation steps.

Only stop and ask me when:

- package.json is missing.
- Java 11+ is unavailable or incompatible.
- The official GitHub download is blocked.
- Existing package.json, .gitignore, or README changes conflict with the requested setup and cannot safely be preserved.

Do not modify application functionality under any circumstances.
