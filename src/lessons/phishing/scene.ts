import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface PhishingState {
  domainStyle: 'typo' | 'sub' | 'tld';
  lureType: 'it' | 'payroll' | 'doc';
  batchSize: number;
  capturedCreds: number;
  becCount: number;
  lastBecAction: string;
  defenses: {
    dmarc: boolean;
    fido2: boolean;
    training: boolean;
  };
}

export function getPhishingDefenseStrength(state: PhishingState): number {
  let score = 0;
  if (state.defenses.dmarc) score += 0.35;
  if (state.defenses.fido2) score += 0.45;
  if (state.defenses.training) score += 0.2;
  return Math.min(1, score);
}

interface Point {
  x: number;
  y: number;
}

interface PhishPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'legit' | 'lure' | 'cred' | 'blocked';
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

const COLOR_MAP: Record<PhishPacket['type'], string> = {
  legit: '#38BDF8',
  lure: '#FBBF24',
  cred: '#FB7185',
  blocked: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    attacker: { x: cw * 0.12, y: ch * 0.28 },
    proxy: { x: cw * 0.44, y: ch * 0.72 },
    gateway: { x: cw * 0.44, y: ch * 0.28 },
    shield: { x: cw * 0.65, y: ch * 0.5 },
    employee: { x: cw * 0.84, y: ch * 0.28 },
    sso: { x: cw * 0.84, y: ch * 0.72 },
  };
}

