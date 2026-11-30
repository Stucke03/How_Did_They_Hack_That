import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface EquifaxState {
  rceCmd: 'whoami && id' | 'ls /opt/acis/config' | 'upload webshell.jsp';
  dwellDays: number;
  certRenewed: boolean;
  ir: {
    containment: boolean;
    disclosure: boolean;
    overhaul: boolean;
  };
  hardening: {
    sbomPatch: boolean;
    segVault: boolean;
    certDlp: boolean;
  };
}

export function getEquifaxIrStrength(state: EquifaxState): number {
  return (state.ir.containment ? 0.4 : 0) + (state.ir.disclosure ? 0.25 : 0) + (state.ir.overhaul ? 0.35 : 0);
}

export function getEquifaxHardeningStrength(state: EquifaxState): number {
  return (
    (state.hardening.sbomPatch ? 0.4 : 0) +
    (state.hardening.segVault ? 0.32 : 0) +
    (state.hardening.certDlp ? 0.28 : 0)
  );
}

interface EquifaxPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'normal' | 'rce' | 'exfil' | 'detected';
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

const COLOR_MAP: Record<EquifaxPacket['type'], string> = {
  normal: '#38BDF8',
  rce: '#FBBF24',
  exfil: '#FB7185',
  detected: '#10B981',
};

function getPositions(cw: number, ch: number) {
  return {
    attacker: { x: cw * 0.12, y: ch * 0.5 },
    ssl: { x: cw * 0.32, y: ch * 0.5 },
    acis: { x: cw * 0.55, y: ch * 0.5 },
    db1: { x: cw * 0.84, y: ch * 0.25 },
    db2: { x: cw * 0.84, y: ch * 0.5 },
    db3: { x: cw * 0.84, y: ch * 0.75 },
  };
}

export function createEquifaxScene(): SceneController<EquifaxState> {
  let frameCount = 0;
  let packets: EquifaxPacket[] = [];
  let ripples: Ripple[] = [];

  const spawn = (
    from: { x: number; y: number },
    to: { x: number; y: number },
    type: EquifaxPacket['type'],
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
      if (kind === 'pivot') {
        [p.db1, p.db2, p.db3].forEach((d) => spawn(p.acis, d, 'rce', 0.028, 'LOGIN OK'));
      } else if (kind === 'scan') {
        addRipple(p.acis.x, p.acis.y, '#F59E0B', 32);
      }
    },
    step(h: SceneCanvasHelpers, state: EquifaxState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch);

      const sslHealthy = (idx === 5 && state.certRenewed) || idx === 6 || (idx === 7 && state.hardening.certDlp);
      const dbBreached =
        idx === 2 ||
        idx === 3 ||
        idx === 4 ||
        (idx === 5 && !state.certRenewed) ||
        (idx === 7 && !state.hardening.sbomPatch && !state.hardening.segVault);

      // Spawn packets
      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 40 === 0) spawn(p.attacker, p.acis, 'normal', 0.02, 'HTTP');
        } else if (idx === 1) {
          if (frameCount % 26 === 0) spawn(p.attacker, p.acis, 'rce', 0.024, 'OGNL RCE');
        } else if (idx === 2) {
          if (frameCount % 26 === 0) {
            spawn(p.acis, p.db1, 'rce', 0.024, 'CREDS');
            spawn(p.acis, p.db2, 'rce', 0.024, 'CREDS');
          }
        } else if (idx === 3 || idx === 4) {
          if (frameCount % 18 === 0) {
            const dbs = [p.db1, p.db2, p.db3];
            const d = dbs[Math.floor(Math.random() * dbs.length)];
            spawn(d, p.acis, 'exfil', 0.026, 'PII');
            spawn(p.acis, p.attacker, 'exfil', 0.024, 'HTTPS EXFIL');
          }
        } else if (idx === 5) {
          if (state.certRenewed) {
            if (frameCount % 28 === 0) spawn(p.acis, p.ssl, 'detected', 0.026, 'CAUGHT!');
          } else if (frameCount % 22 === 0) {
            spawn(p.acis, p.attacker, 'exfil', 0.024, 'UNSEEN');
          }
        } else if (idx === 6) {
          if (state.ir.containment && frameCount % 38 === 0) addRipple(p.acis.x, p.acis.y, '#10B981', 32);
        } else if (idx === 7) {
          if (frameCount % 28 === 0) {
            if (state.hardening.sbomPatch) spawn(p.attacker, p.acis, 'detected', 0.024, 'PATCHED');
            else if (state.hardening.segVault) spawn(p.acis, p.db2, 'detected', 0.024, 'SEG DENY');
            else spawn(p.db2, p.attacker, 'exfil', 0.024, 'EXFIL');
          }
        }
      }

      // Edges
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = dbBreached ? 'rgba(244, 63, 94, 0.34)' : 'rgba(56, 189, 248, 0.25)';
      drawLine(p.attacker, p.acis);
      [p.db1, p.db2, p.db3].forEach((d) => {
        ctx.strokeStyle =
          idx === 7 && state.hardening.segVault
            ? 'rgba(16, 185, 129, 0.35)'
            : dbBreached
              ? 'rgba(244, 63, 94, 0.34)'
              : 'rgba(56, 189, 248, 0.22)';
        if (idx === 7 && state.hardening.segVault) ctx.setLineDash([4, 4]);
        drawLine(p.acis, d);
        ctx.setLineDash([]);
      });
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
            if (pk.type === 'exfil') addRipple(pk.tx, pk.ty, '#F43F5E', 24);
            else if (pk.type === 'detected') addRipple(pk.tx, pk.ty, '#10B981', 24);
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
        p.attacker.x,
        p.attacker.y,
        16,
        '#1E1B2E',
        idx === 0 ? '#38BDF8' : '#F43F5E',
        idx === 0 ? 'Internet' : 'Attacker',
        idx === 0 ? '#7DD3FC' : '#FDA4AF',
      );
      drawBoxNode(
        p.ssl.x,
        p.ssl.y,
        82,
        44,
        sslHealthy ? '#10B981' : '#F59E0B',
        'SSL Inspect',
        sslHealthy ? 'CERT VALID' : 'EXPIRED 19m',
      );
      drawBoxNode(
        p.acis.x,
        p.acis.y,
        88,
        48,
        idx === 6 && state.ir.containment
          ? '#64748B'
          : idx === 7 && state.hardening.sbomPatch
            ? '#10B981'
            : idx >= 1 && idx <= 5
              ? '#F43F5E'
              : '#F59E0B',
        'ACIS Portal',
        idx === 6 && state.ir.containment
          ? 'OFFLINE'
          : idx === 7 && state.hardening.sbomPatch
            ? 'STRUTS OK'
            : 'UNPATCHED',
      );
      drawBoxNode(p.db1.x, p.db1.y, 84, 38, dbBreached ? '#F43F5E' : '#38BDF8', 'SSN Vault', dbBreached ? 'QUERIED' : '48+ DBs');
      drawBoxNode(p.db2.x, p.db2.y, 84, 38, dbBreached ? '#F43F5E' : '#38BDF8', 'Credit DB', dbBreached ? 'DUMPED' : 'PII TIER');
      drawBoxNode(p.db3.x, p.db3.y, 84, 38, dbBreached ? '#F43F5E' : '#38BDF8', 'Dispute Docs', dbBreached ? 'STOLEN' : 'FILES');
    },
  };
}
