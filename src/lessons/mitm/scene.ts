import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface MitmState {
  positionMode: 'arp' | 'twin';
  arpBeacons: number;
  sniffedCount: number;
  sniffMode: 'strip' | 'forge';
  tamperCount: number;
  lastTamperEvent: string;
  defenses: {
    hsts: boolean;
    vpn: boolean;
    dai: boolean;
  };
}

export function getMitmDefenseStrength(state: MitmState): number {
  let score = 0;
  if (state.defenses.hsts) score += 0.45;
  if (state.defenses.vpn) score += 0.35;
  if (state.defenses.dai) score += 0.2;
  return Math.min(1, score);
}

interface Point {
  x: number;
  y: number;
}

interface MitmPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'legit' | 'arp' | 'sniff' | 'tamper' | 'encrypted' | 'blocked';
  label: string;
  nextHop: Point | null;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const COLOR_MAP: Record<MitmPacket['type'], string> = {
  legit: '#38BDF8',
  arp: '#FBBF24',
  sniff: '#FB7185',
  tamper: '#F43F5E',
  encrypted: '#10B981',
  blocked: '#10B981',
};

function getPositions(cw: number, ch: number, idx: number) {
  const onPath = idx >= 3 && idx <= 5;
  return {
    victim: { x: cw * 0.13, y: ch * 0.42 },
    attacker: { x: cw * 0.38, y: onPath ? ch * 0.42 : ch * 0.78 },
    router: { x: cw * 0.63, y: ch * 0.42 },
    server: { x: cw * 0.87, y: ch * 0.42 },
  };
}

