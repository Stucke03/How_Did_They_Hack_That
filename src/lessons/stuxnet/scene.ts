import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface StuxnetState {
  zeroDayView: 'lnk' | 'spool' | 'filter';
  attackPhase: 'overspeed' | 'slow' | 'normal';
  ruinedCount: number;
  ir: {
    discovery: boolean;
    patches: boolean;
    icsClean: boolean;
  };
  hardening: {
    usbKiosk: boolean;
    plcIntegrity: boolean;
    oobSensor: boolean;
  };
}

export function getStuxnetIrStrength(state: StuxnetState): number {
  return (state.ir.discovery ? 0.35 : 0) + (state.ir.patches ? 0.35 : 0) + (state.ir.icsClean ? 0.30 : 0);
}

export function getStuxnetHardeningStrength(state: StuxnetState): number {
  return (
    (state.hardening.usbKiosk ? 0.36 : 0) +
    (state.hardening.plcIntegrity ? 0.34 : 0) +
    (state.hardening.oobSensor ? 0.30 : 0)
  );
}

interface StuxnetPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'normal' | 'usb' | 'sabotage' | 'defense';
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

const COLOR_MAP: Record<StuxnetPacket['type'], string> = {
  normal: '#38BDF8',
  usb: '#FBBF24',
  sabotage: '#FB7185',
  defense: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    contractor: { x: cw * 0.12, y: ch * 0.48 },
    airgap: { x: cw * 0.27, y: ch * 0.50 },
    step7: { x: cw * 0.42, y: ch * 0.48 },
    plc: { x: cw * 0.64, y: ch * 0.48 },
    centrifuge: { x: cw * 0.86, y: ch * 0.30 },
    scada: { x: cw * 0.86, y: ch * 0.72 },
  };
}

