import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface MgmState {
  vishStage: 'osint' | 'call' | 'reset';
  esxiLocked: number;
  outageDay: number;
  compareMode: 'mgm' | 'caesars';
  ir: {
    isolate: boolean;
    rebuild: boolean;
    fbiOp: boolean;
  };
  hardening: {
    helpdeskId: boolean;
    fidoOkta: boolean;
    esxiIso: boolean;
  };
}

export function getMgmIrStrength(state: MgmState): number {
  return (state.ir.isolate ? 0.35 : 0) + (state.ir.rebuild ? 0.4 : 0) + (state.ir.fbiOp ? 0.25 : 0);
}

export function getMgmHardeningStrength(state: MgmState): number {
  return (
    (state.hardening.helpdeskId ? 0.42 : 0) +
    (state.hardening.fidoOkta ? 0.3 : 0) +
    (state.hardening.esxiIso ? 0.28 : 0)
  );
}

interface MgmPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'normal' | 'vish' | 'lock' | 'def';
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

const COLOR_MAP: Record<MgmPacket['type'], string> = {
  normal: '#38BDF8',
  vish: '#FBBF24',
  lock: '#FB7185',
  def: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    spider: { x: cw * 0.12, y: ch * 0.5 },
    helpdesk: { x: cw * 0.33, y: ch * 0.5 },
    okta: { x: cw * 0.58, y: ch * 0.32 },
    esxi: { x: cw * 0.58, y: ch * 0.72 },
    resorts: { x: cw * 0.85, y: ch * 0.5 },
  };
}

export function createMgmScene(): SceneController<MgmState> {
  let frameCount = 0;
  let packets: MgmPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: MgmPacket['type'],
    speed = 0.022,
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

  const addRipple = (x: number, y: number, color: string, maxR = 38) => {
    ripples.push({ x, y, r: 6, maxR, color, alpha: 0.9 });
  };

  return {
    clearTransient() {
      packets = [];
      ripples = [];
    },
    onBurst(kind, _state, _slideIndex, width, height) {
      const p = getPositions(width, height);
      if (kind === 'sso') spawn(p.okta, p.resorts, 'normal', 0.025, 'SSO OK');
      else if (kind === 'pivot') spawn(p.okta, p.esxi, 'vish', 0.028, 'VCENTER');
    },
    step(h: SceneCanvasHelpers, state: MgmState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const oktaPwned =
        (idx >= 2 && idx <= 5) ||
        (idx === 6 && !state.ir.rebuild) ||
        (idx === 7 && !state.hardening.helpdeskId && !state.hardening.fidoOkta);
      const esxiDown =
        idx === 3 ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.ir.rebuild) ||
        (idx === 7 && !state.hardening.helpdeskId && !state.hardening.esxiIso);

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 34 === 0) {
            spawn(p.okta, p.resorts, 'normal', 0.022, 'SSO');
            spawn(p.esxi, p.resorts, 'normal', 0.022, 'KEYS/POS');
          }
        } else if (idx === 1) {
          if (frameCount % 26 === 0) {
            spawn(p.spider, p.helpdesk, 'vish', 0.024, '10m CALL');
            spawn(p.helpdesk, p.okta, 'vish', 0.022, 'RESET MFA');
          }
        } else if (idx === 2) {
          if (frameCount % 24 === 0) {
            spawn(p.spider, p.okta, 'vish', 0.022, 'SUPER ADM');
            spawn(p.okta, p.esxi, 'vish', 0.024, 'VCENTER');
          }
        } else if (idx === 3) {
          if (frameCount % 16 === 0) {
            spawn(p.okta, p.esxi, 'lock', 0.028, 'ALPHV ELF');
            spawn(p.esxi, p.resorts, 'lock', 0.026, 'OFFLINE');
          }
        } else if (idx === 4 || idx === 5) {
          if (frameCount % 22 === 0) addRipple(p.resorts.x, p.resorts.y, '#F43F5E', 38);
        } else if (idx === 6) {
          if (state.ir.rebuild && frameCount % 30 === 0) {
            spawn(p.okta, p.resorts, 'def', 0.022, 'CLEAN SSO');
            spawn(p.esxi, p.resorts, 'def', 0.022, 'REBUILT');
          }
        } else if (idx === 7) {
          if (frameCount % 28 === 0) {
            if (state.hardening.helpdeskId) spawn(p.spider, p.helpdesk, 'def', 0.024, 'ID REJECT');
            else if (state.hardening.fidoOkta) spawn(p.helpdesk, p.okta, 'def', 0.024, 'FIDO2 LOCK');
            else spawn(p.spider, p.esxi, 'lock', 0.024, 'BREACH');
          }
        }
      }

      // Edges
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = idx === 1 ? 'rgba(245, 158, 11, 0.38)' : 'rgba(56, 189, 248, 0.24)';
      drawLine(p.spider, p.helpdesk);
      drawLine(p.helpdesk, p.okta);
      ctx.strokeStyle = esxiDown
        ? 'rgba(244, 63, 94, 0.36)'
        : idx >= 6
          ? 'rgba(16, 185, 129, 0.35)'
          : 'rgba(56, 189, 248, 0.24)';
      drawLine(p.okta, p.esxi);
      drawLine(p.okta, p.resorts);
      drawLine(p.esxi, p.resorts);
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
            if (pk.type === 'lock') addRipple(pk.tx, pk.ty, '#F43F5E', 26);
            else if (pk.type === 'def') addRipple(pk.tx, pk.ty, '#10B981', 22);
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
      drawCircleNode(
        p.spider.x,
        p.spider.y,
        16,
        '#1E1B2E',
        idx === 0 ? '#38BDF8' : '#F43F5E',
        idx === 0 ? 'Employee' : 'Scattered Sp.',
        idx === 0 ? '#7DD3FC' : '#FDA4AF',
      );
      drawBoxNode(
        p.helpdesk.x,
        p.helpdesk.y,
        82,
        44,
        idx === 7 && state.hardening.helpdeskId ? '#10B981' : idx === 1 ? '#F59E0B' : '#38BDF8',
        'IT Help Desk',
        idx === 7 && state.hardening.helpdeskId ? 'VIDEO ID' : 'PHONE KBV',
      );
      drawBoxNode(
        p.okta.x,
        p.okta.y,
        86,
        46,
        oktaPwned ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'Okta / Cloud',
        oktaPwned ? 'SUPER ADMIN' : 'FIDO2 SAFE',
      );
      drawBoxNode(
        p.esxi.x,
        p.esxi.y,
        86,
        46,
        esxiDown ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        '100+ ESXi',
        esxiDown ? 'ENCRYPTED' : 'ISOLATED',
      );
      drawBoxNode(
        p.resorts.x,
        p.resorts.y,
        88,
        48,
        esxiDown ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'MGM Strip',
        esxiDown ? 'PAPER OPS' : 'ONLINE',
      );
    },
  };
}
