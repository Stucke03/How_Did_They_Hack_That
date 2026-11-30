import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface XssState {
  normalComment: string;
  probeKind: 'tag' | 'attr' | 'img';
  xssType: 'stored' | 'reflected' | 'dom';
  victimCount: number;
  stealTarget: 'cookie' | 'jwt';
  stolenCount: number;
  impactCount: number;
  lastImpactAction: string;
  defenses: { encoding: boolean; csp: boolean; httpOnly: boolean };
}

export function getXssDefenseStrength(state: XssState): number {
  let s = 0;
  if (state.defenses.encoding) s += 0.55;
  if (state.defenses.csp) s += 0.3;
  if (state.defenses.httpOnly) s += 0.15;
  return Math.min(1, s);
}

interface XssPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'legit' | 'probe' | 'attack' | 'exfil' | 'blocked';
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

const COLORS: Record<XssPacket['type'], string> = {
  legit: '#38BDF8',
  probe: '#FBBF24',
  attack: '#FB7185',
  exfil: '#F43F5E',
  blocked: '#10B981',
};

function getPos(cw: number, ch: number) {
  return {
    attacker: { x: cw * 0.13, y: ch * 0.28 },
    collector: { x: cw * 0.13, y: ch * 0.74 },
    webapp: { x: cw * 0.45, y: ch * 0.48 },
    shield: { x: cw * 0.65, y: ch * 0.48 },
    victim: { x: cw * 0.84, y: ch * 0.48 },
  };
}

