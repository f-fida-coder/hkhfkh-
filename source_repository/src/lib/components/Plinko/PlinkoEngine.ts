import { binPayouts } from '$lib/constants/game';
import {
  rowCount,
  winRecords,
  riskLevel,
  betAmount,
  balance,
  betAmountOfExistingBalls,
  totalProfitHistory,
} from '$lib/stores/game';
import { RiskLevel, type RowCount } from '$lib/types';
import { getRgsUrl, getSessionToken } from '$lib/utils/rgs';
import { getAnonId } from '$lib/utils/auth';
import { getRandomBetween } from '$lib/utils/numbers';
import Matter, { type IBodyDefinition } from 'matter-js';
import { get } from 'svelte/store';
import { v4 as uuidv4 } from 'uuid';

type BallFrictionsByRowCount = {
  friction: NonNullable<IBodyDefinition['friction']>;
  frictionAirByRowCount: Record<RowCount, NonNullable<IBodyDefinition['frictionAir']>>;
};

class PlinkoEngine {

  private canvas: HTMLCanvasElement;

  private betAmount: number;

  private rowCount: RowCount;

  private riskLevel: RiskLevel;

  private forceFixedMode: boolean = false;

  private engine: Matter.Engine;
  private render: Matter.Render;
  private runner: Matter.Runner;

  private pins: Matter.Body[] = [];

  private walls: Matter.Body[] = [];

  private sensor: Matter.Body;

  private pinsLastRowXCoords: number[] = [];

  static WIDTH = 760;
  static HEIGHT = 570;

  private static PADDING_X = 52;
  private static PADDING_TOP = 36;
  private static PADDING_BOTTOM = 28;

  private static PIN_CATEGORY = 0x0001;
  private static BALL_CATEGORY = 0x0002;

  private static ballFrictions: BallFrictionsByRowCount = {
    friction: 0.5,
    frictionAirByRowCount: {
      8: 0.0395,
      9: 0.041,
      10: 0.038,
      11: 0.0355,
      12: 0.0414,
      13: 0.0437,
      14: 0.0401,
      15: 0.0418,
      16: 0.0364,
    },
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.betAmount = get(betAmount);
    this.rowCount = get(rowCount);
    this.riskLevel = get(riskLevel);
    betAmount.subscribe((value) => (this.betAmount = value));
    rowCount.subscribe((value) => this.updateRowCount(value));
    riskLevel.subscribe((value) => (this.riskLevel = value));

    this.loadGameSettings();

    this.engine = Matter.Engine.create({
      timing: {
        timeScale: 1,
      },
    });
    this.render = Matter.Render.create({
      engine: this.engine,
      canvas: this.canvas,
      options: {
        width: PlinkoEngine.WIDTH,
        height: PlinkoEngine.HEIGHT,
        background: '#0f1728',
        wireframes: false,
      },
    });
    this.runner = Matter.Runner.create();

    this.placePinsAndWalls();

    this.sensor = Matter.Bodies.rectangle(
      this.canvas.width / 2,
      this.canvas.height + 40,
      this.canvas.width * 2,
      100,
      {
        isSensor: true,
        isStatic: true,
        render: {
          visible: false,
        },
      },
    );
    Matter.Composite.add(this.engine.world, [this.sensor]);

    Matter.Events.on(this.engine, 'beforeUpdate', () => {
      this.pins.forEach((pin) => {
        if (pin.label === 'hit-pin') {
          const currentScale = pin.render.sprite?.xScale || 1;
          if (currentScale > 1) {
            const newScale = Math.max(1, currentScale - 0.05);
            Matter.Body.scale(pin, newScale / currentScale, newScale / currentScale);
            if (pin.render.sprite) {
              pin.render.sprite.xScale = newScale;
              pin.render.sprite.yScale = newScale;
            }
            if (newScale === 1) {
              pin.label = '';
            }
          }
        }
      });
    });

    Matter.Events.on(this.engine, 'collisionStart', ({ pairs }) => {
      pairs.forEach(({ bodyA, bodyB }) => {
        if (bodyA === this.sensor) {
          this.handleBallEnterBin(bodyB);
        } else if (bodyB === this.sensor) {
          this.handleBallEnterBin(bodyA);
        }

        const isBodyAPin = bodyA.collisionFilter.category === PlinkoEngine.PIN_CATEGORY;
        const isBodyBPin = bodyB.collisionFilter.category === PlinkoEngine.PIN_CATEGORY;

        if (isBodyAPin || isBodyBPin) {
          const pinBody = isBodyAPin ? bodyA : bodyB;
          const ballBody = isBodyAPin ? bodyB : bodyA;

          // DETERMINISTIC PATH LOGIC (STAKE COMPLIANCE)
          if (ballBody.label.startsWith('path:')) {
            const pathData = ballBody.label.replace('path:', '');
            // Calculate current row based on Y position
            const rowHeight = (PlinkoEngine.HEIGHT - PlinkoEngine.PADDING_TOP - PlinkoEngine.PADDING_BOTTOM) / (this.rowCount - 1);
            const currentRow = Math.floor((pinBody.position.y - PlinkoEngine.PADDING_TOP) / rowHeight);

            if (currentRow >= 0 && currentRow < pathData.length) {
              const direction = pathData[currentRow] === '1' ? 1 : -1;
              // Apply a small horizontal nudge to guide the ball
              const force = 0.0015 * direction;
              Matter.Body.applyForce(ballBody, ballBody.position, { x: force, y: 0 });
            }
          }

          if (pinBody.label !== 'hit-pin') {
            pinBody.label = 'hit-pin';
            Matter.Body.scale(pinBody, 1.5, 1.5);
            const originalFill = pinBody.render.fillStyle;
            pinBody.render.fillStyle = '#ffffff';
            pinBody.render.shadowBlur = 25;
            pinBody.render.shadowColor = 'rgba(255, 255, 255, 0.6)';

            setTimeout(() => {
              Matter.Body.scale(pinBody, 1 / 1.5, 1 / 1.5);
              pinBody.render.fillStyle = originalFill;
              pinBody.render.shadowBlur = 0;
              pinBody.label = 'pin';
            }, 100);
          }
        }
      });
    });
  }