export function createStuxnetScene(): SceneController<StuxnetState> {
  let frameCount = 0;
  let packets: StuxnetPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: StuxnetPacket['type'],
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
      if (kind === 'ping-ot') {
        spawn(p.plc, p.scada, 'normal', 0.025, '1064Hz');
      } else if (kind === 'hook-plc') {
        spawn(p.step7, p.plc, 'usb', 0.028, 'OB1+OB35');
      } else if (kind === 'escape') {
        spawn(p.step7, p.contractor, 'sabotage', 0.026, 'PUBLIC NET');
      }
    },
    step(h: SceneCanvasHelpers, state: StuxnetState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, roundRect } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const plcInfected =
        (idx >= 2 && idx <= 5) ||
        (idx === 6 && !state.ir.icsClean) ||
        (idx === 7 && !state.hardening.usbKiosk && !state.hardening.plcIntegrity);
      const sabotaging =
        idx === 3 ||
        idx === 4 ||
        idx === 5 ||
        (idx === 6 && !state.ir.icsClean) ||
        (idx === 7 && !state.hardening.usbKiosk && !state.hardening.plcIntegrity);

      // Air-Gap vertical dashed divider
      ctx.save();
      ctx.strokeStyle = idx === 7 && state.hardening.usbKiosk ? '#10B981' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = idx === 7 && state.hardening.usbKiosk ? 3 : 1.8;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(p.airgap.x, ch * 0.16);
      ctx.lineTo(p.airgap.x, ch * 0.82);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = idx === 7 && state.hardening.usbKiosk ? '#064E3B' : '#1E293B';
      ctx.strokeStyle = idx === 7 && state.hardening.usbKiosk ? '#10B981' : '#475569';
      ctx.lineWidth = 1;
      roundRect(p.airgap.x - 36, ch * 0.85, 72, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = idx === 7 && state.hardening.usbKiosk ? '#6EE7B7' : '#CBD5E1';
      ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(idx === 7 && state.hardening.usbKiosk ? 'USB LOCK' : 'AIR GAP', p.airgap.x, ch * 0.85 + 14);
      ctx.restore();

      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 38 === 0) {
            spawn(p.plc, p.centrifuge, 'normal', 0.022, '1064Hz');
            spawn(p.plc, p.scada, 'normal', 0.022, 'OK');
          }
        } else if (idx === 1) {
          if (frameCount % 28 === 0) spawn(p.contractor, p.step7, 'usb', 0.022, 'USB .LNK');
        } else if (idx === 2) {
          if (frameCount % 26 === 0) spawn(p.step7, p.plc, 'usb', 0.024, 'ROOTKIT');
        } else if (idx === 3) {
          if (frameCount % 24 === 0) {
            spawn(
              p.plc,
              p.centrifuge,
              'sabotage',
              0.026,
              state.attackPhase === 'overspeed' ? '1410Hz!' : state.attackPhase === 'slow' ? '2Hz!' : '1064Hz',
            );
            spawn(p.plc, p.scada, 'normal', 0.022, 'FAKE OK');
          }
        } else if (idx === 4) {
          if (frameCount % 16 === 0) {
            spawn(p.plc, p.centrifuge, 'sabotage', 0.03, state.attackPhase === 'slow' ? '2Hz DROP' : '1410Hz!');
            spawn(p.plc, p.scada, 'normal', 0.024, 'REPLAY');
          }
        } else if (idx === 5) {
          if (frameCount % 22 === 0) {
            spawn(p.step7, p.contractor, 'sabotage', 0.024, 'ESCAPE');
            spawn(p.plc, p.centrifuge, 'sabotage', 0.028, 'CRACKED');
          }
        } else if (idx === 6) {
          if (state.ir.discovery && frameCount % 34 === 0) spawn(p.contractor, p.step7, 'defense', 0.022, 'AV FIND');
          if (state.ir.icsClean && frameCount % 34 === 0) spawn(p.step7, p.plc, 'defense', 0.024, 'CLEAN S7');
          if (!state.ir.icsClean && frameCount % 26 === 0) spawn(p.plc, p.centrifuge, 'sabotage', 0.026, 'STRESS');
        } else if (idx === 7) {
          if (frameCount % 28 === 0) {
            if (state.hardening.usbKiosk) spawn(p.contractor, p.airgap, 'defense', 0.026, 'BLOCKED');
            else if (state.hardening.plcIntegrity) spawn(p.step7, p.plc, 'defense', 0.024, 'SIG DENY');
            else spawn(p.plc, p.centrifuge, 'sabotage', 0.026, 'STRESS');
          }
          if (state.hardening.oobSensor && frameCount % 44 === 0) {
            spawn(p.centrifuge, p.scada, 'defense', 0.022, 'OOB SYNC');
          }
        }
      }

      // Draw edges
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      drawLine(p.step7, p.plc);
      ctx.strokeStyle = sabotaging ? 'rgba(244, 63, 94, 0.35)' : 'rgba(56, 189, 248, 0.25)';
      drawLine(p.plc, p.centrifuge);
      ctx.strokeStyle = idx === 3 || idx === 4 ? 'rgba(245, 158, 11, 0.35)' : 'rgba(56, 189, 248, 0.25)';
      drawLine(p.plc, p.scada);
      if (idx === 7 && state.hardening.oobSensor) {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
        ctx.setLineDash([4, 4]);
        drawLine(p.centrifuge, p.scada);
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
            if (pk.type === 'sabotage') addRipple(pk.tx, pk.ty, '#F43F5E', 28);
            else if (pk.type === 'defense') addRipple(pk.tx, pk.ty, '#10B981', 22);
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
      drawBoxNode(
        p.contractor.x,
        p.contractor.y,
        80,
        44,
        idx === 1 || idx === 5 ? '#F59E0B' : '#38BDF8',
        'Contractor',
        idx >= 1 && idx <= 5 ? 'USB INFECT' : 'EXTERNAL',
      );
      drawBoxNode(
        p.step7.x,
        p.step7.y,
        82,
        44,
        idx >= 1 && idx <= 5 ? '#F59E0B' : idx >= 6 ? '#10B981' : '#38BDF8',
        'Step7 PC',
        idx >= 2 && idx <= 5 ? 'DLL HOOKED' : 'WINDOWS',
      );
      drawBoxNode(
        p.plc.x,
        p.plc.y,
        80,
        46,
        plcInfected ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'Siemens PLC',
        plcInfected ? 'ROOTKIT' : 'S7-315 OK',
      );
      drawBoxNode(
        p.centrifuge.x,
        p.centrifuge.y,
        88,
        46,
        sabotaging ? '#F43F5E' : idx >= 6 ? '#10B981' : '#38BDF8',
        'Centrifuges',
        sabotaging ? (state.attackPhase === 'slow' ? '2Hz STRESS' : '1410Hz!') : '1064Hz OK',
      );
      drawBoxNode(
        p.scada.x,
        p.scada.y,
        88,
        46,
        idx === 3 || idx === 4 ? '#F59E0B' : idx >= 6 ? '#10B981' : '#38BDF8',
        'SCADA View',
        idx === 3 || idx === 4
          ? 'FAKE 1064Hz'
          : idx === 7 && state.hardening.oobSensor
            ? 'OOB VERIFY'
            : 'MONITOR',
      );
    },
  };
}
