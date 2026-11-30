import type { SceneCanvasHelpers, SceneController } from '../../schema/lesson.schema';

export interface DdosState {
  normalLoad: number;
  scanMode: 'iot' | 'target';
  scannedCount: number;
  botCount: number;
  attackVector: 'udp' | 'syn' | 'http';
  c2Triggered: boolean;
  attackIntensity: number;
  failedLogins: number;
  defenses: {
    rateLimit: boolean;
    synCookies: boolean;
    anycastWaf: boolean;
  };
}

export function getDdosMitigationStrength(state: DdosState): number {
  let score = 0;
  if (state.defenses.rateLimit) score += 0.28;
  if (state.defenses.synCookies) score += 0.3;
  if (state.defenses.anycastWaf) score += 0.38;
  return Math.min(0.96, score);
}

interface Point {
  x: number;
  y: number;
}

interface LegitUser extends Point {
  label: string;
}

interface BotNode extends Point {
  id: number;
  infected: boolean;
  scanned: boolean;
}

interface DdosPacket {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
  speed: number;
  type: 'legit' | 'reply' | 'scan' | 'c2' | 'attack';
  willDropAtShield: boolean;
  willBounceAtOrigin: boolean;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

const BOT_NODE_COUNT = 14;

function buildTopology(cw: number, ch: number, state: DdosState, slideIdx: number) {
  const legitUsers: LegitUser[] = [
    { x: cw * 0.11, y: ch * 0.22, label: 'User A' },
    { x: cw * 0.11, y: ch * 0.5, label: 'User B' },
    { x: cw * 0.11, y: ch * 0.78, label: 'User C' },
  ];

  let activeBots = Math.max(4, Math.min(BOT_NODE_COUNT, Math.round((state.botCount / 500) * BOT_NODE_COUNT) + 3));
  if (slideIdx === 3) {
    activeBots = Math.max(5, Math.min(BOT_NODE_COUNT, Math.round((state.botCount / 500) * BOT_NODE_COUNT) + 4));
  } else if (slideIdx === 4) {
    activeBots = Math.max(6, Math.min(BOT_NODE_COUNT, Math.round((state.botCount / 500) * BOT_NODE_COUNT) + 5));
  } else if (slideIdx >= 5) {
    activeBots = BOT_NODE_COUNT;
  }

  const botNodes: BotNode[] = [];
  for (let i = 0; i < BOT_NODE_COUNT; i++) {
    const row = i % 7;
    const col = Math.floor(i / 7);
    const x = cw * (0.28 + col * 0.12) + (row % 2 === 0 ? -8 : 8);
    const y = ch * (0.14 + (row / 6) * 0.72);
    botNodes.push({
      x,
      y,
      id: i,
      infected: i < activeBots,
      scanned: i < state.scannedCount,
    });
  }

  const pos = {
    attacker: { x: cw * 0.1, y: ch * 0.5 },
    c2: { x: cw * 0.23, y: ch * 0.5 },
    shield: { x: cw * 0.68, y: ch * 0.5 },
    origin: { x: cw * 0.85, y: ch * 0.5 },
  };

  return { legitUsers, botNodes, activeBots, pos };
}

export function createDdosScene(): SceneController<DdosState> {
  let frameCount = 0;
  let packets: DdosPacket[] = [];
  let ripples: Ripple[] = [];

  const spawnPacket = (
    from: Point,
    to: Point,
    type: DdosPacket['type'],
    speed = 0.018,
    willDropAtShield = false,
    willBounceAtOrigin = false,
  ) => {
    packets.push({
      sx: from.x,
      sy: from.y,
      tx: to.x,
      ty: to.y,
      t: 0,
      speed: speed * (0.85 + Math.random() * 0.3),
      type,
      willDropAtShield,
      willBounceAtOrigin,
    });
  };

  const addRipple = (x: number, y: number, color: string, maxR = 45) => {
    ripples.push({ x, y, r: 6, maxR, color, alpha: 0.9 });
  };

  return {
    clearTransient() {
      packets = [];
      ripples = [];
    },
    onBurst(kind, state, slideIndex, width, height) {
      const { legitUsers, botNodes, pos } = buildTopology(width, height, state, slideIndex);
      if (kind === 'legit') {
        legitUsers.forEach((u) => spawnPacket(u, pos.origin, 'legit', 0.022));
      } else if (kind === 'scan') {
        addRipple(pos.attacker.x, pos.attacker.y, '#F59E0B', 95);
        botNodes.slice(0, 6).forEach((b) => spawnPacket(pos.attacker, b, 'scan', 0.028));
      } else if (kind === 'recruit') {
        addRipple(pos.c2.x, pos.c2.y, '#F59E0B', 65);
      } else if (kind === 'c2') {
        addRipple(pos.c2.x, pos.c2.y, '#F59E0B', 95);
        botNodes.forEach((b) => {
          if (b.infected) spawnPacket(pos.c2, b, 'c2', 0.032);
        });
      } else if (kind === 'login') {
        spawnPacket(legitUsers[1], pos.origin, 'legit', 0.022, false, true);
      }
    },
    step(h: SceneCanvasHelpers, state: DdosState, slideIdx: number, staticOnly: boolean) {
      const { ctx, width: cw, height: ch, drawLine, drawCircleNode, roundRect } = h;
      if (!staticOnly) frameCount++;

      const { legitUsers, botNodes, activeBots, pos } = buildTopology(cw, ch, state, slideIdx);
      const mit = getDdosMitigationStrength(state);

      // Subtle radial glow behind origin server
      const originGlowColor =
        slideIdx === 4 || slideIdx === 5 || (slideIdx === 6 && mit < 0.4)
          ? 'rgba(244, 63, 94, 0.14)'
          : slideIdx === 6
            ? 'rgba(16, 185, 129, 0.14)'
            : 'rgba(56, 189, 248, 0.12)';
      const grad = ctx.createRadialGradient(pos.origin.x, pos.origin.y, 10, pos.origin.x, pos.origin.y, 90);
      grad.addColorStop(0, originGlowColor);
      grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      // --- SPAWN PACKETS BASED ON CURRENT SLIDE ---
      if (!staticOnly) {
        if (slideIdx === 0) {
          const interval = Math.max(8, Math.round(38 - state.normalLoad * 0.28));
          if (frameCount % interval === 0) {
            const u = legitUsers[Math.floor(Math.random() * legitUsers.length)];
            spawnPacket(u, pos.origin, 'legit', 0.017);
          }
        } else if (slideIdx === 1) {
          if (frameCount % 22 === 0) {
            if (state.scanMode === 'iot') {
              const targetBot = botNodes[Math.floor(Math.random() * botNodes.length)];
              spawnPacket(pos.attacker, targetBot, 'scan', 0.024);
            } else {
              spawnPacket(pos.attacker, pos.origin, 'scan', 0.02);
            }
          }
        } else if (slideIdx === 2) {
          if (frameCount % 18 === 0) {
            const b = botNodes[Math.floor(Math.random() * activeBots)];
            spawnPacket(b, pos.c2, 'c2', 0.022);
          }
        } else if (slideIdx === 3) {
          if (state.c2Triggered && frameCount % 16 === 0) {
            const b = botNodes[Math.floor(Math.random() * activeBots)];
            spawnPacket(pos.c2, b, 'c2', 0.028);
          }
          if (state.c2Triggered && frameCount % 55 === 0) {
            addRipple(pos.c2.x, pos.c2.y, '#F59E0B', 70);
          }
        } else if (slideIdx === 4) {
          const burstCount = Math.max(1, Math.round(state.attackIntensity / 28));
          if (frameCount % 4 === 0) {
            for (let i = 0; i < burstCount; i++) {
              const b = botNodes[Math.floor(Math.random() * activeBots)];
              const speed = state.attackVector === 'udp' ? 0.032 : state.attackVector === 'syn' ? 0.025 : 0.02;
              spawnPacket(b, pos.origin, 'attack', speed);
            }
          }
          if (frameCount % 36 === 0) {
            const u = legitUsers[Math.floor(Math.random() * legitUsers.length)];
            spawnPacket(u, pos.origin, 'legit', 0.014, false, state.attackIntensity > 65);
          }
        } else if (slideIdx === 5) {
          if (frameCount % 3 === 0) {
            for (let i = 0; i < 3; i++) {
              const b = botNodes[Math.floor(Math.random() * botNodes.length)];
              spawnPacket(b, pos.origin, 'attack', 0.03);
            }
          }
          if (frameCount % 26 === 0) {
            const u = legitUsers[Math.floor(Math.random() * legitUsers.length)];
            spawnPacket(u, pos.origin, 'legit', 0.016, false, true);
          }
        } else if (slideIdx === 6) {
          if (frameCount % 4 === 0) {
            for (let i = 0; i < 2; i++) {
              const b = botNodes[Math.floor(Math.random() * botNodes.length)];
              const blocked = Math.random() < mit;
              spawnPacket(b, blocked ? pos.shield : pos.origin, 'attack', 0.028, blocked, false);
            }
          }
          if (frameCount % 22 === 0) {
            const u = legitUsers[Math.floor(Math.random() * legitUsers.length)];
            spawnPacket(u, pos.origin, 'legit', 0.018, false, mit < 0.3);
          }
        }
      }

      // --- DRAW CONNECTION LINES ---
      ctx.save();
      if (slideIdx === 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.lineWidth = 1.5;
        legitUsers.forEach((u) => drawLine(u, pos.origin));
      } else if (slideIdx === 1) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.14)';
        ctx.setLineDash([4, 4]);
        botNodes.forEach((b) => drawLine(pos.attacker, b));
        ctx.setLineDash([]);
      } else if (slideIdx === 2 || slideIdx === 3) {
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
        ctx.lineWidth = 2;
        drawLine(pos.attacker, pos.c2);

        ctx.lineWidth = 1;
        botNodes.forEach((b) => {
          if (!b.infected) return;
          ctx.strokeStyle =
            slideIdx === 3 && state.c2Triggered ? 'rgba(244, 63, 94, 0.25)' : 'rgba(245, 158, 11, 0.2)';
          drawLine(pos.c2, b);
        });
      } else if (slideIdx >= 4) {
        botNodes.forEach((b) => {
          if (!b.infected) return;
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.12)';
          ctx.lineWidth = 1;
          drawLine(b, { x: slideIdx === 6 && mit > 0 ? pos.shield.x : pos.origin.x, y: pos.origin.y });
        });
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 1.2;
        legitUsers.forEach((u) => drawLine(u, pos.origin));
      }
      ctx.restore();

