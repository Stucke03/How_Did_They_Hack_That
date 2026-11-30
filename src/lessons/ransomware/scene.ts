import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface RansomwareState {
  entryVector: 'phish' | 'rdp' | 'vpn';
  probedBackups: boolean;
  infectedHosts: number;
  exfilGB: number;
  encryptedPct: number;
  defenses: {
    edr: boolean;
    segment: boolean;
    immutable: boolean;
  };
}

export function getRansomwareDefenseStrength(state: RansomwareState): number {
  let score = 0;
  if (state.defenses.edr) score += 0.36;
  if (state.defenses.segment) score += 0.30;
  if (state.defenses.immutable) score += 0.34;
  return Math.min(1, score);
}

interface RansomwarePacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'normal' | 'backup' | 'lateral' | 'exfil' | 'encrypt' | 'blocked';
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

const COLOR_MAP: Record<RansomwarePacket['type'], string> = {
  normal: '#38BDF8',
  backup: '#10B981',
  lateral: '#FBBF24',
  exfil: '#F59E0B',
  encrypt: '#FB7185',
  blocked: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    c2: { x: cw * 0.12, y: ch * 0.22 },
    wsA: { x: cw * 0.24, y: ch * 0.56 },
    wsB: { x: cw * 0.24, y: ch * 0.82 },
    dc: { x: cw * 0.52, y: ch * 0.44 },
    shield: { x: cw * 0.67, y: ch * 0.50 },
    filesrv: { x: cw * 0.83, y: ch * 0.34 },
    vault: { x: cw * 0.83, y: ch * 0.76 },
  };
}