  start() {
    Matter.Render.run(this.render);
    Matter.Runner.run(this.runner, this.engine);
  }

  stop() {
    Matter.Render.stop(this.render);
    Matter.Runner.stop(this.runner);
  }

  private async loadGameSettings() {
    try {
      const response = await fetch('/api/game/settings');
      const data = await response.json();
      this.forceFixedMode = data.forceFixedMode || false;
    } catch (error) {
      console.error('Failed to load game settings:', error);
      this.forceFixedMode = false;
    }
  }


  dropBall(precalculatedPath?: string) {
    const ballOffsetRangeX = this.pinDistanceX * 0.8;
    const ballRadius = this.pinRadius * 2;
    const { friction, frictionAirByRowCount } = PlinkoEngine.ballFrictions;

    let label = 'ball';
    let startX = PlinkoEngine.WIDTH / 2;

    if (!precalculatedPath) {
      console.error('CRITICAL: Ball dropped without pre-calculated path. This is not allowed in production.');
      return;
    }

    label = `path:${precalculatedPath}`;
    startX = PlinkoEngine.WIDTH / 2;

    const ball = Matter.Bodies.circle(
      startX,
      0,
      ballRadius,
      {
        label,
        restitution: 0.8,
        friction,
        frictionAir: frictionAirByRowCount[this.rowCount],
        collisionFilter: {
          category: PlinkoEngine.BALL_CATEGORY,
          mask: PlinkoEngine.PIN_CATEGORY,
        },
        render: {
          fillStyle:
            this.riskLevel === RiskLevel.LOW
              ? '#ffd700'
              : this.riskLevel === RiskLevel.MEDIUM
                ? '#ffa500'
                : '#ff0000',
        },
      },
    );
    Matter.Composite.add(this.engine.world, ball);

    betAmountOfExistingBalls.update((value) => ({ ...value, [ball.id]: this.betAmount }));
    balance.update((balance) => balance - this.betAmount);
  }

  get binsWidthPercentage(): number {
    const lastPinX = this.pinsLastRowXCoords[this.pinsLastRowXCoords.length - 1];
    return (lastPinX - this.pinsLastRowXCoords[0]) / PlinkoEngine.WIDTH;
  }

  private get pinDistanceX(): number {
    const lastRowPinCount = 3 + this.rowCount - 1;
    return (this.canvas.width - PlinkoEngine.PADDING_X * 2) / (lastRowPinCount - 1);
  }

  private get pinRadius(): number {
    return (24 - this.rowCount) / 2;
  }

  private updateRowCount(rowCount: RowCount) {
    if (rowCount === this.rowCount) {
      return;
    }
    this.removeAllBalls();
    this.rowCount = rowCount;
    this.placePinsAndWalls();
  }