export function createMitmScene(): SceneController<MitmState> {
  let frameCount = 0;
  let packets: MitmPacket[] = [];
  let ripples: Ripple[] = [];

  const spawnPacket = (
    from: Point,
    to: Point,
    type: MitmPacket['type'],
    speed = 0.022,
    label = '',
    nextHop: Point | null = null,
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
      nextHop,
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
    onBurst(kind, _state, slideIndex, width, height) {
      const p = getPositions(width, height, slideIndex);
      if (kind === 'ping') {
        spawnPacket(p.victim, p.router, 'legit', 0.026, 'HTTPS', p.server);
      } else if (kind === 'arp_burst') {
        spawnPacket(p.attacker, p.victim, 'arp', 0.03, 'POISON');
        spawnPacket(p.attacker, p.router, 'arp', 0.03, 'POISON');
      } else if (kind === 'sniff_burst') {
        spawnPacket(p.victim, p.attacker, 'sniff', 0.028, 'CAPTURE', p.router);
      } else if (kind === 'tamper_js') {
        spawnPacket(p.attacker, p.victim, 'tamper', 0.028, 'INJECT');
      } else if (kind === 'tamper_dns') {
        spawnPacket(p.attacker, p.victim, 'tamper', 0.028, 'FAKE DNS');
      }
    },
    step(h: SceneCanvasHelpers, state: MitmState, idx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawBoxNode, drawCircleNode } = h;
      if (!staticOnly) frameCount++;
      const p = getPositions(cw, ch, idx);
      const def = getMitmDefenseStrength(state);

      const mitmActive = (idx >= 3 && idx <= 5) || (idx === 6 && def < 0.4);
      const encrypted = idx === 6 && (state.defenses.hsts || state.defenses.vpn);

      // Encrypted VPN/TLS Tunnel band on Slide 7
      if (idx === 6 && encrypted) {
        ctx.save();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.lineWidth = 28;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.victim.x, p.victim.y);
        ctx.lineTo(p.server.x, p.server.y);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(p.victim.x, p.victim.y - 14);
        ctx.lineTo(p.server.x, p.server.y - 14);
        ctx.moveTo(p.victim.x, p.victim.y + 14);
        ctx.lineTo(p.server.x, p.server.y + 14);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Spawn packets
      if (!staticOnly) {
        if (idx === 0) {
          if (frameCount % 36 === 0) spawnPacket(p.victim, p.router, 'legit', 0.022, 'HTTPS', p.server);
        } else if (idx === 1) {
          if (frameCount % 34 === 0) {
            spawnPacket(p.attacker, p.victim, 'arp', 0.024, 'WHO-HAS');
            spawnPacket(p.attacker, p.router, 'arp', 0.024, 'SCAN');
          }
          if (frameCount % 48 === 0) spawnPacket(p.victim, p.router, 'legit', 0.02, '', p.server);
        } else if (idx === 2) {
          if (frameCount % 26 === 0) {
            spawnPacket(p.attacker, p.victim, 'arp', 0.026, 'IS-AT');
            spawnPacket(p.attacker, p.router, 'arp', 0.026, 'IS-AT');
          }
        } else if (idx === 3) {
          if (frameCount % 26 === 0) spawnPacket(p.victim, p.attacker, 'sniff', 0.026, 'DETOUR', p.router);
        } else if (idx === 4) {
          const lbl = state.sniffMode === 'strip' ? 'HTTP' : 'CERT?';
          if (frameCount % 24 === 0) spawnPacket(p.victim, p.attacker, 'sniff', 0.026, lbl, p.router);
        } else if (idx === 5) {
          if (frameCount % 24 === 0) spawnPacket(p.server, p.router, 'tamper', 0.026, 'RESP', p.attacker);
        } else if (idx === 6) {
          if (frameCount % 28 === 0) {
            spawnPacket(
              p.victim,
              p.router,
              encrypted ? 'encrypted' : 'sniff',
              0.024,
              encrypted ? 'AES-GCM' : 'HTTP',
              p.server,
            );
          }
          if (frameCount % 46 === 0) {
            spawnPacket(
              p.attacker,
              p.router,
              state.defenses.dai ? 'blocked' : 'arp',
              0.024,
              state.defenses.dai ? 'DAI DROP' : 'ARP',
            );
          }
        }
      }

      // Draw topology links
      ctx.save();
      ctx.lineWidth = 1.8;
      if (idx >= 3 && idx <= 5) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.38)';
        drawLine(p.victim, p.attacker);
        drawLine(p.attacker, p.router);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        drawLine(p.router, p.server);
      } else {
        ctx.strokeStyle = encrypted ? 'rgba(16, 185, 129, 0.45)' : 'rgba(56, 189, 248, 0.28)';
        drawLine(p.victim, p.router);
        drawLine(p.router, p.server);
        if (idx >= 1) {
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle =
            idx === 6 && state.defenses.dai ? 'rgba(100, 116, 139, 0.25)' : 'rgba(245, 158, 11, 0.3)';
          drawLine(p.attacker, p.victim);
          drawLine(p.attacker, p.router);
          ctx.setLineDash([]);
        }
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
            if (pk.type === 'blocked') {
              addRipple(p.router.x, p.router.y, '#10B981', 24);
            } else if (pk.nextHop) {
              if (Math.hypot(pk.tx - p.attacker.x, pk.ty - p.attacker.y) < 5) {
                addRipple(p.attacker.x, p.attacker.y, '#F43F5E', 24);
                const nextOfNext = pk.type === 'tamper' ? null : p.server;
                const dest = pk.type === 'tamper' ? p.victim : p.router;
                spawnPacket(
                  p.attacker,
                  dest,
                  pk.type === 'tamper' ? 'tamper' : 'sniff',
                  0.026,
                  pk.type === 'tamper' ? 'MODIFIED' : 'RELAY',
                  nextOfNext,
                );
              } else if (Math.hypot(pk.tx - p.router.x, pk.ty - p.router.y) < 5) {
                spawnPacket(p.router, pk.nextHop, pk.type, 0.026, pk.label);
              }
            } else if (pk.type === 'arp') {
              addRipple(pk.tx, pk.ty, '#F59E0B', 22);
            } else if (pk.type === 'tamper') {
              addRipple(p.victim.x, p.victim.y, '#F43F5E', 28);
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
        if (pk.label && pk.t > 0.22 && pk.t < 0.78) {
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
        p.victim.x,
        p.victim.y,
        17,
        '#0F172A',
        encrypted ? '#10B981' : '#38BDF8',
        'Victim Laptop',
        encrypted ? '#6EE7B7' : '#7DD3FC',
      );
      if (idx >= 1) {
        const atkStroke = mitmActive ? '#F43F5E' : '#F59E0B';
        drawCircleNode(
          p.attacker.x,
          p.attacker.y,
          17,
          '#1E1B2E',
          atkStroke,
          idx >= 3 && idx <= 5 ? 'MitM Proxy' : 'Attacker',
          mitmActive ? '#FDA4AF' : '#FCD34D',
        );
      }
      drawBoxNode(
        p.router.x,
        p.router.y,
        68,
        42,
        idx === 6 && state.defenses.dai ? '#10B981' : idx === 2 ? '#F59E0B' : '#38BDF8',
        'Gateway',
        idx === 6 && state.defenses.dai ? 'DAI ON' : '.1.1',
      );
      drawBoxNode(
        p.server.x,
        p.server.y,
        72,
        46,
        encrypted ? '#10B981' : '#38BDF8',
        'Web Server',
        encrypted ? 'TLS 1.3' : 'bank.ex',
      );
    },
  };
}