      // --- UPDATE & DRAW RIPPLES ---
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (!staticOnly) {
          rp.r += 1.4;
          rp.alpha -= 0.022;
        }
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // --- UPDATE & DRAW PACKETS ---
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        if (!staticOnly) p.t += p.speed;

        if (p.t >= 1) {
          if (!staticOnly) {
            if (p.type === 'legit' && !p.willBounceAtOrigin) {
              if (slideIdx === 0 || (slideIdx === 6 && mit >= 0.3)) {
                spawnPacket({ x: p.tx, y: p.ty }, { x: p.sx, y: p.sy }, 'reply', 0.02);
              }
            } else if (p.type === 'legit' && p.willBounceAtOrigin) {
              addRipple(pos.origin.x - 26, pos.origin.y + (Math.random() * 24 - 12), '#F43F5E', 22);
            } else if (p.willDropAtShield) {
              addRipple(pos.shield.x, pos.shield.y + (Math.random() * 50 - 25), '#10B981', 18);
            } else if (p.type === 'attack') {
              if (Math.random() < 0.25) {
                addRipple(pos.origin.x, pos.origin.y, '#F43F5E', 36);
              }
            }
          }
          packets.splice(i, 1);
          continue;
        }

        const targetY = p.willDropAtShield ? p.sy * 0.35 + pos.shield.y * 0.65 : p.ty;
        const x = p.sx + (p.tx - p.sx) * p.t;
        const y = p.sy + (targetY - p.sy) * p.t;

