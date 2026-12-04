# OWASP Dependency-Check — JavaScript / Next.js Demo

A small learning repository that demonstrates how a frontend developer can identify known security vulnerabilities in third-party npm dependencies during development and before releasing an application.

The project intentionally includes a set of frontend libraries in `package.json` as a test dataset. They are here to demonstrate dependency scanning and reporting; this repository is a security-scanning demo, not a production application.

## Deployment

The application is deployed on Vercel: [Open the live demo](https://dependency-check-19mmf1hka-ibrahimshaheen103s-projects.vercel.app/).

## What is OWASP Dependency-Check?

[OWASP Dependency-Check](https://owasp.org/www-project-dependency-check/) is a Software Composition Analysis (SCA) tool. It inspects project dependencies, identifies known components and versions, and checks them against vulnerability information such as the National Vulnerability Database (NVD).

It helps answer questions such as:

- Which third-party libraries are present in this project?
- Which dependency versions are associated with published CVEs?
- What is the severity and detail of each finding?
- Which dependencies should be investigated and potentially updated?

**Important:** Dependency-Check is not a complete application security scanner. It does not replace source-code security review, SAST, secret scanning, penetration testing, or a review of application configuration and runtime behavior. A finding also does not automatically mean that the application is exploitable: validate the affected version, dependency path, vulnerable functionality, and applicable conditions.

## What is being scanned in this repository?

The demo uses npm and a `package-lock.json` dependency tree. The package list includes libraries such as Next.js, React, MUI, Axios, React Query, Zustand, Storybook, Tailwind CSS, ESLint, and TypeScript.

The scanner is configured for a JavaScript/TypeScript npm project:

- Node Package analysis
- Node Audit analysis
- NVD/CVE matching and related component identification
- Dependency merging

Analyzers that do not apply to this npm-only project are disabled (including Yarn Audit and .NET Assembly analysis). This avoids irrelevant tool/runtime failures; it does not suppress JavaScript dependency findings.

The Sonatype OSS Index analyzer may remain unavailable when credentials are not configured. That is separate from the NVD-based scan and should be treated as a coverage limitation, not as a clean security result.

## Prerequisites

The demonstrated setup uses:

- Windows
- Node.js and npm
- Java JDK 21 (or another version supported by the installed Dependency-Check release)
- OWASP Dependency-Check CLI 13.0.0, stored locally under `.tools/`
- A valid NVD API key to make NVD data updates more reliable

Check the installed tools:

```bash
node --version
npm --version
java -version
```

Make sure the Java executable is available in your terminal's `PATH`.

## Configuration and secret handling

The scan is started by:

```bash
npm run security:check
```

The npm script is:

```json
{
  "scripts": {
    "security:check": "node scripts/dependency-check.mjs"
  }
}
```

The wrapper script and Dependency-Check configuration live in the repository. The NVD API key is kept in a local file named `.nvd-api-key.local`.

**Never commit the real NVD API key.**

- Keep `.nvd-api-key.local` in `.gitignore`.
- Do not paste the key into source code, command examples, README files, screenshots, CI logs, or issue reports.
- If a key is exposed, revoke or rotate it.
- Configure CI secrets through the CI platform's secret store rather than committing a key.

## Run a scan

From the repository root:

```bash
npm install
npm run security:check
```

Use the package lockfile as the reproducible dependency input. Run the scan after dependency changes and before a release.

The first run may take longer because Dependency-Check needs to download or update vulnerability data. Later runs can reuse the local data. Avoid running multiple scans concurrently against the same Dependency-Check data directory; concurrent processes can cause an H2 database lock.

A successful command exit code means the configured scan completed. It does **not** mean that the project has zero vulnerabilities. Always inspect the generated report.

## Where to find the report

After a completed scan, open the generated report directory:

```text
dc-report-latest/
├── dependency-check-report.html
└── dependency-check-report.json
```

- **HTML report:** open `dependency-check-report.html` in a browser for a human-readable overview and detailed findings.
- **JSON report:** use `dependency-check-report.json` for automation, parsing, comparison, or further analysis.

The report directory is generated output. Do not treat an old report as the result of the latest scan. Check its timestamp and confirm that the most recent scan completed successfully.

## A practical developer workflow

### 1. During development

Run the scan after adding, removing, or upgrading dependencies:

```bash
npm install <package-name>
npm run security:check
```

Review newly introduced findings and investigate them before continuing. For a focused dependency review, compare the report before and after the dependency change.

### 2. Before opening a pull request

- Run the project's normal checks (lint, tests, and build as applicable).
- Run `npm run security:check`.
- Review new Critical and High findings first, then Medium and Low findings.
- Check whether a finding belongs to a direct or transitive dependency.
- Confirm whether the vulnerable version is actually present in the lockfile.
- Check whether a fixed version exists and whether upgrading it is compatible with the application.
- Record accepted risks and false-positive decisions with evidence and a review date.

### 3. Before release

Run a fresh scan, make sure vulnerability data has been updated successfully, and review the report again. Do not release based only on an old report or a scan that ended with an error.

### 4. After release

Repeat scans when dependencies change and periodically as vulnerability databases are updated. A dependency that had no known CVE yesterday may have a newly published advisory later.

## How to read findings

For each finding, investigate:

1. **Dependency name and version** — identify the exact component/version reported.
2. **Severity and CVE** — use the report's severity and vulnerability identifier as a starting point.
3. **Dependency path** — determine whether it is direct or introduced transitively by another package.
4. **Affected range and fixed version** — verify these against the advisory and package maintainer information.
5. **Reachability and usage** — determine whether the vulnerable code path is used and whether the advisory's conditions apply.
6. **Remediation** — prefer a compatible patched release; assess breaking changes and run tests after an update.

Do not automatically classify every finding as exploitable or as a false positive. A false-positive or suppression decision should have a clear technical reason and supporting evidence.

## Understanding scan limitations

- Dependency-Check relies on component identification and vulnerability data. Identification can be imperfect.
- NVD data freshness and API availability affect the scan's coverage and duration.
- Optional platform-specific npm packages can produce warnings in some environments.
- Disabling Yarn and .NET analyzers is appropriate for this npm-only demo, but would not be appropriate for a repository that actually uses those ecosystems.
- OSS Index being unavailable because credentials are missing means that source was not checked.
- Dependency-Check focuses on known vulnerabilities in dependencies; it does not prove that application code is secure.

For additional npm-specific information, you can also use:

```bash
npm audit
npm audit --omit=dev
```

These commands answer a related but different question and should be interpreted separately from the Dependency-Check report. In particular, `npm audit --omit=dev` focuses on the production dependency tree; it does not replace a full development-dependency review.

## Repository structure

The scan setup is organized around these files/directories:

- `package.json` — npm scripts and the demo dependency list.
- `package-lock.json` — resolved dependency tree used by npm.
- `scripts/dependency-check.mjs` — wrapper that runs Dependency-Check.
- `dependency-check.properties` — analyzer and scan configuration.
- `.nvd-api-key.local` — local secret file; must not be committed.
- `.tools/` — local Dependency-Check distribution.
- `dc-report-latest/` — generated HTML and JSON reports.

## Useful links

- [OWASP Dependency-Check](https://owasp.org/www-project-dependency-check/)
- [Dependency-Check GitHub repository](https://github.com/dependency-check/DependencyCheck)
- [National Vulnerability Database (NVD)](https://nvd.nist.gov/)
- [npm audit documentation](https://docs.npmjs.com/cli/commands/npm-audit)

---

This repository is an educational demonstration of dependency vulnerability scanning from a frontend developer's perspective. It is not a certification or guarantee that an application is secure.
