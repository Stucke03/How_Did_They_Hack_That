import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface SqliState {
  normalUser: 'alice' | 'bob' | 'maya';
  probeType: 'quote' | 'comment' | 'order';
  bypassPayload: 'normal' | 'or1' | 'admin';
  unionTable: 'users' | 'keys' | 'orders';
  blindMode: 'time' | 'bool';
  blindChars: number;
  impactEvents: { dump: number; tamper: number; drop: number };
  lastImpactMsg: string;
  defenses: {
    parameterized: boolean;
    validation: boolean;
    leastPrivWaf: boolean;
  };
}

export function getSqliDefenseStrength(state: SqliState): number {
  let score = 0;
  if (state.defenses.parameterized) score += 0.72;
  if (state.defenses.validation) score += 0.14;
  if (state.defenses.leastPrivWaf) score += 0.14;
  return Math.min(1, score);
}

interface SqliPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'legit' | 'reply' | 'probe' | 'leak' | 'attack' | 'exfil' | 'blocked';
  label: string;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const COLOR_MAP: Record<SqliPacket['type'], string> = {
  legit: '#38BDF8',
  reply: '#34D399',
  probe: '#FBBF24',
  leak: '#F59E0B',
  attack: '#FB7185',
  exfil: '#F43F5E',
  blocked: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    client: { x: cw * 0.13, y: ch * 0.36 },
    attacker: { x: cw * 0.13, y: ch * 0.68 },
    webapp: { x: cw * 0.46, y: ch * 0.5 },
    shield: { x: cw * 0.65, y: ch * 0.5 },
    db: { x: cw * 0.84, y: ch * 0.5 },
  };
}

