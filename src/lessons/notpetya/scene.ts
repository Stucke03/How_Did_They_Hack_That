import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface NotPetyaState {
  supplyWave: 'apr' | 'may' | 'jun';
  victimProfile: 'maersk' | 'merck' | 'tnt';
  wormMode: 'combo' | 'eternalblue' | 'mimikatz';
  spreadSpeed: number;
  fakePayAttempts: number;
  impactCase: 'maersk' | 'merck' | 'tnt' | 'ukraine';
  irActions: {
    wanCut: boolean;
    ghanaDc: boolean;
    perfcPosteo: boolean;
  };
  hardening: {
    segment: boolean;
    tieredAd: boolean;
    patchBackup: boolean;
  };
}

export function getNotPetyaIrStrength(state: NotPetyaState): number {
  let score = 0;
  if (state.irActions.wanCut) score += 0.35;
  if (state.irActions.ghanaDc) score += 0.45;
  if (state.irActions.perfcPosteo) score += 0.20;
  return Math.min(1, score);
}

export function getNotPetyaHardeningStrength(state: NotPetyaState): number {
  let score = 0;
  if (state.hardening.segment) score += 0.36;
  if (state.hardening.tieredAd) score += 0.34;
  if (state.hardening.patchBackup) score += 0.30;
  return Math.min(1, score);
}

interface NotPetyaPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'trusted' | 'backdoor' | 'worm' | 'response';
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

const COLOR_MAP: Record<NotPetyaPacket['type'], string> = {
  trusted: '#38BDF8',
  backdoor: '#FBBF24',
  worm: '#FB7185',
  response: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    sandworm: { x: cw * 0.11, y: ch * 0.20 },
    medoc: { x: cw * 0.14, y: ch * 0.56 },
    odesa: { x: cw * 0.35, y: ch * 0.56 },
    wall: { x: cw * 0.47, y: ch * 0.50 },
    adwan: { x: cw * 0.60, y: ch * 0.42 },
    global: { x: cw * 0.85, y: ch * 0.32 },
    ghana: { x: cw * 0.85, y: ch * 0.76 },
  };
}

