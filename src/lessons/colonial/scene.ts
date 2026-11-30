import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface ColonialState {
  exfilGb: number;
  shutdownDay: number;
  recoveryView: 'decryptor' | 'backup';
  ir: {
    restart: boolean;
    fbiSeize: boolean;
    tsaEo: boolean;
  };
  hardening: {
    mfaVpn: boolean;
    itOtFallback: boolean;
    dlpBackup: boolean;
  };
}

export function getColonialIrStrength(state: ColonialState): number {
  return (state.ir.restart ? 0.35 : 0) + (state.ir.fbiSeize ? 0.4 : 0) + (state.ir.tsaEo ? 0.25 : 0);
}

export function getColonialHardeningStrength(state: ColonialState): number {
  return (
    (state.hardening.mfaVpn ? 0.45 : 0) +
    (state.hardening.itOtFallback ? 0.3 : 0) +
    (state.hardening.dlpBackup ? 0.25 : 0)
  );
}

interface ColonialPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'fuel' | 'exfil' | 'ransom' | 'fbi';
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

const COLOR_MAP: Record<ColonialPacket['type'], string> = {
  fuel: '#38BDF8',
  exfil: '#FBBF24',
  ransom: '#FB7185',
  fbi: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    darkside: { x: cw * 0.12, y: ch * 0.32 },
    fbi: { x: cw * 0.12, y: ch * 0.74 },
    vpn: { x: cw * 0.34, y: ch * 0.32 },
    itBilling: { x: cw * 0.58, y: ch * 0.32 },
    otPipe: { x: cw * 0.58, y: ch * 0.74 },
    eastCoast: { x: cw * 0.85, y: ch * 0.74 },
  };
}

export function createColonialScene(): SceneController<ColonialState> {
  let frameCount = 0;
  let packets: ColonialPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: ColonialPacket['type'],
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
      if (kind === 'fuel') spawn(p.otPipe, p.eastCoast, 'fuel', 0.025, '2.5M bbl');
      else if (kind === 'vpn') spawn(p.darkside, p.vpn, 'exfil', 0.028, 'NO MFA');
      else if (kind === 'encrypt') spawn(p.vpn, p.itBilling, 'ransom', 0.03, 'LOCKED');
    },
    step(h: SceneCanvasHelpers, state: ColonialState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const pipeHalted =
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.ir.restart) ||
        (idx === 7 && !state.hardening.mfaVpn && !state.hardening.itOtFallback);
      const itLocked =
        idx === 3 ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.ir.restart) ||
        (idx === 7 && !state.hardening.mfaVpn);

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 26 === 0) spawn(p.otPipe, p.eastCoast, 'fuel', 0.022, 'FUEL');
        } else if (idx === 1) {
          if (frameCount % 28 === 0) spawn(p.darkside, p.vpn, 'exfil', 0.024, 'LEAKED PWD');
          if (frameCount % 34 === 0) spawn(p.otPipe, p.eastCoast, 'fuel', 0.02, 'FUEL');
        } else if (idx === 2) {
          if (frameCount % 24 === 0) {
            spawn(p.vpn, p.itBilling, 'exfil', 0.024, 'STAGE');
            spawn(p.itBilling, p.darkside, 'exfil', 0.02, '100GB');
          }
          if (frameCount % 34 === 0) spawn(p.otPipe, p.eastCoast, 'fuel', 0.02, 'FUEL');
        } else if (idx === 3) {
          if (frameCount % 18 === 0) spawn(p.vpn, p.itBilling, 'ransom', 0.028, 'ENCRYPT');
        } else if (idx === 4) {
          if (frameCount % 28 === 0) addRipple(p.otPipe.x, p.otPipe.y, '#F59E0B', 32);
        } else if (idx === 5) {
          if (frameCount % 28 === 0) spawn(p.itBilling, p.darkside, 'exfil', 0.022, '75 BTC');
        } else if (idx === 6) {
          if (state.ir.fbiSeize && frameCount % 30 === 0) spawn(p.darkside, p.fbi, 'fbi', 0.024, '63.7 BTC!');
          if (state.ir.restart && frameCount % 28 === 0) spawn(p.otPipe, p.eastCoast, 'fbi', 0.024, 'RESTARTED');
        } else if (idx === 7) {
          if (frameCount % 28 === 0) {
            if (state.hardening.mfaVpn) spawn(p.darkside, p.vpn, 'fbi', 0.024, 'MFA DENY');
            else spawn(p.darkside, p.itBilling, 'ransom', 0.024, 'BREACH');
          }
          if (!pipeHalted && frameCount % 32 === 0) spawn(p.otPipe, p.eastCoast, 'fuel', 0.022, 'FLOW OK');
        }
      }

      // Edges
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = idx >= 1 && idx <= 5 ? 'rgba(245, 158, 11, 0.35)' : 'rgba(56, 189, 248, 0.25)';
      drawLine(p.darkside, p.vpn);
      drawLine(p.vpn, p.itBilling);
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      drawLine(p.itBilling, p.otPipe);
      ctx.setLineDash([]);
      ctx.strokeStyle = pipeHalted ? 'rgba(244, 63, 94, 0.32)' : 'rgba(56, 189, 248, 0.38)';
      ctx.lineWidth = 2.6;
      drawLine(p.otPipe, p.eastCoast);
      if (idx === 6) {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.38)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        drawLine(p.darkside, p.fbi);
        ctx.setLineDash([]);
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
            if (pk.type === 'ransom') addRipple(pk.tx, pk.ty, '#F43F5E', 26);
            else if (pk.type === 'fbi') addRipple(pk.tx, pk.ty, '#10B981', 24);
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
      if (idx >= 1) drawCircleNode(p.darkside.x, p.darkside.y, 16, '#1E1B2E', '#F43F5E', 'DarkSide', '#FDA4AF');
      if (idx === 6) drawCircleNode(p.fbi.x, p.fbi.y, 16, '#064E3B', '#10B981', 'FBI / DOJ', '#6EE7B7');
      drawBoxNode(
        p.vpn.x,
        p.vpn.y,
        84,
        44,
        idx === 7 && state.hardening.mfaVpn ? '#10B981' : idx >= 1 && idx <= 5 ? '#F59E0B' : '#38BDF8',
        'Legacy VPN',
        idx === 7 && state.hardening.mfaVpn ? 'FIDO2 MFA' : 'NO MFA',
      );
      drawBoxNode(
        p.itBilling.x,
        p.itBilling.y,
        88,
        46,
        itLocked ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'IT Billing',
        itLocked ? 'ENCRYPTED' : 'ONLINE',
      );
      drawBoxNode(
        p.otPipe.x,
        p.otPipe.y,
        88,
        46,
        pipeHalted ? '#F59E0B' : '#10B981',
        'OT Pipeline',
        pipeHalted ? 'HALTED (CLEAN)' : 'FLOWING',
      );
      drawBoxNode(
        p.eastCoast.x,
        p.eastCoast.y,
        88,
        46,
        pipeHalted ? '#F43F5E' : '#38BDF8',
        'East Coast',
        pipeHalted ? 'DRY STATIONS' : '45% SUPPLY',
      );
    },
  };
}
