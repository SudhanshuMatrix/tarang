import React, { useEffect, useRef } from 'react';

/**
 * High-performance HSB to RGBA color engine
 * Tuned to Doctor Strange cinematic Golden-Amber & Incandescent Fire (Hue 36-40)
 */
function hsbToRgb(h, s, b, a = 1.0) {
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const vNorm = Math.max(0, Math.min(100, b)) / 100;
  const c = vNorm * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vNorm - c;
  let r = 0, g = 0, bl = 0;
  if (h >= 0 && h < 60) {
    r = c; g = x; bl = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; bl = 0;
  }
  const R = Math.round((r + m) * 255);
  const G = Math.round((g + m) * 255);
  const B = Math.round((bl + m) * 255);
  return `rgba(${R}, ${G}, ${B}, ${Math.max(0, Math.min(1, a))})`;
}

/**
 * Doctor Strange Sling-Ring Eldritch Portal
 * Features:
 * - Radiant Golden-Amber & Incandescent Fire palette (free of red/pink tones)
 * - Plays portal sound INSTANTLY when loop begins carving (zero lag)
 * - Extends top arc all the way into 'N' (-26.4° / -0.46 rad)
 * - Skips body of 'N' and '4.0' (-26.4° to +65.9°)
 * - Seamless ambient golden-amber warmth bloom with zero cutouts
 */