export function createNotPetyaScene(): SceneController<NotPetyaState> {
  let frameCount = 0;
  let packets: NotPetyaPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: NotPetyaPacket['type'],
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
      if (kind === 'update') {
        spawn(p.medoc, p.odesa, 'trusted', 0.025, 'SIGNED');
      } else if (kind === 'trigger') {
        spawn(p.medoc, p.odesa, 'worm', 0.028, 'TRIGGER');
      }
    },
    step(h: SceneCanvasHelpers, state: NotPetyaState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode, roundRect } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const adWiped =
        idx === 3 ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.irActions.ghanaDc) ||
        (idx === 7 && !state.hardening.segment && !state.hardening.tieredAd);
      const globalWiped =
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.irActions.wanCut && !state.irActions.ghanaDc) ||
        (idx === 7 && !state.hardening.segment && !state.hardening.tieredAd);

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 38 === 0) spawn(p.medoc, p.odesa, 'trusted', 0.022, 'UPDATE');
          if (frameCount % 50 === 0) spawn(p.odesa, p.adwan, 'trusted', 0.02, 'AD');
        } else if (idx === 1) {
          if (frameCount % 30 === 0) spawn(p.sandworm, p.medoc, 'backdoor', 0.024, 'IMPLANT');
          if (frameCount % 52 === 0) spawn(p.medoc, p.odesa, 'backdoor', 0.02, 'SIGNED');
        } else if (idx === 2) {
          if (frameCount % 22 === 0) spawn(p.medoc, p.odesa, 'worm', 0.026, 'perfc.dat');
        } else if (idx === 3) {
          const rate = Math.max(10, Math.round(32 - state.spreadSpeed * 0.2));
          if (frameCount % rate === 0) {
            const lbl =
              state.wormMode === 'eternalblue' ? 'SMB445' : state.wormMode === 'mimikatz' ? 'PSEXEC' : 'WORM';
            spawn(p.odesa, p.adwan, 'worm', 0.028, lbl);
            spawn(p.adwan, p.global, 'worm', 0.028, lbl);
          }
        } else if (idx === 4) {
          if (frameCount % 16 === 0) {
            spawn(p.adwan, p.global, 'worm', 0.03, 'WIPE MBR');
            spawn(p.odesa, p.adwan, 'worm', 0.028, 'MFT');
          }
        } else if (idx === 5) {
          if (frameCount % 20 === 0) {
            spawn(p.adwan, p.global, 'worm', 0.028, 'OFFLINE');
            addRipple(p.global.x, p.global.y, '#F43F5E', 42);
          }
        } else if (idx === 6) {
          if (state.irActions.wanCut && frameCount % 34 === 0) {
            spawn(p.odesa, p.wall, 'response', 0.024, 'CUT');
          } else if (!state.irActions.wanCut && frameCount % 26 === 0) {
            spawn(p.odesa, p.adwan, 'worm', 0.026, 'SPREAD');
          }
          if (state.irActions.ghanaDc && frameCount % 32 === 0) {
            spawn(p.ghana, p.adwan, 'response', 0.02, 'AD DRIVE');
            spawn(p.adwan, p.global, 'response', 0.022, 'REBUILD');
          }
        } else if (idx === 7) {
          if (frameCount % 28 === 0) {
            if (state.hardening.segment) {
              spawn(p.odesa, p.wall, 'response', 0.026, 'BLOCKED');
            } else if (state.hardening.tieredAd) {
              spawn(p.odesa, p.adwan, 'response', 0.024, 'NO CREDS');
            } else {
              spawn(p.odesa, p.adwan, 'worm', 0.026, 'SPREAD');
            }
          }
          if (state.hardening.patchBackup && frameCount % 48 === 0) {
            spawn(p.adwan, p.ghana, 'response', 0.02, 'IMMUTABLE');
          }
        }
      }

      // Draw network edges
      ctx.save();
      ctx.lineWidth = 1.6;
      if (idx >= 1 && idx <= 5) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
        drawLine(p.sandworm, p.medoc);
      }
      ctx.strokeStyle = idx >= 2 && idx <= 5 ? 'rgba(244, 63, 94, 0.34)' : 'rgba(56, 189, 248, 0.25)';
      drawLine(p.medoc, p.odesa);

      // Odesa -> Global AD WAN link (dashed/broken when severed or segmented)
      const wanBlocked = (idx === 6 && state.irActions.wanCut) || (idx === 7 && state.hardening.segment);
      ctx.strokeStyle = wanBlocked
        ? 'rgba(100, 116, 139, 0.25)'
        : idx >= 3 && idx <= 5
          ? 'rgba(244, 63, 94, 0.38)'
          : 'rgba(56, 189, 248, 0.24)';
      if (wanBlocked) ctx.setLineDash([4, 5]);
      drawLine(p.odesa, p.adwan);
      ctx.setLineDash([]);

      ctx.strokeStyle = globalWiped
        ? 'rgba(244, 63, 94, 0.34)'
        : idx >= 6
          ? 'rgba(16, 185, 129, 0.35)'
          : 'rgba(56, 189, 248, 0.24)';
      drawLine(p.adwan, p.global);

      // Ghana Offline DC link (offline/dashed during attack, emerald courier line during recovery)
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle =
        (idx === 6 && state.irActions.ghanaDc) || (idx === 7 && state.hardening.patchBackup)
          ? 'rgba(16, 185, 129, 0.5)'
          : 'rgba(148, 163, 184, 0.22)';
      drawLine(p.adwan, p.ghana);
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
            if (pk.type === 'worm') addRipple(pk.tx, pk.ty, '#F43F5E', 28);
            else if (pk.type === 'response') addRipple(pk.tx, pk.ty, '#10B981', 22);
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

      // Containment / Zero-Trust Wall (Steps 7 & 8)
      if (wanBlocked) {
        ctx.save();
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#10B981';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(p.wall.x, ch * 0.16);
        ctx.lineTo(p.wall.x, ch * 0.86);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#064E3B';
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 1;
        roundRect(p.wall.x - 42, ch * 0.06, 84, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6EE7B7';
        ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(idx === 6 ? 'WAN CUT' : 'ZERO TRUST', p.wall.x, ch * 0.06 + 14);
        ctx.restore();
      }

      // Draw Nodes
      if (idx >= 1 && idx <= 5) {
        drawCircleNode(p.sandworm.x, p.sandworm.y, 15, '#1E1B2E', '#F43F5E', 'Sandworm', '#FDA4AF');
      }
      drawBoxNode(
        p.medoc.x,
        p.medoc.y,
        78,
        42,
        idx >= 1 && idx <= 5 ? '#F59E0B' : '#38BDF8',
        'M.E.Doc Srv',
        idx >= 1 && idx <= 5 ? 'BACKDOOR' : 'UPDATER',
      );
      drawBoxNode(
        p.odesa.x,
        p.odesa.y,
        78,
        42,
        idx >= 2 && idx <= 6 ? '#F43F5E' : idx === 7 && state.hardening.segment ? '#F59E0B' : '#38BDF8',
        'Odesa PC',
        idx >= 2 ? 'PATIENT 0' : 'TAX PC',
      );
      drawBoxNode(
        p.adwan.x,
        p.adwan.y,
        82,
        46,
        adWiped ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'Global AD',
        adWiped ? '150 DC WIPE' : idx === 6 ? 'RECOVERING' : 'HEALTHY',
      );
      drawBoxNode(
        p.global.x,
        p.global.y,
        88,
        46,
        globalWiped ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'Global Fleet',
        globalWiped ? '49K WIPED' : idx === 6 ? 'REBUILDING' : 'ONLINE',
      );

      // Ghana Offline Domain Controller / Immutable AD Vault
      const ghanaActive = (idx === 6 && state.irActions.ghanaDc) || (idx === 7 && state.hardening.patchBackup);
      drawBoxNode(
        p.ghana.x,
        p.ghana.y,
        88,
        46,
        ghanaActive ? '#10B981' : '#64748B',
        idx === 7 ? 'AD Backup' : 'Ghana DC',
        idx === 7
          ? state.hardening.patchBackup
            ? 'AIR-GAPPED'
            : 'ONLINE'
          : idx >= 3 && idx <= 5
            ? 'POWER OUT!'
            : ghanaActive
              ? 'CLEAN AD!'
              : 'OFFLINE',
      );
    },
  };
}
