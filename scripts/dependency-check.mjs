import { access, chmod, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { constants as fsConstants } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, '..');
const keyFile = path.join(projectRoot, '.nvd-api-key.local');
const baseProperties = path.join(projectRoot, 'dependency-check.properties');
const reportDirectory = path.join(projectRoot, 'dc-report-latest');
const placeholder = 'PASTE_YOUR_NVD_API_KEY_HERE';

const exists = async (candidate) => {
  try {
    await access(candidate, fsConstants.F_OK);
    return true;
  } catch {
    return false;
  }
};

const findExecutable = async () => {
  const localExecutable = process.platform === 'win32'
    ? path.join(projectRoot, '.tools', 'dependency-check', 'bin', 'dependency-check.bat')
    : path.join(projectRoot, '.tools', 'dependency-check', 'bin', 'dependency-check.sh');

  if (await exists(localExecutable)) return localExecutable;

  const configuredHome = process.env.DEPENDENCY_CHECK_HOME;
  if (configuredHome) {
    const configuredExecutable = path.join(
      configuredHome,
      'bin',
      process.platform === 'win32' ? 'dependency-check.bat' : 'dependency-check.sh',
    );
    if (await exists(configuredExecutable)) return configuredExecutable;
  }

  throw new Error(
    'OWASP Dependency-Check was not found. Install the official CLI under .tools/dependency-check or set DEPENDENCY_CHECK_HOME.',
  );
};

const run = (command, args) => new Promise((resolve, reject) => {
  const child = process.platform === 'win32' && command.toLowerCase().endsWith('.bat')
    ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', command, ...args], {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: false,
    })
    : spawn(command, args, { cwd: projectRoot, stdio: 'inherit', shell: false });

  child.on('error', reject);
  child.on('close', (code, signal) => {
    if (code === 0) resolve();
    else reject(new Error(`Dependency-Check ${signal ? `was terminated by ${signal}` : `exited with code ${code}`}.`));
  });
});

const main = async () => {
  if (!(await exists(keyFile))) {
    throw new Error('NVD API key file is missing. Paste your key into .nvd-api-key.local and run the command again.');
  }

  const apiKey = (await readFile(keyFile, 'utf8')).trim();
  if (!apiKey || apiKey === placeholder) {
    throw new Error('NVD API key is empty or still the placeholder. Paste your key into .nvd-api-key.local and run the command again.');
  }

  const executable = await findExecutable();
  const propertiesText = await readFile(baseProperties, 'utf8');
  if (/^\s*nvd\.api\.key\s*=/mi.test(propertiesText)) {
    throw new Error('dependency-check.properties must not contain an NVD API key.');
  }

  const secretDirectory = await mkdtemp(path.join(os.tmpdir(), 'dependency-check-'));
  const secretProperties = path.join(secretDirectory, 'nvd.properties');
  try {
    await writeFile(secretProperties, `${propertiesText.trimEnd()}\n\nnvd.api.key=${apiKey}\n`, { mode: 0o600 });
    if (process.platform !== 'win32') await chmod(secretProperties, 0o600);

    await mkdir(reportDirectory, { recursive: true });
    const excludedDirectories = [
      'node_modules', '.next', 'dist', 'build', 'out', 'coverage', '.git', '.tools', 'dc-report-*',
    ];
    const args = [
      '--project', 'dependency-check',
      '--scan', projectRoot,
      '--out', reportDirectory,
      '--format', 'HTML',
      '--format', 'JSON',
      '--propertyfile', secretProperties,
      '--prettyPrint',
    ];
    for (const directory of excludedDirectories) {
      // Dependency-Check applies Ant-style patterns to paths relative to --scan.
      // Absolute Windows paths do not match reliably, so keep these project-relative.
      args.push('--exclude', `**/${directory}/**`);
    }

    await run(executable, args);
  } finally {
    await rm(secretDirectory, { recursive: true, force: true });
  }

  console.log('Dependency-Check completed.');
  console.log('HTML report: dc-report-latest/dependency-check-report.html');
  console.log('JSON report: dc-report-latest/dependency-check-report.json');
};

main().catch((error) => {
  console.error(`Security scan did not complete: ${error.message}`);
  process.exitCode = 1;
});