        ctx.save();
        if (p.type === 'legit') {
          ctx.fillStyle = '#38BDF8';
          ctx.shadowColor = '#38BDF8';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'reply') {
          ctx.fillStyle = '#34D399';
          ctx.shadowColor = '#34D399';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'scan' || p.type === 'c2') {
          ctx.fillStyle = '#FBBF24';
          ctx.shadowColor = '#FBBF24';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'attack') {
          ctx.fillStyle = '#FB7185';
          ctx.shadowColor = '#F43F5E';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (packets.length > 260) {
        packets.splice(0, packets.length - 260);
      }

      // --- DRAW NODES ---
      if (slideIdx === 0 || slideIdx >= 4) {
        legitUsers.forEach((u) => {
          drawCircleNode(u.x, u.y, 13, '#0F172A', '#38BDF8', u.label, '#7DD3FC');
        });
      }

      if (slideIdx >= 1 && slideIdx <= 3) {
        drawCircleNode(pos.attacker.x, pos.attacker.y, 18, '#1E1B2E', '#F43F5E', 'Attacker', '#FDA4AF');
      }

      if (slideIdx === 2 || slideIdx === 3) {
        drawCircleNode(pos.c2.x, pos.c2.y, 16, '#1E293B', '#F59E0B', 'C2 Server', '#FCD34D');
      }

      if (slideIdx >= 1) {
        botNodes.forEach((b, idx) => {
          let stroke = '#475569';
          let fill = '#0F172A';
          if (slideIdx === 1) {
            const isVuln = idx < state.scannedCount;
            stroke = isVuln ? '#F59E0B' : '#334155';
            fill = isVuln ? 'rgba(245, 158, 11, 0.18)' : '#0F172A';
          } else if (b.infected) {
            stroke = slideIdx >= 4 ? '#F43F5E' : '#F59E0B';
            fill = slideIdx >= 4 ? 'rgba(244, 63, 94, 0.2)' : 'rgba(245, 158, 11, 0.18)';
          }
          ctx.save();
          ctx.beginPath();
          ctx.arc(b.x, b.y, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = stroke;
          ctx.stroke();
          ctx.restore();
        });

        ctx.save();
        ctx.fillStyle = slideIdx >= 4 ? '#FDA4AF' : '#FCD34D';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          slideIdx === 1 ? 'IOT DEVICES' : `BOTNET (${state.botCount} NODES)`,
          cw * 0.34,
          ch - 14,
        );
        ctx.restore();
      }

      // Defense Shield / Scrubbing Wall (Slide 7)
      if (slideIdx === 6) {
        ctx.save();
        const shieldActive = mit > 0;
        ctx.strokeStyle = shieldActive ? '#10B981' : '#475569';
        ctx.lineWidth = shieldActive ? 4 : 2;
        ctx.setLineDash(shieldActive ? [] : [6, 6]);
        ctx.shadowColor = shieldActive ? '#10B981' : 'transparent';
        ctx.shadowBlur = shieldActive ? 14 : 0;
        ctx.beginPath();
        ctx.moveTo(pos.shield.x, ch * 0.14);
        ctx.lineTo(pos.shield.x, ch * 0.86);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = shieldActive ? '#064E3B' : '#1E293B';
        ctx.strokeStyle = shieldActive ? '#10B981' : '#475569';
        ctx.lineWidth = 1;
        roundRect(pos.shield.x - 44, ch * 0.06, 88, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = shieldActive ? '#6EE7B7' : '#94A3B8';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(shieldActive ? `WAF ${Math.round(mit * 100)}%` : 'SHIELD OFF', pos.shield.x, ch * 0.06 + 14);
        ctx.restore();
      }

      // Origin Target Server (Always visible)
      const isOverloaded =
        (slideIdx === 4 && state.attackIntensity > 55) || slideIdx === 5 || (slideIdx === 6 && mit < 0.35);
      const serverStroke = isOverloaded ? '#F43F5E' : slideIdx === 6 ? '#10B981' : '#38BDF8';
      const serverFill = isOverloaded ? 'rgba(244, 63, 94, 0.2)' : '#0F172A';

      ctx.save();
      if (isOverloaded) {
        const pulse = 32 + Math.sin(frameCount * 0.14) * 5;
        ctx.beginPath();
        ctx.arc(pos.origin.x, pos.origin.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      roundRect(pos.origin.x - 24, pos.origin.y - 26, 48, 52, 10);
      ctx.fillStyle = serverFill;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = serverStroke;
      ctx.stroke();

      ctx.fillStyle = serverStroke;
      ctx.fillRect(pos.origin.x - 13, pos.origin.y - 13, 26, 4);
      ctx.fillRect(pos.origin.x - 13, pos.origin.y - 2, 26, 4);
      ctx.fillRect(pos.origin.x - 13, pos.origin.y + 9, 16, 4);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Origin Server', pos.origin.x, pos.origin.y + 42);

      ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = isOverloaded ? '#FDA4AF' : '#6EE7B7';
      ctx.fillText(
        isOverloaded ? (slideIdx === 5 ? '503 DOWN' : 'SATURATED') : '200 HEALTHY',
        pos.origin.x,
        pos.origin.y + 56,
      );
      ctx.restore();
    },
  };
}