  private handleBallEnterBin(ball: Matter.Body) {
    let binIndex = this.pinsLastRowXCoords.findLastIndex((pinX) => pinX < ball.position.x);

    if (ball.position.x <= this.pinsLastRowXCoords[0]) {
      binIndex = 0;
    } else if (ball.position.x >= this.pinsLastRowXCoords[this.pinsLastRowXCoords.length - 1]) {
      binIndex = this.pinsLastRowXCoords.length - 2;
    }

    if (binIndex !== -1 && binIndex < this.pinsLastRowXCoords.length - 1) {
      const betAmount = get(betAmountOfExistingBalls)[ball.id] ?? 0;
      const multiplier = binPayouts[this.rowCount][this.riskLevel][binIndex];
      const payoutValue = betAmount * multiplier;
      const profit = payoutValue - betAmount;

      winRecords.update((records) => [
        ...records,
        {
          id: uuidv4(),
          betAmount,
          rowCount: this.rowCount,
          binIndex,
          payout: {
            multiplier,
            value: payoutValue,
          },
          profit,
        },
      ]);
      totalProfitHistory.update((history) => {
        const lastTotalProfit = history.slice(-1)[0];
        return [...history, lastTotalProfit + profit];
      });
      balance.update((balance) => balance + payoutValue);

      this.reportCompletionToStake({
        payout_multiplier: multiplier,
        bin_index: binIndex
      });
    }

    Matter.Composite.remove(this.engine.world, ball);
    betAmountOfExistingBalls.update((value) => {
      const newValue = { ...value };
      delete newValue[ball.id];
      return newValue;
    });
  }

  private placePinsAndWalls() {
    const { PADDING_X, PADDING_TOP, PADDING_BOTTOM, PIN_CATEGORY, BALL_CATEGORY } = PlinkoEngine;

    if (this.pins.length > 0) {
      Matter.Composite.remove(this.engine.world, this.pins);
      this.pins = [];
    }
    if (this.pinsLastRowXCoords.length > 0) {
      this.pinsLastRowXCoords = [];
    }
    if (this.walls.length > 0) {
      Matter.Composite.remove(this.engine.world, this.walls);
      this.walls = [];
    }

    for (let row = 0; row < this.rowCount; ++row) {
      const rowY =
        PADDING_TOP +
        ((this.canvas.height - PADDING_TOP - PADDING_BOTTOM) / (this.rowCount - 1)) * row;

      const rowPaddingX = PADDING_X + ((this.rowCount - 1 - row) * this.pinDistanceX) / 2;

      for (let col = 0; col < 3 + row; ++col) {
        const colX = rowPaddingX + ((this.canvas.width - rowPaddingX * 2) / (3 + row - 1)) * col;
        const pin = Matter.Bodies.circle(colX, rowY, this.pinRadius, {
          isStatic: true,
          render: {
            fillStyle: '#ffffff',
          },
          collisionFilter: {
            category: PIN_CATEGORY,
            mask: BALL_CATEGORY,
          },
        });
        this.pins.push(pin);

        if (row === this.rowCount - 1) {
          this.pinsLastRowXCoords.push(colX);
        }
      }
    }
    Matter.Composite.add(this.engine.world, this.pins);

    const firstPinX = this.pins[0].position.x;
    const leftWallAngle = Math.atan2(
      firstPinX - this.pinsLastRowXCoords[0],
      this.canvas.height - PADDING_TOP - PADDING_BOTTOM,
    );
    const leftWallX =
      firstPinX - (firstPinX - this.pinsLastRowXCoords[0]) / 2 - this.pinDistanceX * 0.25;

    const leftWall = Matter.Bodies.rectangle(
      leftWallX,
      this.canvas.height / 2,
      10,
      this.canvas.height,
      {
        isStatic: true,
        angle: leftWallAngle,
        render: { visible: false },
      },
    );
    const rightWall = Matter.Bodies.rectangle(
      this.canvas.width - leftWallX,
      this.canvas.height / 2,
      10,
      this.canvas.height,
      {
        isStatic: true,
        angle: -leftWallAngle,
        render: { visible: false },
      },
    );
    this.walls.push(leftWall, rightWall);
    Matter.Composite.add(this.engine.world, this.walls);
  }

  private removeAllBalls() {
    Matter.Composite.allBodies(this.engine.world).forEach((body) => {
      if (body.collisionFilter.category === PlinkoEngine.BALL_CATEGORY) {
        Matter.Composite.remove(this.engine.world, body);
      }
    });
    betAmountOfExistingBalls.set({});
  }

  private async reportCompletionToStake(data: any) {
    try {
      const rgsUrl = getRgsUrl();
      const sessionToken = getSessionToken();
      await fetch(`${rgsUrl}/end-round?session_token=${sessionToken}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error('Failed to report completion to Stake Engine:', error);
    }
  }
}

export default PlinkoEngine;