export function createRansomwareScene(): SceneController<RansomwareState> {
  let frameCount = 0;
  let packets: RansomwarePacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: RansomwarePacket['type'],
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
      if (kind === 'snap') {
        spawn(p.filesrv, p.vault, 'backup', 0.024, 'VERIFIED');
      } else if (kind === 'vss') {
        spawn(p.wsA, p.vault, 'lateral', 0.025, 'PROBE');
      } else if (kind === 'enc-wave') {
        spawn(p.dc, p.filesrv, 'encrypt', 0.03, '.LOCKED');
      }
    },
    step(h: SceneCanvasHelpers, state: RansomwareState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode, roundRect } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const fsInfected =
        (idx === 3 && state.infectedHosts >= 4) ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.defenses.edr && !state.defenses.segment);
      const dcInfected =
        (idx === 3 && state.infectedHosts >= 3) ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.defenses.edr && !state.defenses.segment);
      const wsBInfected =
        (idx === 3 && state.infectedHosts >= 2) ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.defenses.edr && !state.defenses.segment);
      const wsAInfected = idx >= 1;

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 36 === 0) spawn(p.wsA, p.filesrv, 'normal', 0.02, 'SMB');
          if (frameCount % 52 === 0) spawn(p.filesrv, p.vault, 'backup', 0.02, 'SNAP');
        } else if (idx === 1) {
          if (frameCount % 28 === 0) spawn(p.c2, p.wsA, 'lateral', 0.024, state.entryVector.toUpperCase());
        } else if (idx === 2) {
          if (frameCount % 30 === 0) spawn(p.wsA, p.c2, 'lateral', 0.024, 'C2');
          if (state.probedBackups && frameCount % 44 === 0) spawn(p.wsA, p.vault, 'lateral', 0.018, 'PROBE');
        } else if (idx === 3) {
          if (frameCount % 24 === 0) {
            spawn(p.wsA, p.dc, 'lateral', 0.024, 'SMB');
            if (state.infectedHosts >= 3) spawn(p.dc, p.filesrv, 'lateral', 0.024, 'WMI');
            if (state.infectedHosts >= 2) spawn(p.dc, p.wsB, 'lateral', 0.024, 'PSEXEC');
          }
        } else if (idx === 4) {
          if (frameCount % 20 === 0) spawn(p.filesrv, p.c2, 'exfil', 0.02, 'EXFIL');
        } else if (idx === 5) {
          if (frameCount % 14 === 0) {
            spawn(p.dc, p.filesrv, 'encrypt', 0.028, '.LOCK');
            spawn(p.dc, p.wsA, 'encrypt', 0.028, 'AES');
            spawn(p.dc, p.wsB, 'encrypt', 0.028, 'AES');
          }
        } else if (idx === 6) {
          if (frameCount % 28 === 0) {
            if (state.defenses.edr) {
              addRipple(p.wsA.x, p.wsA.y, '#10B981', 30);
            } else if (state.defenses.segment) {
              spawn(p.wsA, p.shield, 'blocked', 0.026, 'DENY');
            } else {
              spawn(p.wsA, p.filesrv, 'encrypt', 0.024, 'LOCK');
            }
          }
          if (state.defenses.immutable && frameCount % 44 === 0) {
            spawn(p.vault, p.filesrv, 'backup', 0.022, 'RESTORE');
          }
        }
      }

      // Draw network edges
      ctx.save();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
      drawLine(p.wsA, p.dc);
      drawLine(p.wsB, p.dc);
      drawLine(p.dc, p.filesrv);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle =
        idx === 6 && state.defenses.immutable ? 'rgba(16, 185, 129, 0.45)' : 'rgba(148, 163, 184, 0.25)';
      drawLine(p.filesrv, p.vault);
      if (idx >= 1) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
        drawLine(p.c2, p.wsA);
        if (idx === 4) drawLine(p.filesrv, p.c2);
      }
      ctx.setLineDash([]);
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
            if (pk.type === 'encrypt') addRipple(pk.tx, pk.ty, '#F43F5E', 28);
            else if (pk.type === 'blocked' || pk.type === 'backup') addRipple(pk.tx, pk.ty, '#10B981', 22);
            else if (pk.type === 'exfil') addRipple(p.c2.x, p.c2.y, '#F59E0B', 24);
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

      // Segmentation wall on Slide 7
      if (idx === 6 && state.defenses.segment) {
        ctx.save();
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#10B981';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(p.shield.x, ch * 0.14);
        ctx.lineTo(p.shield.x, ch * 0.88);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#064E3B';
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 1;
        roundRect(p.shield.x - 42, ch * 0.04, 84, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6EE7B7';
        ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ZERO TRUST', p.shield.x, ch * 0.04 + 14);
        ctx.restore();
      }

      // Draw Nodes
      if (idx >= 1) {
        drawCircleNode(p.c2.x, p.c2.y, 16, '#1E1B2E', '#F43F5E', 'Attacker C2', '#FDA4AF');
      }

      const wsAColor =
        idx === 6 && state.defenses.edr
          ? '#10B981'
          : wsAInfected
            ? idx >= 5
              ? '#F43F5E'
              : '#F59E0B'
            : '#38BDF8';
      drawBoxNode(
        p.wsA.x,
        p.wsA.y,
        76,
        38,
        wsAColor,
        'Workstation A',
        idx === 6 && state.defenses.edr
          ? 'ISOLATED'
          : idx >= 5
            ? 'LOCKED'
            : wsAInfected
              ? 'FOOTHOLD'
              : 'CLEAN',
      );
      drawBoxNode(
        p.wsB.x,
        p.wsB.y,
        76,
        38,
        wsBInfected ? '#F43F5E' : '#38BDF8',
        'Workstation B',
        wsBInfected ? (idx === 5 ? 'LOCKED' : 'INFECTED') : 'CLEAN',
      );
      drawBoxNode(
        p.dc.x,
        p.dc.y,
        76,
        44,
        dcInfected ? '#F43F5E' : idx === 6 ? '#10B981' : '#38BDF8',
        'Domain Ctrl',
        dcInfected ? 'AD PWNED' : 'AD HEALTHY',
      );
      drawBoxNode(
        p.filesrv.x,
        p.filesrv.y,
        82,
        46,
        fsInfected ? '#F43F5E' : idx === 6 ? '#10B981' : '#38BDF8',
        'File Server',
        fsInfected ? (idx === 5 ? `${state.encryptedPct}% LOCK` : 'EXFIL') : 'ONLINE',
      );
      const vaultSafe = idx === 0 || (idx === 6 && state.defenses.immutable);
      drawBoxNode(
        p.vault.x,
        p.vault.y,
        86,
        44,
        vaultSafe ? '#10B981' : idx >= 5 ? '#F43F5E' : '#F59E0B',
        'Backup Vault',
        vaultSafe ? 'IMMUTABLE' : idx >= 5 ? 'AT RISK' : 'ONLINE',
      );
    },
  };
}