export function createPhishingScene(): SceneController<PhishingState> {
  let frameCount = 0;
  let packets: PhishPacket[] = [];
  let ripples: Ripple[] = [];

  const spawnPacket = (
    from: Point,
    to: Point,
    type: PhishPacket['type'],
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

  const addRipple = (x: number, y: number, color: string, maxR = 40) => {
    ripples.push({ x, y, r: 6, maxR, color, alpha: 0.9 });
  };

  return {
    clearTransient() {
      packets = [];
      ripples = [];
    },
    onBurst(kind, _state, _slideIndex, width, height) {
      const p = getPositions(width, height);
      if (kind === 'legit') {
        spawnPacket(p.gateway, p.employee, 'legit', 0.026, 'DKIM OK');
        spawnPacket(p.employee, p.sso, 'legit', 0.026, 'HTTPS');
      } else if (kind === 'victim_login') {
        spawnPacket(p.employee, p.proxy, 'cred', 0.026, 'OTP+PWD');
      } else if (kind === 'bec_rule') {
        spawnPacket(p.attacker, p.sso, 'cred', 0.026, 'RULE');
      } else if (kind === 'bec_wire') {
        spawnPacket(p.sso, p.gateway, 'lure', 0.026, 'WIRE');
      }
    },
    step(h: SceneCanvasHelpers, state: PhishingState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode, roundRect } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);
      const def = getPhishingDefenseStrength(state);

      const empDanger = idx === 4 || idx === 5 || (idx === 6 && def < 0.4);
      const glow = empDanger
        ? 'rgba(244, 63, 94, 0.14)'
        : idx === 6
          ? 'rgba(16, 185, 129, 0.14)'
          : 'rgba(56, 189, 248, 0.12)';
      const grad = ctx.createRadialGradient(p.employee.x, p.employee.y, 10, p.employee.x, p.employee.y, 90);
      grad.addColorStop(0, glow);
      grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 38 === 0) spawnPacket(p.gateway, p.employee, 'legit', 0.02, 'MAIL');
          if (frameCount % 48 === 0) spawnPacket(p.employee, p.sso, 'legit', 0.022, 'SSO');
        } else if (idx === 1) {
          if (frameCount % 34 === 0) spawnPacket(p.attacker, p.proxy, 'lure', 0.022, 'CLONE');
        } else if (idx === 2) {
          if (frameCount % 28 === 0) spawnPacket(p.attacker, p.proxy, 'lure', 0.024, 'AITM');
          if (frameCount % 44 === 0) spawnPacket(p.proxy, p.sso, 'lure', 0.02, 'TEST');
        } else if (idx === 3) {
          const rate = Math.max(12, Math.round(36 - state.batchSize / 12));
          if (frameCount % rate === 0) spawnPacket(p.attacker, p.gateway, 'lure', 0.024, 'PHISH');
        } else if (idx === 4) {
          if (frameCount % 28 === 0) spawnPacket(p.employee, p.proxy, 'cred', 0.022, 'PWD+OTP');
        } else if (idx === 5) {
          if (frameCount % 26 === 0) spawnPacket(p.attacker, p.sso, 'cred', 0.02, 'TOKEN');
          if (frameCount % 40 === 0) spawnPacket(p.sso, p.gateway, 'lure', 0.022, 'BEC');
        } else if (idx === 6) {
          if (frameCount % 26 === 0) spawnPacket(p.attacker, p.gateway, 'lure', 0.024, 'SPOOF');
          if (frameCount % 34 === 0) spawnPacket(p.employee, p.sso, 'legit', 0.022, 'FIDO2');
        }
      }

      // Connections
      ctx.save();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      drawLine(p.gateway, p.employee);
      drawLine(p.employee, p.sso);
      if (idx >= 1) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
        drawLine(p.attacker, p.proxy);
        drawLine(p.attacker, p.gateway);
      }
      if (idx >= 2) {
        ctx.strokeStyle = idx >= 4 && idx <= 5 ? 'rgba(244, 63, 94, 0.35)' : 'rgba(245, 158, 11, 0.22)';
        drawLine(p.employee, p.proxy);
        drawLine(p.proxy, p.sso);
      }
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
            if (Math.hypot(pk.tx - p.gateway.x, pk.ty - p.gateway.y) < 5) {
              if (idx === 3) {
                spawnPacket(p.gateway, p.employee, 'lure', 0.022, 'INBOX');
              } else if (idx === 6 && pk.type === 'lure') {
                if (state.defenses.dmarc) {
                  spawnPacket(p.gateway, p.shield, 'blocked', 0.03);
                } else {
                  spawnPacket(p.gateway, p.employee, 'lure', 0.022, 'LURE');
                }
              }
            } else if (Math.hypot(pk.tx - p.shield.x, pk.ty - p.shield.y) < 5) {
              addRipple(p.shield.x, p.shield.y + (Math.random() * 40 - 20), '#10B981', 22);
            } else if (Math.hypot(pk.tx - p.proxy.x, pk.ty - p.proxy.y) < 5 && pk.type === 'cred') {
              addRipple(p.proxy.x, p.proxy.y, '#F43F5E', 28);
              spawnPacket(p.proxy, p.sso, 'cred', 0.024, 'RELAY');
              spawnPacket(p.proxy, p.attacker, 'cred', 0.022, 'COOKIE');
            } else if (Math.hypot(pk.tx - p.employee.x, pk.ty - p.employee.y) < 5) {
              if (idx === 6 && pk.type === 'lure' && state.defenses.fido2) {
                addRipple(p.employee.x, p.employee.y, '#10B981', 26);
              } else if (pk.type === 'lure') {
                addRipple(p.employee.x, p.employee.y, '#F59E0B', 24);
              }
            } else if (Math.hypot(pk.tx - p.sso.x, pk.ty - p.sso.y) < 5) {
              addRipple(p.sso.x, p.sso.y, pk.type === 'cred' ? '#F43F5E' : '#10B981', 24);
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
        ctx.arc(x, y, 3.8, 0, Math.PI * 2);
        ctx.fill();
        if (pk.label && pk.t > 0.2 && pk.t < 0.8) {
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
      if (idx >= 1) {
        drawCircleNode(p.attacker.x, p.attacker.y, 16, '#1E1B2E', '#F43F5E', 'Attacker', '#FDA4AF');
      }
      drawBoxNode(
        p.gateway.x,
        p.gateway.y,
        68,
        40,
        idx === 6 && state.defenses.dmarc ? '#10B981' : '#38BDF8',
        'Mail GW',
        idx === 6 && state.defenses.dmarc ? 'DMARC=REJ' : 'SMTP',
      );
      if (idx >= 1) {
        drawBoxNode(
          p.proxy.x,
          p.proxy.y,
          82,
          42,
          idx >= 4 && idx <= 5 ? '#F43F5E' : '#F59E0B',
          'AitM Proxy',
          'acrne-corp.co',
        );
      }

      if (idx === 6) {
        const active = def > 0;
        ctx.save();
        ctx.strokeStyle = active ? '#10B981' : '#475569';
        ctx.lineWidth = active ? 4 : 2;
        ctx.setLineDash(active ? [] : [6, 6]);
        ctx.shadowColor = active ? '#10B981' : 'transparent';
        ctx.shadowBlur = active ? 14 : 0;
        ctx.beginPath();
        ctx.moveTo(p.shield.x, ch * 0.12);
        ctx.lineTo(p.shield.x, ch * 0.88);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = active ? '#064E3B' : '#1E293B';
        ctx.strokeStyle = active ? '#10B981' : '#475569';
        ctx.lineWidth = 1;
        roundRect(p.shield.x - 48, ch * 0.03, 96, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? '#6EE7B7' : '#94A3B8';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(active ? `GUARD ${Math.round(def * 100)}%` : 'SHIELD OFF', p.shield.x, ch * 0.03 + 14);
        ctx.restore();
      }

      drawCircleNode(
        p.employee.x,
        p.employee.y,
        17,
        empDanger ? 'rgba(244,63,94,0.2)' : '#0F172A',
        empDanger ? '#F43F5E' : idx === 6 ? '#10B981' : '#38BDF8',
        'Employee',
        empDanger ? '#FDA4AF' : '#7DD3FC',
      );
      drawBoxNode(
        p.sso.x,
        p.sso.y,
        76,
        44,
        idx === 5 ? '#F43F5E' : idx === 6 && state.defenses.fido2 ? '#10B981' : '#38BDF8',
        'Real SSO',
        idx === 6 && state.defenses.fido2 ? 'FIDO2 LOCK' : 'acme-corp',
      );
    },
  };
}