export function createSqliScene(): SceneController<SqliState> {
  let frameCount = 0;
  let packets: SqliPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: SqliPacket['type'],
    speed = 0.02,
    label = '',
  ) => {
    packets.push({
      sx: from.x,
      sy: from.y,
      tx: to.x,
      ty: to.y,
      t: 0,
      speed: speed * (0.9 + Math.random() * 0.2),
      type,
      label,
    });
  };

  const addRipple = (x: number, y: number, color: string, maxR = 42) => {
    ripples.push({ x, y, r: 6, maxR, color, alpha: 0.9 });
  };

  return {
    clearTransient() {
      packets = [];
      ripples = [];
    },
    onBurst(kind, state, _slideIndex, width, height) {
      const p = getPositions(width, height);
      if (kind === 'normal') spawn(p.client, p.webapp, 'legit', 0.025, state.normalUser);
      else if (kind === 'probe') spawn(p.attacker, p.webapp, 'probe', 0.028, state.probeType.toUpperCase());
      else if (kind === 'bypass') {
        const isAtk = state.bypassPayload !== 'normal';
        spawn(p.attacker, p.webapp, isAtk ? 'attack' : 'legit', 0.026, isAtk ? 'BYPASS' : '401');
      } else if (kind === 'union') {
        for (let i = 0; i < 3; i++) spawn(p.attacker, p.webapp, 'attack', 0.024 + i * 0.004, 'UNION');
      } else if (kind === 'blind') {
        spawn(p.attacker, p.webapp, 'probe', 0.018, `CHAR#${state.blindChars}`);
      } else if (kind) {
        spawn(p.attacker, p.webapp, 'attack', 0.03, kind.toUpperCase());
      }
    },
    step(h: SceneCanvasHelpers, state: SqliState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawCircleNode, roundRect } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const dbDanger =
        (idx === 2 && state.bypassPayload !== 'normal') ||
        idx === 3 ||
        idx === 5 ||
        (idx === 6 && !state.defenses.parameterized);
      const dbGlow = dbDanger
        ? 'rgba(244, 63, 94, 0.15)'
        : idx === 6
          ? 'rgba(16, 185, 129, 0.15)'
          : 'rgba(56, 189, 248, 0.12)';
      const grad = ctx.createRadialGradient(p.db.x, p.db.y, 10, p.db.x, p.db.y, 95);
      grad.addColorStop(0, dbGlow);
      grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 34 === 0) spawn(p.client, p.webapp, 'legit', 0.02, state.normalUser);
        } else if (idx === 1) {
          if (frameCount % 32 === 0) spawn(p.attacker, p.webapp, 'probe', 0.022, "'");
          if (frameCount % 65 === 0) spawn(p.client, p.webapp, 'legit', 0.018);
        } else if (idx === 2) {
          const isAtk = state.bypassPayload !== 'normal';
          if (frameCount % 28 === 0) spawn(p.attacker, p.webapp, isAtk ? 'attack' : 'legit', 0.022, isAtk ? 'OR 1=1' : 'pass');
        } else if (idx === 3) {
          if (frameCount % 22 === 0) spawn(p.attacker, p.webapp, 'attack', 0.024, 'UNION');
        } else if (idx === 4) {
          const interval = state.blindMode === 'time' ? 42 : 24;
          if (frameCount % interval === 0) {
            spawn(p.attacker, p.webapp, 'probe', state.blindMode === 'time' ? 0.013 : 0.022, state.blindMode === 'time' ? 'SLEEP' : 'BOOL');
          }
        } else if (idx === 5) {
          if (frameCount % 16 === 0) spawn(p.attacker, p.webapp, 'attack', 0.026, 'EXEC');
          if (frameCount % 52 === 0) spawn(p.client, p.webapp, 'legit', 0.018);
        } else if (idx === 6) {
          if (frameCount % 24 === 0) spawn(p.attacker, p.webapp, 'attack', 0.023, "' OR 1=1");
          if (frameCount % 38 === 0) spawn(p.client, p.webapp, 'legit', 0.02);
        }
      }

      // Pipeline connections
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      drawLine(p.client, p.webapp);
      if (idx >= 1) {
        ctx.strokeStyle = idx === 1 || idx === 4 ? 'rgba(245, 158, 11, 0.28)' : 'rgba(244, 63, 94, 0.28)';
        drawLine(p.attacker, p.webapp);
      }
      ctx.strokeStyle = dbDanger
        ? 'rgba(244, 63, 94, 0.35)'
        : idx === 6
          ? 'rgba(16, 185, 129, 0.35)'
          : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 2.2;
      drawLine(p.webapp, p.db);
      ctx.restore();

      // Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (!staticOnly) {
          rp.r += 1.4;
          rp.alpha -= 0.025;
        }
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const pk = packets[i];
        if (!staticOnly) pk.t += pk.speed;
        if (pk.t >= 1) {
          if (!staticOnly) {
            if (Math.hypot(pk.tx - p.webapp.x, pk.ty - p.webapp.y) < 5) {
              if (idx === 6 && pk.type === 'attack') {
                const def = getSqliDefenseStrength(state);
                if (state.defenses.parameterized || Math.random() < def) {
                  spawn(p.webapp, p.shield, 'blocked', 0.028);
                } else {
                  spawn(p.webapp, p.db, 'attack', 0.025);
                }
              } else {
                spawn(p.webapp, p.db, pk.type, pk.speed * 1.15);
              }
            } else if (Math.hypot(pk.tx - p.shield.x, pk.ty - p.shield.y) < 5) {
              addRipple(p.shield.x, p.shield.y + (Math.random() * 28 - 14), '#10B981', 24);
            } else if (Math.hypot(pk.tx - p.db.x, pk.ty - p.db.y) < 5) {
              if (pk.type === 'legit') spawn(p.db, p.client, 'reply', 0.022);
              else if (pk.type === 'probe') {
                addRipple(p.db.x, p.db.y, '#F59E0B', 28);
                spawn(p.db, p.attacker, 'leak', 0.022);
              } else if (pk.type === 'attack') {
                addRipple(p.db.x, p.db.y, '#F43F5E', 34);
                spawn(p.db, p.attacker, 'exfil', 0.024);
              }
            }
          }
          packets.splice(i, 1);
          continue;
        }
        const x = pk.sx + (pk.tx - pk.sx) * pk.t;
        const y = pk.sy + (pk.ty - pk.sy) * pk.t;
        const col = COLOR_MAP[pk.type];
        ctx.save();
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x, y, pk.type === 'exfil' ? 4.4 : 3.6, 0, Math.PI * 2);
        ctx.fill();
        if (pk.label && pk.t > 0.18 && pk.t < 0.82) {
          ctx.shadowBlur = 0;
          ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = '#E2E8F0';
          ctx.textAlign = 'center';
          ctx.fillText(pk.label, x, y - 8);
        }
        ctx.restore();
      }
      if (packets.length > 180) packets.splice(0, packets.length - 180);

      // Nodes
      drawCircleNode(p.client.x, p.client.y, 15, '#0F172A', '#38BDF8', 'Legit Client', '#7DD3FC');
      if (idx >= 1) {
        drawCircleNode(p.attacker.x, p.attacker.y, 16, '#1E1B2E', '#F43F5E', 'Attacker', '#FDA4AF');
      }

      // Web App
      ctx.save();
      const appSafe = idx === 0 || (idx === 6 && state.defenses.parameterized);
      const appStroke = appSafe ? (idx === 6 ? '#10B981' : '#38BDF8') : '#F59E0B';
      roundRect(p.webapp.x - 36, p.webapp.y - 26, 72, 52, 10);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = appStroke;
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Web App', p.webapp.x, p.webapp.y - 4);
      ctx.fillStyle = appSafe ? '#6EE7B7' : '#FCD34D';
      ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(idx === 6 && state.defenses.parameterized ? 'BIND($1)' : 'CONCAT(+)', p.webapp.x, p.webapp.y + 12);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('Query Builder', p.webapp.x, p.webapp.y + 42);
      ctx.restore();

      // Shield Wall on Slide 7
      if (idx === 6) {
        const def = getSqliDefenseStrength(state);
        const active = def > 0;
        ctx.save();
        ctx.strokeStyle = active ? '#10B981' : '#475569';
        ctx.lineWidth = active ? 4 : 2;
        ctx.setLineDash(active ? [] : [6, 6]);
        ctx.shadowColor = active ? '#10B981' : 'transparent';
        ctx.shadowBlur = active ? 14 : 0;
        ctx.beginPath();
        ctx.moveTo(p.shield.x, ch * 0.16);
        ctx.lineTo(p.shield.x, ch * 0.84);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = active ? '#064E3B' : '#1E293B';
        ctx.strokeStyle = active ? '#10B981' : '#475569';
        ctx.lineWidth = 1;
        roundRect(p.shield.x - 46, ch * 0.06, 92, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? '#6EE7B7' : '#94A3B8';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          state.defenses.parameterized ? 'PARAM SAFE' : active ? `WAF ${Math.round(def * 100)}%` : 'NO DEFENSE',
          p.shield.x,
          ch * 0.06 + 14,
        );
        ctx.restore();
      }

      // SQL Database Cylinder
      ctx.save();
      const dbStroke = dbDanger ? '#F43F5E' : idx === 6 ? '#10B981' : '#38BDF8';
      const dbFill = dbDanger ? 'rgba(244, 63, 94, 0.16)' : '#0F172A';
      if (dbDanger) {
        const pulse = 36 + Math.sin(frameCount * 0.12) * 5;
        ctx.beginPath();
        ctx.arc(p.db.x, p.db.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      roundRect(p.db.x - 28, p.db.y - 28, 56, 56, 10);
      ctx.fillStyle = dbFill;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = dbStroke;
      ctx.stroke();
      ctx.strokeStyle = dbStroke;
      ctx.lineWidth = 1.4;
      [-10, 2, 14].forEach((dy) => {
        ctx.beginPath();
        ctx.ellipse(p.db.x, p.db.y + dy, 16, 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SQL Database', p.db.x, p.db.y + 44);
      const dbStatus =
        idx === 0
          ? 'HEALTHY'
          : idx === 1
            ? 'ERROR LEAK'
            : idx === 2
              ? state.bypassPayload === 'normal'
                ? 'AUTH OK'
                : 'BYPASSED'
              : idx === 3
                ? 'DUMPING ROWS'
                : idx === 4
                  ? state.blindMode === 'time'
                    ? 'SLEEP DELAY'
                    : 'PROBING'
                  : idx === 5
                    ? 'COMPROMISED'
                    : state.defenses.parameterized
                      ? 'PROTECTED'
                      : 'AT RISK';
      ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = dbDanger ? '#FDA4AF' : idx === 1 || idx === 4 ? '#FCD34D' : '#6EE7B7';
      ctx.fillText(dbStatus, p.db.x, p.db.y + 58);
      ctx.restore();
    },
  };
}
