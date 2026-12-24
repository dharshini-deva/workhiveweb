import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addDataTable,
  addSummaryTable,
  createStyledWorkbook,
  ensureReportsDir,
  severityBadge,
  styleTitleBanner,
  writeJsonSnapshot,
} from '../utils/excelHelper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const REPORTS_DIR = ensureReportsDir(path.resolve(__dirname, '../reports'));

function listPhpFiles(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.toLowerCase().endsWith('.php'))
    .map((d) => path.join(dir, d.name))
    .sort();
}

const RULES = [
  {
    id: 'WH-SEC-001',
    severity: 'CRITICAL',
    category: 'SQL Injection',
    cwe: 'CWE-89',
    owasp: 'A03:2021 - Injection',
    remediation: 'Replace string-interpolated queries with parameterized mysqli_prepare() / bind_param() or PDO prepared statements.',
    check(content, lines, fileName) {
      const hits = [];
      const sqlPattern = /\b(SELECT|INSERT|UPDATE|DELETE)\b[^;\n]*\$[a-zA-Z_]\w*/i;
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;
        if (sqlPattern.test(trimmed) && !trimmed.includes('?')) {
          hits.push({
            line: idx + 1,
            snippet: trimmed.slice(0, 140),
            issue: 'Variable directly interpolated inside SQL query string',
          });
        }
      });
      return hits;
    },
  },
  {
    id: 'WH-SEC-002',
    severity: 'CRITICAL',
    category: 'Weak Password Handling',
    cwe: 'CWE-256',
    owasp: 'A02:2021 - Cryptographic Failures',
    remediation: 'Store passwords with password_hash($password, PASSWORD_DEFAULT) and verify with password_verify().',
    check(content, lines, fileName) {
      if (fileName === 'config.php') return [];
      const hits = [];
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//')) return;
        if (/password\s*=\s*['"]?\$[a-zA-Z_]/i.test(trimmed) || /\$password\s*===\s*\$|md5\s*\(\s*\$pass|sha1\s*\(\s*\$pass/i.test(trimmed)) {
          if (!content.includes('password_verify') && !content.includes('password_hash')) {
            hits.push({
              line: idx + 1,
              snippet: trimmed.slice(0, 140),
              issue: 'Password appears to be compared or stored without password_hash()/password_verify()',
            });
          }
        }
      });
      return hits;
    },
  },
  {
    id: 'WH-SEC-003',
    severity: 'HIGH',
    category: 'Missing Authentication / Session Check',
    cwe: 'CWE-306',
    owasp: 'A07:2021 - Identification & Auth Failures',
    remediation: 'Enforce server-side authentication (session cookie or signed JWT/bearer token) and verify caller role before reading or modifying data.',
    check(content, _lines, fileName) {
      const exempt = new Set(['config.php', 'login.php', 'fix_db_schema.php', 'debug_reminders.php']);
      if (exempt.has(fileName) || content.trim().length === 0) return [];
      const hasAuthCheck = /session_start|HTTP_AUTHORIZATION|getallheaders|auth_token|verify_token|\$_SESSION\[/i.test(content);
      if (!hasAuthCheck) {
        return [
          {
            line: 1,
            snippet: fileName,
            issue: 'Endpoint performs DB operations without verifying session or auth token',
          },
        ];
      }
      return [];
    },
  },
  {
    id: 'WH-SEC-004',
    severity: 'HIGH',
    category: 'Insecure File Upload Validation',
    cwe: 'CWE-434',
    owasp: 'A04:2021 - Insecure Design',
    remediation: 'Validate uploads server-side using finfo_file()/mime_content_type() plus strict extension allowlist, random filenames, and store outside executable web root.',
    check(content, lines) {
      if (!content.includes('$_FILES')) return [];
      const hits = [];
      lines.forEach((line, idx) => {
        if (/\$_FILES\[[^\]]+\]\[['"]type['"]\]/.test(line)) {
          hits.push({
            line: idx + 1,
            snippet: line.trim().slice(0, 140),
            issue: 'Relies on client-supplied MIME header ($_FILES[...]["type"]) instead of server-side finfo_file()',
          });
        }
      });
      if (content.includes('move_uploaded_file') && !/finfo_open|finfo_file|mime_content_type/.test(content)) {
        hits.push({
          line: 1,
          snippet: 'move_uploaded_file()',
          issue: 'File upload handler does not perform server-side content MIME inspection',
        });
      }
      return hits;
    },
  },
  {
    id: 'WH-SEC-005',
    severity: 'HIGH',
    category: 'Exposed Debug / Schema Script',
    cwe: 'CWE-489',
    owasp: 'A05:2021 - Security Misconfiguration',
    remediation: 'Remove debug and database migration scripts from the web-accessible root (move to CLI-only scripts outside htdocs).',
    check(_content, _lines, fileName) {
      if (/^(debug_|fix_db_schema|test_|phpinfo)/i.test(fileName)) {
        return [
          {
            line: 1,
            snippet: fileName,
            issue: 'Debug or schema-altering script is publicly accessible in the web root',
          },
        ];
      }
      return [];
    },
  },
  {
    id: 'WH-SEC-006',
    severity: 'MEDIUM',
    category: 'Information / Error Disclosure',
    cwe: 'CWE-209',
    owasp: 'A05:2021 - Security Misconfiguration',
    remediation: 'Log detailed DB errors server-side via error_log() and return generic error messages to clients.',
    check(_content, lines) {
      const hits = [];
      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//')) return;
        if (/mysqli_error\s*\(|var_dump\s*\(|print_r\s*\(|->error\b/.test(trimmed)) {
          if (/echo|print|die\s*\(/.test(trimmed) || /print_r|var_dump/.test(trimmed)) {
            hits.push({
              line: idx + 1,
              snippet: trimmed.slice(0, 140),
              issue: 'Potential raw internal/database details exposed in HTTP response',
            });
          }
        }
      });
      return hits;
    },
  },
  {
    id: 'WH-SEC-007',
    severity: 'MEDIUM',
    category: 'Hardcoded Configuration Secret',
    cwe: 'CWE-798',
    owasp: 'A07:2021 - Identification & Auth Failures',
    remediation: 'Load DB credentials from environment variables (.env outside webroot) instead of hardcoding them in source files.',
    check(_content, lines, fileName) {
      if (fileName !== 'config.php') return [];
      const hits = [];
      lines.forEach((line, idx) => {
        if (/^\s*\$(password|user|host|dbname)\s*=\s*['"][^'"]*['"]/.test(line) && !line.includes('getenv(')) {
          hits.push({
            line: idx + 1,
            snippet: line.trim().slice(0, 140),
            issue: 'Database config value hardcoded instead of read from environment variable',
          });
        }
      });
      return hits;
    },
  },
  {
    id: 'WH-SEC-008',
    severity: 'MEDIUM',
    category: 'Case-Sensitive Authorization Bypass Risk',
    cwe: 'CWE-178',
    owasp: 'A01:2021 - Broken Access Control',
    remediation: 'Normalize role strings with strtolower(trim($role)) before authorization comparisons (DB stores "Admin", not "admin").',
    check(_content, lines) {
      const hits = [];
      lines.forEach((line, idx) => {
        if (/\$row\[['"]role['"]\]\s*===\s*['"]admin['"]/.test(line)) {
          hits.push({
            line: idx + 1,
            snippet: line.trim().slice(0, 140),
            issue: 'Strict lowercase comparison against "admin" will not match DB role "Admin"',
          });
        }
      });
      return hits;
    },
  },
  {
    id: 'WH-SEC-009',
    severity: 'LOW',
    category: 'Missing HTTP Method Enforcement',
    cwe: 'CWE-749',
    owasp: 'A04:2021 - Insecure Design',
    remediation: 'Check $_SERVER["REQUEST_METHOD"] (e.g. require POST/DELETE for mutations and GET for reads) and return 405 otherwise.',
    check(content, _lines, fileName) {
      if (fileName === 'config.php' || content.trim().length === 0) return [];
      if (/\b(INSERT|UPDATE|DELETE)\b/i.test(content) && !content.includes('REQUEST_METHOD')) {
        return [
          {
            line: 1,
            snippet: fileName,
            issue: 'State-changing endpoint does not enforce expected HTTP request method',
          },
        ];
      }
      return [];
    },
  },
  {
    id: 'WH-SEC-010',
    severity: 'LOW',
    category: 'Missing JSON Content-Type / Security Headers',
    cwe: 'CWE-693',
    owasp: 'A05:2021 - Security Misconfiguration',
    remediation: 'Send Content-Type: application/json and defensive headers (X-Content-Type-Options: nosniff, X-Frame-Options: DENY) centrally in config.php.',
    check(content, _lines, fileName) {
      if (fileName === 'config.php' || content.trim().length === 0) return [];
      if (content.includes('json_encode') && !/Content-Type:\s*application\/json/i.test(content)) {
        return [
          {
            line: 1,
            snippet: fileName,
            issue: 'JSON response emitted without explicit Content-Type: application/json header',
          },
        ];
      }
      return [];
    },
  },
  {
    id: 'WH-SEC-011',
    severity: 'LOW',
    category: 'Empty PHP Endpoint File',
    cwe: 'CWE-1059',
    owasp: 'A05:2021 - Security Misconfiguration',
    remediation: 'Either implement the endpoint properly or remove the empty stub file from production.',
    check(content, _lines, fileName) {
      if (content.trim().length === 0) {
        return [
          {
            line: 1,
            snippet: fileName,
            issue: 'File is empty (0 bytes)',
          },
        ];
      }
      return [];
    },
  },
];

async function main() {
  const generatedAt = new Date().toISOString();
  const phpFiles = listPhpFiles(PROJECT_ROOT);
  const findings = [];
  const fileStats = new Map();

  for (const filePath of phpFiles) {
    const fileName = path.basename(filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    const stat = { file: fileName, lines: lines.length, critical: 0, high: 0, medium: 0, low: 0, total: 0 };

    for (const rule of RULES) {
      const hits = rule.check(content, lines, fileName);
      for (const hit of hits) {
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          file: fileName,
          line: hit.line,
          category: rule.category,
          cwe: rule.cwe,
          owasp: rule.owasp,
          issue: hit.issue,
          snippet: hit.snippet,
          remediation: rule.remediation,
        });
        stat.total += 1;
        stat[rule.severity.toLowerCase()] += 1;
      }
    }

    fileStats.set(fileName, stat);
  }

  const order = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || a.file.localeCompare(b.file) || a.line - b.line);

  const fileRows = Array.from(fileStats.values()).sort(
    (a, b) => b.critical - a.critical || b.high - a.high || b.medium - a.medium || b.total - a.total || a.file.localeCompare(b.file)
  );

  const counts = {
    critical: findings.filter((f) => f.severity === 'CRITICAL').length,
    high: findings.filter((f) => f.severity === 'HIGH').length,
    medium: findings.filter((f) => f.severity === 'MEDIUM').length,
    low: findings.filter((f) => f.severity === 'LOW').length,
  };

  const snapshot = {
    meta: {
      mode: 'Static Defensive Source-Code Audit (SAST)',
      scannedFiles: phpFiles.length,
      totalFindings: findings.length,
      ...counts,
      generatedAt,
    },
    findings,
    fileSummary: fileRows,
  };

  writeJsonSnapshot(path.join(REPORTS_DIR, 'security-results.json'), snapshot);

  const wb = createStyledWorkbook('WorkHive Security Audit');

  const summary = wb.addWorksheet('Summary');
  styleTitleBanner(
    summary,
    'WorkHive — Backend PHP Static Security Audit',
    `Mode: Defensive Static Analysis (OWASP / CWE) | Scanned: ${phpFiles.length} PHP files | Generated: ${generatedAt}`,
    2
  );
  addSummaryTable(summary, 4, [
    ['Scan Mode', 'Defensive Static Analysis (No Live Exploits)'],
    ['PHP Files Scanned', phpFiles.length],
    ['Total Findings', findings.length],
    ['Critical Severity', counts.critical],
    ['High Severity', counts.high],
    ['Medium Severity', counts.medium],
    ['Low Severity', counts.low],
    ['Files With Findings', fileRows.filter((f) => f.total > 0).length],
    ['Generated At', generatedAt],
  ]);

  const findingsSheet = wb.addWorksheet('Findings');
  styleTitleBanner(
    findingsSheet,
    'Detailed Vulnerability Findings',
    'Prioritized by severity with CWE, OWASP mapping, and remediation guidance',
    10
  );
  addDataTable(
    findingsSheet,
    4,
    [
      { header: 'Rule ID', key: 'ruleId', width: 13, align: 'center' },
      { header: 'Severity', key: 'severity', width: 12, align: 'center' },
      { header: 'File', key: 'file', width: 28 },
      { header: 'Line', key: 'line', width: 8, align: 'center' },
      { header: 'Category', key: 'category', width: 28 },
      { header: 'CWE', key: 'cwe', width: 11, align: 'center' },
      { header: 'OWASP', key: 'owasp', width: 28 },
      { header: 'Issue', key: 'issue', width: 42 },
      { header: 'Code / Context', key: 'snippet', width: 42 },
      { header: 'Recommended Remediation', key: 'remediation', width: 50 },
    ],
    findings,
    severityBadge
  );

  const fileSheet = wb.addWorksheet('File Summary');
  styleTitleBanner(fileSheet, 'Per-File Risk Summary', 'Finding counts grouped by PHP backend file', 7);
  addDataTable(
    fileSheet,
    4,
    [
      { header: 'PHP File', key: 'file', width: 32 },
      { header: 'Lines', key: 'lines', width: 10, align: 'right', numFmt: '#,##0' },
      { header: 'Critical', key: 'critical', width: 11, align: 'center' },
      { header: 'High', key: 'high', width: 10, align: 'center' },
      { header: 'Medium', key: 'medium', width: 10, align: 'center' },
      { header: 'Low', key: 'low', width: 10, align: 'center' },
      { header: 'Total', key: 'total', width: 10, align: 'center' },
    ],
    fileRows
  );

  const reportPath = path.join(REPORTS_DIR, 'vulnerability-audit-report.xlsx');
  await wb.xlsx.writeFile(reportPath);
  console.log(`Security Excel report written to: ${reportPath}`);
  console.log(`Scanned ${phpFiles.length} PHP files -> ${findings.length} findings (Critical: ${counts.critical}, High: ${counts.high}, Medium: ${counts.medium}, Low: ${counts.low}).`);
}

main().catch((err) => {
  console.error('Fatal security audit error:', err);
  process.exit(1);
});