export function createXssScene(): SceneController<XssState> {
  let frameCount = 0;
  let packets: XssPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: XssPacket['type'],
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
    onBurst(kind, state, _idx, width, height) {
      const p = getPos(width, height);
      if (kind === 'comment') spawn(p.webapp, p.victim, 'legit', 0.025, 'TEXT');
      else if (kind === 'probe') spawn(p.attacker, p.webapp, 'probe', 0.028, state.probeKind.toUpperCase());
      else if (kind === 'steal') spawn(p.victim, p.collector, 'exfil', 0.025, state.stealTarget.toUpperCase());
      else if (kind === 'hijack') spawn(p.collector, p.webapp, 'attack', 0.028, 'HIJACK');
      else if (kind === 'overlay') spawn(p.webapp, p.victim, 'attack', 0.028, 'PHISH');
    },
    step(h: SceneCanvasHelpers, state: XssState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawCircleNode, roundRect } = h;
      if (!staticOnly) frameCount++;
      const p = getPos(cw, ch);

      const victimCompromised = idx === 3 || idx === 4 || idx === 5 || (idx === 6 && getXssDefenseStrength(state) < 0.5);
      const glowColor = victimCompromised
        ? 'rgba(244, 63, 94, 0.15)'
        : idx === 6
          ? 'rgba(16, 185, 129, 0.14)'
          : 'rgba(56, 189, 248, 0.12)';
      const g = ctx.createRadialGradient(p.victim.x, p.victim.y, 10, p.victim.x, p.victim.y, 95);
      g.addColorStop(0, glowColor);
      g.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);

      if (!staticOnly) {
        if (idx === 0 && frameCount % 36 === 0) spawn(p.webapp, p.victim, 'legit', 0.02, 'TEXT');
        else if (idx === 1 && frameCount % 32 === 0) spawn(p.attacker, p.webapp, 'probe', 0.024, '<b>');
        else if (idx === 2 && frameCount % 30 === 0) {
          if (state.xssType === 'dom') spawn(p.attacker, p.victim, 'attack', 0.018, '#hash');
          else spawn(p.attacker, p.webapp, 'attack', 0.024, '<script>');
        } else if (idx === 3 && frameCount % 26 === 0) spawn(p.webapp, p.victim, 'attack', 0.022, 'JS EXEC');
        else if (idx === 4 && frameCount % 28 === 0) spawn(p.webapp, p.victim, 'attack', 0.022, 'STEAL');
        else if (idx === 5) {
          if (frameCount % 22 === 0) spawn(p.collector, p.webapp, 'attack', 0.024, 'REPLAY');
          if (frameCount % 44 === 0) spawn(p.victim, p.collector, 'exfil', 0.02, 'DATA');
        } else if (idx === 6) {
          if (frameCount % 26 === 0) spawn(p.attacker, p.webapp, 'attack', 0.024, '<script>');
          if (frameCount % 42 === 0) spawn(p.webapp, p.victim, 'legit', 0.02, 'SAFE');
        }
      }

      ctx.save();
      ctx.lineWidth = 1.6;
      if (idx >= 1) {
        ctx.strokeStyle = idx === 1 ? 'rgba(245, 158, 11, 0.28)' : 'rgba(244, 63, 94, 0.25)';
        drawLine(p.attacker, p.webapp);
      }
      ctx.strokeStyle = victimCompromised
        ? 'rgba(244, 63, 94, 0.32)'
        : idx === 6
          ? 'rgba(16, 185, 129, 0.32)'
          : 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 2.2;
      drawLine(p.webapp, p.victim);
      if (idx >= 4) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = idx === 6 && state.defenses.httpOnly ? 'rgba(100, 116, 139, 0.25)' : 'rgba(244, 63, 94, 0.35)';
        ctx.lineWidth = 1.5;
        drawLine(p.victim, p.collector);
        ctx.setLineDash([]);
      }
      ctx.restore();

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

      for (let i = packets.length - 1; i >= 0; i--) {
        const pk = packets[i];
        if (!staticOnly) pk.t += pk.speed;
        if (pk.t >= 1) {
          if (!staticOnly) {
            if (Math.hypot(pk.tx - p.webapp.x, pk.ty - p.webapp.y) < 5) {
              if (idx === 1) spawn(p.webapp, p.victim, 'probe', 0.022, 'RAW');
              else if (idx === 2) {
                addRipple(p.webapp.x, p.webapp.y, '#F59E0B', 26);
                spawn(p.webapp, p.victim, 'attack', 0.02, 'PLANTED');
              } else if (idx === 6 && pk.type === 'attack') {
                if (state.defenses.encoding || state.defenses.csp) spawn(p.webapp, p.shield, 'blocked', 0.028);
                else spawn(p.webapp, p.victim, 'attack', 0.022);
              }
            } else if (Math.hypot(pk.tx - p.shield.x, pk.ty - p.shield.y) < 5) {
              addRipple(p.shield.x, p.shield.y + (Math.random() * 26 - 13), '#10B981', 22);
            } else if (Math.hypot(pk.tx - p.victim.x, pk.ty - p.victim.y) < 5) {
              if (pk.type === 'attack') {
                addRipple(p.victim.x, p.victim.y, '#F43F5E', 32);
                if (idx === 4 || (idx === 6 && !state.defenses.httpOnly && !state.defenses.encoding && !state.defenses.csp)) {
                  spawn(p.victim, p.collector, 'exfil', 0.022, state.stealTarget === 'cookie' ? 'COOKIE' : 'JWT');
                }
              } else if (pk.type === 'legit') {
                addRipple(p.victim.x, p.victim.y, '#38BDF8', 20);
              }
            } else if (Math.hypot(pk.tx - p.collector.x, pk.ty - p.collector.y) < 5) {
              addRipple(p.collector.x, p.collector.y, '#F43F5E', 24);
            }
          }
          packets.splice(i, 1);
          continue;
        }
        const x = pk.sx + (pk.tx - pk.sx) * pk.t;
        const y = pk.sy + (pk.ty - pk.sy) * pk.t;
        const col = COLORS[pk.type];
        ctx.save();
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x, y, pk.type === 'exfil' ? 4.3 : 3.6, 0, Math.PI * 2);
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

      if (idx >= 1) drawCircleNode(p.attacker.x, p.attacker.y, 16, '#1E1B2E', '#F43F5E', 'Attacker', '#FDA4AF');
      if (idx >= 4) drawCircleNode(p.collector.x, p.collector.y, 15, '#1E1B2E', '#F59E0B', 'Collector C2', '#FCD34D');

      // Web App
      ctx.save();
      roundRect(p.webapp.x - 34, p.webapp.y - 24, 68, 48, 10);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = idx === 6 && state.defenses.encoding ? '#10B981' : '#38BDF8';
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Web App', p.webapp.x, p.webapp.y - 2);
      ctx.fillStyle = idx === 6 && state.defenses.encoding ? '#6EE7B7' : '#94A3B8';
      ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(idx === 6 && state.defenses.encoding ? 'ESCAPED' : 'HTML OUT', p.webapp.x, p.webapp.y + 12);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('shop.example', p.webapp.x, p.webapp.y + 40);
      ctx.restore();

      if (idx === 6) {
        const def = getXssDefenseStrength(state);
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
        ctx.fillText(active ? `CSP+ENC ${Math.round(def * 100)}%` : 'UNPROTECTED', p.shield.x, ch * 0.06 + 14);
        ctx.restore();
      }

      // Victim Browser
      ctx.save();
      const vStroke = victimCompromised ? '#F43F5E' : idx === 6 ? '#10B981' : '#38BDF8';
      const vFill = victimCompromised ? 'rgba(244, 63, 94, 0.16)' : '#0F172A';
      if (victimCompromised) {
        const pulse = 36 + Math.sin(frameCount * 0.13) * 5;
        ctx.beginPath();
        ctx.arc(p.victim.x, p.victim.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      roundRect(p.victim.x - 32, p.victim.y - 26, 64, 52, 9);
      ctx.fillStyle = vFill;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = vStroke;
      ctx.stroke();
      ctx.fillStyle = vStroke;
      ctx.fillRect(p.victim.x - 22, p.victim.y - 16, 44, 3);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('DOM+SID', p.victim.x, p.victim.y + 8);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillText('Victim Browser', p.victim.x, p.victim.y + 42);
      ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = victimCompromised ? '#FDA4AF' : '#6EE7B7';
      ctx.fillText(victimCompromised ? 'SCRIPT EXEC' : idx === 6 ? 'SANDBOXED' : 'CLEAN DOM', p.victim.x, p.victim.y + 56);
      ctx.restore();
    },
  };
}
