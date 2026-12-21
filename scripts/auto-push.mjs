import { execFileSync } from 'node:child_process';

const msg = process.argv.slice(2).join(' ').trim() || `chore: update site (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`;

const env = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GCM_INTERACTIVE: 'never',
  GIT_SSH_COMMAND: 'ssh -i ~/.ssh/id_ed25519_woyao -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=15 -o StrictHostKeyChecking=accept-new'
};

function runGit(args, timeout = 45000) {
  return execFileSync('git', args, {
    stdio: 'pipe',
    encoding: 'utf8',
    env,
    timeout
  }).trim();
}

try {
  runGit(['add', '-A']);
  const status = runGit(['status', '--porcelain']);
  if (status) {
    runGit(['commit', '-m', msg]);
  }
  runGit(['push', '-u', 'origin', 'main'], 90000);
  const sha = runGit(['rev-parse', '--short', 'HEAD']);
  console.log(`[auto-push] 推送成功 -> origin/main (${sha})`);
} catch (err) {
  console.error('[auto-push] 推送失败:', err.stderr || err.message);
  process.exit(1);
}