export default function DrStrangePortal({
  onStart = () => {},
  onSealed = () => {},
  active = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let isRunning = true;
    let hasNotifiedStart = false;

    // Vector helper matching p5.Vector
    class Vec2 {
      constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
      }
      copy() {
        return new Vec2(this.x, this.y);
      }
      set(x, y) {
        if (typeof x === 'object') {
          this.y = x.y;
          this.x = x.x;
        } else {
          this.x = x;
          this.y = y;
        }
        return this;
      }
      add(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
      }
      mult(n) {
        this.x *= n;
        this.y *= n;
        return this;
      }
      div(n) {
        if (n !== 0) {
          this.x /= n;
          this.y /= n;
        }
        return this;
      }
      mag() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
      }
      normalize() {
        const m = this.mag();
        if (m !== 0) this.div(m);
        return this;
      }
      static add(v1, v2) {
        return new Vec2(v1.x + v2.x, v1.y + v2.y);
      }
    }

    const random = (min, max) => Math.random() * (max - min) + min;
    const constrain = (val, min, max) => Math.max(min, Math.min(max, val));
    const map = (n, start1, stop1, start2, stop2) =>
      ((n - start1) / (stop1 - start1)) * (stop2 - start2) + start2;

    const randomGaussian = (mean = 0, stdev = 1) => {
      let u = 1 - Math.random();
      let v = Math.random();
      let z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
      return mean + z * stdev;
    };

    let canvasW = 800;
    let canvasH = 600;
    let logoW = 760;
    let logoH = 428;
    let marginX = 190;
    let marginY = 107;
    let portalCenter = new Vec2(400, 300);
    let targetRadius = 150;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Exact angular boundaries for the loop:
    // Top arc continues right into the top corner of 'N' (-26.4° / -0.46 rad)
    // Bottom arc resumes from under '4.0' (+65.9° / +1.15 rad)
    const topArcEnd = -0.46;
    const bottomArcStart = 1.15;

    const isAngleInGap = (theta) => {
      const norm = Math.atan2(Math.sin(theta), Math.cos(theta));
      return norm > topArcEnd && norm < bottomArcStart;
    };

    const updateGeometry = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const pRect = parent.getBoundingClientRect();
      logoW = pRect.width || 760;
      logoH = pRect.height || 428;

      marginX = logoW * 0.25;
      marginY = logoH * 0.25;
      canvasW = logoW + marginX * 2;
      canvasH = logoH + marginY * 2;

      canvas.width = canvasW * dpr;
      canvas.height = canvasH * dpr;
      ctx.resetTransform?.();
      ctx.scale(dpr, dpr);

      const cx = marginX + logoW * 0.5381;
      const cy = marginY + logoH * 0.4592;
      portalCenter.set(cx, cy);

      targetRadius = logoH * 0.285;
    };

    updateGeometry();
    window.addEventListener('resize', updateGeometry);

    // Particle Classes using luminous Golden Amber (Hue 36-40, zero red)
    class BaseParticle {
      constructor(loc, vel) {
        this.location = loc.copy();
        this.velocity = vel.copy();
        this.acc = new Vec2(0, 0);
        this.fade = 255;
        this.fadeMinus = randomGaussian(15, 2);
        this.lighter = 100;
        this.situate = 88;
      }

      applyForce(force) {
        this.acc.add(force);
      }

      move() {
        this.velocity.add(this.acc);
        const mag = this.velocity.mag();
        const factor = map(mag, 18, 0, 5, 1);
        this.location.add(this.velocity.copy().div(Math.max(factor, 0.1)));
        this.acc.mult(0);
        this.fade -= this.fadeMinus;
        this.lighter -= 7;
      }

      draw(c) {
        if (this.fade <= 0) return;
        const lit = constrain(this.lighter, 55, 100);
        const alpha = Math.max(0, this.fade / 255);

        // Radiant Golden Amber: Hue 36-37, Saturation 88%
        c.strokeStyle = hsbToRgb(36, 88, lit, alpha);
        c.lineWidth = 1.7;

        const arrow = this.velocity.copy().mult(2);
        const dir = Vec2.add(this.location, arrow);

        c.beginPath();
        c.moveTo(this.location.x, this.location.y);
        c.lineTo(dir.x, dir.y);
        c.stroke();
      }

      isDead() {
        return (
          this.fade < 0 ||
          this.location.x < -40 ||
          this.location.x > canvasW + 40 ||
          this.location.y < -40 ||
          this.location.y > canvasH + 40
        );
      }
    }

    class SparkParticle extends BaseParticle {
      constructor(loc, vel) {
        super(loc, vel);
        this.fade = 255;
      }

      move() {
        this.applyForce(new Vec2(random(-0.2, 0.2), random(-0.1, -0.4)));
        this.velocity.add(this.acc);
        this.location.add(this.velocity.copy().normalize().mult(random(2, 4.2)));
        this.acc.mult(0);
        this.fade -= 4.5;
      }

      draw(c) {
        if (this.fade <= 0) return;
        const alpha = Math.max(0, this.fade / 255);

        // Incandescent Golden-Yellow Spark: Hue 40, Saturation 85%
        c.strokeStyle = hsbToRgb(40, 85, 100, alpha);
        c.lineWidth = 2.0;

        const arrow = this.velocity.copy().normalize().mult(random(2, 4.2));
        const dir = Vec2.add(this.location, arrow);

        c.beginPath();
        c.moveTo(this.location.x, this.location.y);
        c.lineTo(dir.x, dir.y);
        c.stroke();

        // White-hot star core at the spark tip
        if (this.fade > 160) {
          c.fillStyle = `rgba(255, 252, 230, ${alpha * 0.95})`;
          c.beginPath();
          c.arc(dir.x, dir.y, 1.4, 0, Math.PI * 2);
          c.fill();
        }
      }
    }

    class ParticleSystem {
      constructor(origin) {
        this.origin = origin.copy();
        this.particles = [];
      }

      addParticle(velocity) {
        const rand = random(0, 1);
        if (rand <= 0.32) {
          this.particles.push(new SparkParticle(this.origin, velocity.copy()));
        } else {
          this.particles.push(new BaseParticle(this.origin, velocity.copy()));
        }
      }

      applyForce(force) {
        for (let i = 0; i < this.particles.length; i++) {
          this.particles[i].applyForce(force);
        }
      }

      run(c) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          p.move();
          p.draw(c);
          if (p.isDead()) {
            this.particles.splice(i, 1);
          }
        }
      }
    }

    // Portal State Machine
    class PortalBuilder {
      constructor(center) {
        this.center = center;
        this.reset();
      }

      reset() {
        // Start carving the arc immediately from frame 1 for instant ring & audio sync
        this.state = 'DRAWING_ARC';
        this.timer = 0;
        this.buildProgress = 0;
        this.currentRadius = 25;
        this.angle = -Math.PI / 2;
        this.angleVelocity = 0.04;
        this.sealFlash = 0;

        this.leadSystem = new ParticleSystem(this.center);
        this.particleSystems = [];
        for (let i = 0; i < 9; i++) {
          this.particleSystems.push(new ParticleSystem(this.center));
        }
      }

      update() {
        this.timer += 1;
        const gravity = new Vec2(0, 0.3);

        // Frame 1 instant audio cue (zero lag)
        if (!hasNotifiedStart) {
          hasNotifiedStart = true;
          onStart();
        }

        if (this.state === 'IGNITING') {
          this.currentRadius = 20;
          const pos = new Vec2(
            this.center.x + this.currentRadius * Math.cos(this.angle),
            this.center.y + this.currentRadius * Math.sin(this.angle)
          );
          this.leadSystem.origin.set(pos.x, pos.y);

          for (let i = 0; i < 2; i++) {
            const vel = new Vec2(random(-2, 2), random(-3, 0));
            this.leadSystem.addParticle(vel);
          }
          this.leadSystem.applyForce(gravity);

          if (this.timer > 15) {
            this.state = 'DRAWING_ARC';
            this.timer = 0;
          }
        } else if (this.state === 'DRAWING_ARC') {
          this.buildProgress = Math.min(1.0, this.buildProgress + 0.009);
          this.currentRadius = map(this.buildProgress, 0, 1.0, 25, targetRadius);

          this.angleVelocity = map(this.buildProgress, 0, 1.0, 0.04, 0.32);
          this.angle += this.angleVelocity;

          const isInGap = isAngleInGap(this.angle);

          const leadPos = new Vec2(
            this.center.x + this.currentRadius * Math.cos(this.angle),
            this.center.y + this.currentRadius * Math.sin(this.angle)
          );

          const perpendicular = new Vec2(
            leadPos.y - this.center.y,
            -(leadPos.x - this.center.x)
          );
          perpendicular.normalize();
          perpendicular.mult(this.angleVelocity * 70);

          if (!isInGap) {
            this.leadSystem.origin.set(leadPos.x, leadPos.y);
            for (let s = 0; s < 4; s++) {
              const spreadVel = perpendicular.copy().add(new Vec2(random(-2, 2), random(-2, 2)));
              this.leadSystem.addParticle(spreadVel);
            }
            this.leadSystem.applyForce(gravity);
          }

          const activeSysCount = Math.floor(this.buildProgress * 9);
          for (let i = 0; i < activeSysCount; i++) {
            const theta = this.angle - (i * (Math.PI * 2 * this.buildProgress)) / activeSysCount;
            if (isAngleInGap(theta)) continue;

            const pos = new Vec2(
              this.center.x + this.currentRadius * Math.cos(theta),
              this.center.y + this.currentRadius * Math.sin(theta)
            );
            const perp = new Vec2(pos.y - this.center.y, -(pos.x - this.center.x));
            perp.normalize().mult(this.angleVelocity * 70);
            this.particleSystems[i].origin.set(pos.x, pos.y);
            this.particleSystems[i].addParticle(perp);
            this.particleSystems[i].applyForce(gravity);
          }

          if (this.buildProgress >= 1.0) {
            this.state = 'SEALING';
            this.sealFlash = 1.0;
            onSealed();
          }
        } else if (this.state === 'SEALING') {
          this.sealFlash = Math.max(0, this.sealFlash - 0.05);
          this.currentRadius += (targetRadius - this.currentRadius) * 0.1;
          this.angle += this.angleVelocity;

          for (let i = 0; i < 9; i++) {
            const theta = (i * Math.PI * 2) / 9 + random(-0.2, 0.2);
            if (isAngleInGap(theta)) continue;

            const pos = new Vec2(
              this.center.x + this.currentRadius * Math.cos(theta),
              this.center.y + this.currentRadius * Math.sin(theta)
            );
            const radial = new Vec2(pos.x - this.center.x, pos.y - this.center.y);
            radial.normalize().mult(random(6, 14));
            this.particleSystems[i].origin.set(pos.x, pos.y);
            this.particleSystems[i].addParticle(radial);
          }

          if (this.sealFlash <= 0.02) {
            this.state = 'ACTIVE';
          }
        } else {
          this.currentRadius += (targetRadius - this.currentRadius) * 0.05;
          this.angleVelocity = constrain(this.angleVelocity + 0.001, 0, 0.32);
          this.angle += this.angleVelocity;

          this.particleSystems.forEach((ps) => {
            const jitterAngle = this.angle - random(0, Math.PI * 2);
            if (isAngleInGap(jitterAngle)) return;

            const pos = new Vec2(
              this.center.x + this.currentRadius * Math.cos(jitterAngle),
              this.center.y + this.currentRadius * Math.sin(jitterAngle)
            );
            const perp = new Vec2(pos.y - this.center.y, -(pos.x - this.center.x));
            perp.normalize().mult(this.angleVelocity * 70);
            ps.origin.set(pos.x, pos.y);
            ps.addParticle(perp);
            ps.applyForce(gravity);
          });
        }
      }

      draw(c) {
        const cx = this.center.x;
        const cy = this.center.y;
        const r = this.currentRadius;

        // 1. Ambient Warmth Bloom in Radiant Golden-Amber (#FFA200 spectrum, zero red)
        if (this.state !== 'IGNITING') {
          const glowAlpha = this.state === 'DRAWING_ARC' ? this.buildProgress * 0.26 : 0.30;
          const radialGlow = c.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.4);
          radialGlow.addColorStop(0, 'rgba(255, 170, 0, 0)');
          radialGlow.addColorStop(0.7, `rgba(255, 160, 20, ${glowAlpha * 0.65})`);
          radialGlow.addColorStop(0.9, `rgba(255, 140, 10, ${glowAlpha})`);
          radialGlow.addColorStop(1, 'rgba(255, 110, 0, 0)');
          c.fillStyle = radialGlow;
          c.beginPath();
          c.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
          c.fill();
        }

        // 2. Fiery Molten Ring Rim in Dazzling Golden Amber
        if (this.state === 'DRAWING_ARC') {
          const arcAngle = this.buildProgress * Math.PI * 2;
          c.lineWidth = 3.2;
          c.strokeStyle = hsbToRgb(38, 90, 100, 0.95);
          c.shadowColor = '#FFA200';
          c.shadowBlur = 18;
          c.beginPath();
          c.arc(cx, cy, r, this.angle - arcAngle, this.angle);
          c.stroke();

          c.lineWidth = 1.4;
          c.strokeStyle = 'rgba(255, 248, 220, 0.98)';
          c.beginPath();
          c.arc(cx, cy, r, this.angle - arcAngle, this.angle);
          c.stroke();
          c.shadowBlur = 0;
        } else if (this.state === 'SEALING' || this.state === 'ACTIVE') {
          // Circular rim extends from under 4.0 (+1.15 rad) through bottom, left, top right into N (-0.46 rad)
          c.lineWidth = 2.8;
          c.strokeStyle = hsbToRgb(38, 90, 100, 0.94);
          c.shadowColor = '#FFA200';
          c.shadowBlur = 20;
          c.beginPath();
          c.arc(cx, cy, r, bottomArcStart, topArcEnd);
          c.stroke();
          c.shadowBlur = 0;

          // Inner incandescent white-gold core filament
          c.lineWidth = 1.3;
          c.strokeStyle = 'rgba(255, 248, 220, 0.98)';
          c.beginPath();
          c.arc(cx, cy, r + 0.5, bottomArcStart, topArcEnd);
          c.stroke();

          // Dynamic spinning flame arcs in golden amber
          for (let a = 0; a < 4; a++) {
            const baseAngle = this.angle * (1.2 + a * 0.3) + (a * Math.PI) / 2;
            if (isAngleInGap(baseAngle)) continue;

            const normAngle = Math.atan2(Math.sin(baseAngle), Math.cos(baseAngle));
            const arcLen = random(0.3, 0.65);
            c.lineWidth = random(2.5, 4.0);
            c.strokeStyle = a % 2 === 0 ? hsbToRgb(40, 85, 100, 0.95) : hsbToRgb(36, 90, 96, 0.92);
            c.beginPath();
            c.arc(cx, cy, r + random(-1.5, 1.5), normAngle, normAngle + arcLen);
            c.stroke();
          }
        }

        // 3. Sealing Flash Blast
        if (this.sealFlash > 0.01) {
          c.fillStyle = `rgba(255, 245, 215, ${this.sealFlash * 0.82})`;
          c.beginPath();
          c.arc(cx, cy, r + 6, bottomArcStart, topArcEnd);
          c.stroke();
        }

        // 4. Run Particle Systems
        this.leadSystem.run(c);
        this.particleSystems.forEach((ps) => ps.run(c));
      }
    }

    const builder = new PortalBuilder(portalCenter);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const dist = Math.hypot(mx - portalCenter.x, my - portalCenter.y);
      if (dist < targetRadius * 1.5) {
        builder.angleVelocity = Math.min(builder.angleVelocity + 0.006, 0.36);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Animation Loop
    const render = () => {
      if (!isRunning) return;

      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.globalCompositeOperation = 'lighter';

      builder.center = portalCenter;
      builder.update();
      builder.draw(ctx);

      ctx.globalCompositeOperation = 'source-over';
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      isRunning = false;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', updateGeometry);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [onStart, onSealed, active]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-[-25%] w-[150%] h-[150%] pointer-events-none select-none z-10"
      style={{
        filter: 'drop-shadow(0 0 24px rgba(255,168,0,0.8)) drop-shadow(0 0 50px rgba(255,130,0,0.4))',
      }}
    />
  );
}
