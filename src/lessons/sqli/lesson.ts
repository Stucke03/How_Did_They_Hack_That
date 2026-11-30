import { addActionButton, addChoiceGroup, addToggleGroup } from '../../engine/controls';
import { defineLesson } from '../../schema/lesson.schema';
import { getLessonMeta } from '../catalog';
import { createSqliScene, getSqliDefenseStrength, type SqliState } from './scene';

const SECRET_EXTRACT = 's3cr3t_k';

export const sqliLesson = defineLesson<SqliState>({
  meta: getLessonMeta('sqli'),
  pageDescription:
    'Interactive 7-step educational lab visualizing how SQL injection works from input probing to auth bypass, UNION extraction, blind SQLi, and parameterized query defense.',
  stageLabel: 'LIVE QUERY PIPELINE',
  legend: [
    { label: 'Normal', dotClass: 'bg-sky-400' },
    { label: 'Probe', dotClass: 'bg-amber-400' },
    { label: 'SQLi Payload', dotClass: 'bg-rose-400' },
    { label: 'Bound Safe', dotClass: 'bg-emerald-400' },
  ],
  footerText:
    'Educational simulation only — demonstrates how string-concatenated SQL queries fail and how parameterized queries prevent injection.',
  createInitialState: () => ({
    normalUser: 'alice',
    probeType: 'quote',
    bypassPayload: 'or1',
    unionTable: 'users',
    blindMode: 'time',
    blindChars: 3,
    impactEvents: { dump: 1, tamper: 0, drop: 0 },
    lastImpactMsg: 'Unpatched login endpoint exploited; waiting for next simulated action.',
    defenses: {
      parameterized: true,
      validation: true,
      leastPrivWaf: true,
    },
  }),
  slides: [
    {
      id: 1,
      phaseCode: 'PHASE 01 // BASELINE',
      category: 'Baseline Operations',
      badgeColor: 'sky',
      title: 'Normal SQL Query Flow',
      summary:
        'In a typical web application, a user submits a username or search term in a form. The backend web server builds a SQL statement, sends it to the database, and returns only the matching record.',
      bullets: [
        'The web server expects user input to act strictly as data—such as a username string like "alice".',
        'When built naively with string concatenation, user input is glued directly into the raw SQL command.',
        'For benign inputs, string concatenation appears to work fine—masking a critical structural flaw.',
      ],
      inspectorTitle: 'Healthy Query Execution',
      inspectorBadge: 'SELECT / 1 ROW',
      takeaway:
        'SQL Injection happens whenever an application mixes untrusted user data directly into executable database commands.',
      getInspectorLog: (s) =>
        `[INPUT] username = "${s.normalUser}"\n[SQL]   SELECT id, role FROM users\n        WHERE username = '${s.normalUser}' AND active = 1;\n[DB]    1 row returned (14ms) -> Authenticated as ${s.normalUser}`,
    },
    {
      id: 2,
      phaseCode: 'PHASE 02 // PROBING',
      category: 'Reconnaissance',
      badgeColor: 'amber',
      title: 'Input Probing & Error Discovery',
      summary:
        "Attackers test input fields—login forms, search boxes, URL parameters—by entering SQL metacharacters like a single quote ('). If the app returns a raw database syntax error, the attacker knows the input is unescaped.",
      bullets: [
        'An unmatched quote breaks the SQL string literal, causing the database parser to throw an error.',
        'Verbose error messages often reveal the exact database engine (PostgreSQL, MySQL, MSSQL) and table or column names.',
        'Even without detailed errors, a generic HTTP 500 crash confirms the input altered query syntax.',
      ],
      inspectorTitle: 'Database Parser Error Leak',
      inspectorBadge: '500 SYNTAX ERR',
      takeaway:
        'Never display raw database errors to end users—log them securely on the server and return generic messages.',
      attackTechniques: ['T1190'],
      getInspectorLog: (s) => {
        const probes = {
          quote: {
            inp: "alice'",
            err: `ERROR: unterminated quoted string at or near "'' AND active = 1"\n[LEAK] Engine: PostgreSQL 15.4 | Table hint: users.username`,
          },
          comment: {
            inp: "alice'--",
            err: `[SQL]  WHERE username = 'alice'--' AND active = 1;\n[HINT] Trailing clause silently ignored -> Comment syntax (--) confirmed!`,
          },
          order: {
            inp: '1 ORDER BY 99--',
            err: `ERROR: ORDER BY position 99 is not in select list (max: 4 columns)\n[LEAK] Attacker now knows exact column count = 4`,
          },
        };
        const p = probes[s.probeType];
        return `[PROBE] username = "${p.inp}"\n${p.err}`;
      },
    },
    {
      id: 3,
      phaseCode: 'PHASE 03 // AUTH BYPASS',
      category: 'Exploitation',
      badgeColor: 'rose',
      title: 'Authentication Bypass',
      summary:
        'Because the attacker controls part of the SQL syntax, they can inject boolean logic that always evaluates to TRUE—or comment out the password check entirely—logging in as the first user (often an admin).',
      bullets: [
        "Entering `' OR '1'='1' --` closes the username quote, adds an always-true condition, and comments out the password check.",
        'The database faithfully obeys the altered logic and returns the first row in the `users` table.',
        'No password cracking or brute force is required; the application trusts the database’s positive result.',
      ],
      inspectorTitle: 'Manipulated Login Query',
      inspectorBadge: 'AUTH BYPASSED',
      takeaway:
        'The database cannot distinguish between SQL keywords written by the developer and SQL keywords injected by an attacker.',
      attackTechniques: ['T1190', 'T1078'],
      getInspectorLog: (s) => {
        if (s.bypassPayload === 'normal') {
          return `[INPUT] user="admin", pass="wrong123"\n[SQL]   SELECT * FROM users WHERE user='admin' AND pass='wrong123';\n[DB]    0 rows returned -> 401 Unauthorized`;
        }
        if (s.bypassPayload === 'or1') {
          return `[INPUT] user="' OR '1'='1' --", pass="anything"\n[SQL]   SELECT * FROM users WHERE user='' OR '1'='1' --' AND pass='...';\n[DB]    MATCH! Returning row #1: { id: 1, user: "admin", role: "SUPERADMIN" }`;
        }
        return `[INPUT] user="admin' --", pass=""\n[SQL]   SELECT * FROM users WHERE user='admin' --' AND pass='';\n[DB]    Password check commented out -> Logged in as "admin"!`;
      },
    },
    {
      id: 4,
      phaseCode: 'PHASE 04 // UNION EXTRACT',
      category: 'Data Exfiltration',
      badgeColor: 'rose',
      title: 'UNION-Based Data Extraction',
      summary:
        'When a page renders query results (like a product search), attackers append a `UNION SELECT` clause to merge data from completely different tables—such as user credentials, API keys, or invoices—directly into the HTTP response.',
      bullets: [
        'Attackers first query `information_schema.tables` to discover every table and column in the database.',
        'A `UNION SELECT` appends sensitive columns alongside normal search results in a single HTTP request.',
        'Entire customer databases can be dumped in seconds without triggering login alerts.',
      ],
      inspectorTitle: 'UNION Query Exfiltration',
      inspectorBadge: 'DATA DUMP',
      takeaway:
        'Any endpoint that displays database rows—not just login forms—can be abused to extract the entire database if vulnerable to SQLi.',
      attackTechniques: ['T1190', 'T1213'],
      getInspectorLog: (s) => {
        const targets = {
          users: {
            q: `' UNION SELECT email, password_hash FROM users --`,
            out: `[ROW 1] admin@corp.io    | $2b$12$9xK...a71\n[ROW 2] cfo@corp.io      | $2b$12$4mQ...e02\n[TOTAL] 4,820 user credential rows exfiltrated`,
          },
          keys: {
            q: `' UNION SELECT service_name, secret_key FROM api_keys --`,
            out: `[ROW 1] stripe_live      | sk_live_demo_redacted_91a\n[ROW 2] aws_backup_s3    | AKIA_DEMO_REDACTED_88Z\n[TOTAL] 34 production API secrets exposed`,
          },
          orders: {
            q: `' UNION SELECT customer_name, billing_addr FROM orders --`,
            out: `[ROW 1] Jordan Rivera    | 410 Market St, Inv #9941\n[ROW 2] Priya Patel      | 88 Pine Ave, Inv #9942\n[TOTAL] 12,400 customer billing records exposed`,
          },
        };
        const t = targets[s.unionTable];
        return `[SQL] SELECT name, price FROM products WHERE q = '${t.q}\n${t.out}`;
      },
    },
    {
      id: 5,
      phaseCode: 'PHASE 05 // BLIND SQLI',
      category: 'Stealth Extraction',
      badgeColor: 'amber',
      title: 'Blind & Time-Based SQLi',
      summary:
        'Even when an application hides database errors and never prints rows on screen, attackers can still extract secrets one character at a time by asking true/false questions or forcing artificial delays (`pg_sleep(5)`).',
      bullets: [
        'Boolean-Based Blind: Observe whether the page says "Item found" (true) or "Not found" (false).',
        'Time-Based Blind: Inject `IF(SUBSTRING(secret,1,1)="s", SLEEP(5), 0)` and measure response latency.',
        'Automated tools repeat these binary-search probes to reconstruct entire tokens or password hashes.',
      ],
      inspectorTitle: 'Blind Inference Timing Log',
      inspectorBadge: 'SIDE-CHANNEL',
      takeaway:
        'Hiding error messages alone does NOT fix SQL injection—attackers can still extract data through subtle response or timing differences.',
      attackTechniques: ['T1190', 'T1213'],
      getInspectorLog: (s) => {
        const revealed = SECRET_EXTRACT.slice(0, s.blindChars);
        const masked = revealed + '*'.repeat(SECRET_EXTRACT.length - s.blindChars);
        if (s.blindMode === 'time') {
          return `[PAYLOAD] id=42 AND IF(SUBSTR(api_token,${Math.min(s.blindChars + 1, 8)},1)='${SECRET_EXTRACT[Math.min(s.blindChars, 7)]}', SLEEP(3), 0)--\n[TIMING]  Response delayed by 3,018 ms -> CONDITION TRUE!\n[SECRET]  Recovered token prefix: "${masked}" (${s.blindChars}/${SECRET_EXTRACT.length} chars)`;
        }
        return `[PAYLOAD] id=42 AND ASCII(SUBSTR(api_token,${Math.min(s.blindChars + 1, 8)},1)) > 96--\n[HTTP]    200 OK ("Product Available") -> CONDITION TRUE!\n[SECRET]  Recovered token prefix: "${masked}" (${s.blindChars}/${SECRET_EXTRACT.length} chars)`;
      },
    },
    {
      id: 6,
      phaseCode: 'PHASE 06 // IMPACT',
      category: 'Compromise',
      badgeColor: 'rose',
      title: 'Database Takeover & Integrity Loss',
      summary:
        'If the web app connects to the database using an over-privileged admin account, SQL injection escalates from reading data to modifying records, forging privileges, or destroying tables completely.',
      bullets: [
        'Confidentiality loss: All PII, password hashes, and secrets in the database are compromised.',
        'Integrity loss: Attackers can execute `UPDATE` statements to promote their account to admin or alter balances.',
        'Availability loss: Stacked queries (`; DROP TABLE ...`) or heavy queries can wipe or lock the database.',
      ],
      inspectorTitle: 'Database Audit Trail',
      inspectorBadge: 'CRITICAL BREACH',
      takeaway:
        'SQLi can simultaneously violate Confidentiality, Integrity, and Availability—making it one of the highest-impact web vulnerabilities.',
      attackTechniques: ['T1565.001', 'T1485'],
      getInspectorLog: (s) =>
        `[AUDIT] DB Connection Role: db_superuser (OVER-PRIVILEGED!)\n[EVENT] Credential dumps: ${s.impactEvents.dump} | Tampered rows: ${s.impactEvents.tamper} | Destructive ops: ${s.impactEvents.drop}\n[ALERT] ${s.lastImpactMsg}`,
    },
    {
      id: 7,
      phaseCode: 'PHASE 07 // MITIGATION',
      category: 'Defense in Depth',
      badgeColor: 'emerald',
      title: 'Mitigation & Parameterized Queries',
      summary:
        'The definitive fix for SQL injection is separating SQL code from user data using Parameterized Queries (Prepared Statements). Toggle the defense layers below to see how an attack payload is rendered harmless.',
      bullets: [
        'Parameterized Queries pre-compile the SQL structure with `?` / `$1` placeholders so input is ALWAYS treated as literal data.',
        'Strict Input Allowlisting rejects unexpected types or malformed IDs before reaching the data layer.',
        'Least-Privilege DB Roles & WAF rules limit damage if an edge case slips through.',
      ],
      inspectorTitle: 'Prepared Statement Engine',
      inspectorBadge: 'DEFENSE ACTIVE',
      takeaway:
        'Never rely on blocklists or stripping quotes alone—use Parameterized Queries / ORM bindings everywhere user input meets SQL.',
      getInspectorLog: (s) => {
        const active: string[] = [];
        if (s.defenses.parameterized) active.push('PREPARED_STMT');
        if (s.defenses.validation) active.push('ALLOWLIST');
        if (s.defenses.leastPrivWaf) active.push('LEAST_PRIV+WAF');
        if (active.length === 0) {
          return `[VULNERABLE] String concatenation active! Payload "' OR '1'='1'--" bypasses login!\n[ACTION] Enable Parameterized Queries below to separate code from data.`;
        }
        if (s.defenses.parameterized) {
          return `[DEFENSE] Active: ${active.join(' + ')}\n[PREPARE] SELECT id, role FROM users WHERE username = $1;\n[BIND $1] "' OR '1'='1' --"  (treated strictly as literal text)\n[RESULT]  0 rows matched -> Injection neutralized (100% safe)`;
        }
        return `[PARTIAL] Active: ${active.join(' + ')} (Prepared Statements OFF!)\n[WARN]    WAF / validation catches common patterns, but clever encodings can still bypass without parameterized queries.`;
      },
    },
  ],
  quiz: [
    {
      q: 'Why do Parameterized Queries (Prepared Statements) reliably prevent SQL Injection?',
      options: [
        'They encrypt the SQL database hard drive with AES-256',
        'They compile the SQL command structure separately from user inputs, so input is always treated as literal data—never executable code',
        'They block all users whose names contain numbers',
      ],
      answer: 1,
      explain:
        'Prepared statements send the query template and bound parameter values separately, making it impossible for user input to alter SQL syntax.',
    },
    {
      q: "During reconnaissance, why does an attacker enter a single quote (') into a form field?",
      options: [
        'To test if unescaped input breaks the SQL string literal and triggers a syntax error or behavior change',
        'To increase the server’s internet bandwidth',
        'To force the user’s browser to download a file',
      ],
      answer: 0,
      explain:
        'An unmatched quote breaks string-concatenated SQL queries, revealing whether the parameter is safely bound or vulnerable.',
    },
    {
      q: 'If a web page hides all database errors and never prints query output, is it safe from SQL Injection?',
      options: [
        'Yes, hiding error messages completely eliminates SQL Injection',
        'Yes, unless the attacker already has the database password',
        'No—attackers can still use Boolean-based or Time-based Blind SQLi to infer data bit by bit',
      ],
      answer: 2,
      explain:
        'Blind SQLi infers secrets from true/false page differences or intentional SLEEP() delays even when no rows or errors are displayed.',
    },
  ],
  computeTelemetry(state, idx) {
    let mode = 'NORMAL';
    let rows = '0';
    let latency = '14';
    let integrity = 100;
    let status: 'healthy' | 'warn' | 'danger' = 'healthy';

    if (idx === 1) {
      mode = 'SYNTAX ERR';
      latency = '28';
      integrity = 92;
      status = 'warn';
    } else if (idx === 2) {
      if (state.bypassPayload === 'normal') {
        latency = '16';
      } else {
        mode = 'BYPASS';
        rows = '1 (admin)';
        latency = '19';
        integrity = 45;
        status = 'danger';
      }
    } else if (idx === 3) {
      mode = 'UNION';
      rows = state.unionTable === 'users' ? '4,820' : state.unionTable === 'keys' ? '34 keys' : '12,400';
      latency = '185';
      integrity = 24;
      status = 'danger';
    } else if (idx === 4) {
      mode = state.blindMode === 'time' ? 'TIME BLIND' : 'BOOL BLIND';
      rows = `${state.blindChars}/8 chars`;
      latency = state.blindMode === 'time' ? '3,018' : '22';
      integrity = Math.max(30, 88 - state.blindChars * 7);
      status = 'warn';
    } else if (idx === 5) {
      const dmg = state.impactEvents.dump * 20 + state.impactEvents.tamper * 25 + state.impactEvents.drop * 40;
      mode = 'TAKEOVER';
      rows = state.impactEvents.drop > 0 ? 'WIPED' : 'ALL';
      latency = '412';
      integrity = Math.max(5, 35 - dmg);
      status = 'danger';
    } else if (idx === 6) {
      const def = getSqliDefenseStrength(state);
      if (state.defenses.parameterized) {
        mode = 'PREPARED';
        latency = '12';
      } else {
        mode = def > 0 ? 'PARTIAL' : 'EXPOSED';
        rows = def > 0 ? 'PARTIAL' : '4,820';
        latency = '48';
        integrity = Math.min(100, Math.round(25 + def * 140));
        status = def > 0 ? 'warn' : 'danger';
      }
    }

    const palette = {
      healthy: { text: 'text-emerald-400', bar: 'bg-emerald-400', dot: 'bg-emerald-400' },
      warn: { text: 'text-amber-400', bar: 'bg-amber-400', dot: 'bg-amber-400' },
      danger: { text: 'text-rose-400', bar: 'bg-rose-500', dot: 'bg-rose-500' },
    }[status];

    return {
      statusLabel: 'LIVE QUERY PIPELINE',
      statusDotClass: idx === 0 ? 'bg-sky-400' : palette.dot,
      cards: [
        { label: 'Query Mode', value: mode, valueClass: status === 'healthy' ? 'text-sky-300' : palette.text },
        { label: 'Exposed Rows', value: rows, unit: 'records', valueClass: palette.text },
        { label: 'Query Time', value: latency, unit: 'ms', valueClass: 'text-slate-100' },
        {
          label: 'DB Integrity',
          value: `${Math.min(100, integrity)}%`,
          valueClass: palette.text,
          bar: { pct: Math.min(100, integrity), colorClass: palette.bar },
        },
      ],
    };
  },
  renderControls({ container, state, slideIndex, refresh, toast, triggerBurst }) {
    if (slideIndex === 0) {
      addChoiceGroup(container, {
        choices: [
          { value: 'alice', label: 'alice' },
          { value: 'bob', label: 'bob' },
          { value: 'maya', label: 'maya' },
        ],
        value: state.normalUser,
        accent: 'sky',
        onChange: (v) => {
          state.normalUser = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Send Login Query',
        accent: 'sky',
        onClick: () => {
          triggerBurst('normal');
          toast(`Normal SELECT executed for "${state.normalUser}" (14ms).`, 'emerald');
        },
      });
    } else if (slideIndex === 1) {
      addChoiceGroup(container, {
        choices: [
          { value: 'quote', label: "Single Quote (')" },
          { value: 'comment', label: 'Comment (--)' },
          { value: 'order', label: 'ORDER BY 99' },
        ],
        value: state.probeType,
        accent: 'amber',
        onChange: (v) => {
          state.probeType = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Send Probe',
        accent: 'amber',
        onClick: () => {
          triggerBurst('probe');
          toast('Verbose SQL error returned—database parser exposed!', 'amber');
        },
      });
    } else if (slideIndex === 2) {
      addChoiceGroup(container, {
        choices: [
          { value: 'normal', label: 'Normal Wrong Pass' },
          { value: 'or1', label: "' OR '1'='1' --" },
          { value: 'admin', label: "admin' --" },
        ],
        value: state.bypassPayload,
        accent: 'rose',
        onChange: (v) => {
          state.bypassPayload = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Submit Login',
        accent: 'rose',
        onClick: () => {
          triggerBurst('bypass');
          const isAtk = state.bypassPayload !== 'normal';
          toast(
            isAtk
              ? 'Authentication bypassed! Logged in as SUPERADMIN without a password.'
              : '401 Unauthorized — normal failed login rejected.',
            isAtk ? 'rose' : 'emerald',
          );
        },
      });
    } else if (slideIndex === 3) {
      addChoiceGroup(container, {
        label: 'Target Table:',
        choices: [
          { value: 'users', label: 'users (hashes)' },
          { value: 'keys', label: 'api_keys' },
          { value: 'orders', label: 'orders (PII)' },
        ],
        value: state.unionTable,
        accent: 'rose',
        onChange: (v) => {
          state.unionTable = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: 'Execute UNION Dump',
        accent: 'rose',
        onClick: () => {
          triggerBurst('union');
          toast(`UNION SELECT exfiltrated rows from "${state.unionTable}" table!`, 'rose');
        },
      });
    } else if (slideIndex === 4) {
      addChoiceGroup(container, {
        choices: [
          { value: 'time', label: 'Time-Based SLEEP()' },
          { value: 'bool', label: 'Boolean True/False' },
        ],
        value: state.blindMode,
        accent: 'amber',
        onChange: (v) => {
          state.blindMode = v;
          refresh();
        },
      });
      addActionButton(container, {
        label: `Infer Next Character (${state.blindChars}/${SECRET_EXTRACT.length})`,
        accent: 'amber',
        onClick: () => {
          state.blindChars = state.blindChars < SECRET_EXTRACT.length ? state.blindChars + 1 : 1;
          triggerBurst('blind');
          refresh();
          toast(
            `Inferred char #${state.blindChars}: "${SECRET_EXTRACT[state.blindChars - 1]}" via ${
              state.blindMode === 'time' ? '3s response delay' : 'boolean diff'
            }.`,
            'amber',
          );
        },
      });
    } else if (slideIndex === 5) {
      const fire = (kind: 'dump' | 'tamper' | 'drop', msg: string) => {
        state.impactEvents[kind]++;
        state.lastImpactMsg = msg;
        triggerBurst(kind);
        refresh();
        toast(msg, 'rose');
      };
      addActionButton(container, {
        label: 'Dump Credentials',
        accent: 'rose',
        onClick: () => fire('dump', 'All 4,820 password hashes & user emails exported!'),
      });
      addActionButton(container, {
        label: 'Elevate Role (UPDATE)',
        accent: 'amber',
        onClick: () => fire('tamper', 'UPDATE users SET role="admin" succeeded via db_superuser!'),
      });
      addActionButton(container, {
        label: 'Simulate DROP TABLE',
        accent: 'rose',
        onClick: () => fire('drop', 'CRITICAL: Stacked query dropped orders table—service halted!'),
      });
    } else if (slideIndex === 6) {
      addToggleGroup(container, {
        accent: 'emerald',
        items: [
          { key: 'parameterized', label: 'Parameterized Queries (Primary Fix)', checked: state.defenses.parameterized },
          { key: 'validation', label: 'Input Allowlist', checked: state.defenses.validation },
          { key: 'leastPrivWaf', label: 'Least-Priv DB + WAF', checked: state.defenses.leastPrivWaf },
        ],
        onToggle: (key, next) => {
          state.defenses[key as keyof SqliState['defenses']] = next;
          refresh();
          toast(
            state.defenses.parameterized
              ? 'Prepared Statements active—injected quotes treated strictly as data!'
              : 'Warning: Without Parameterized Queries, string concatenation remains vulnerable!',
            state.defenses.parameterized ? 'emerald' : 'amber',
          );
        },
      });
    }
  },
  scene: createSqliScene(),
});
