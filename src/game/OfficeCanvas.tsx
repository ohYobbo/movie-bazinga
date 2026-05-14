import { useEffect, useMemo, useRef } from 'react';
import Phaser from 'phaser';
import type { Employee, OfficeTier } from './engine';

export interface OfficeCanvasProps {
  employees: Employee[];
  office: OfficeTier;
}

interface OfficeSnapshot {
  employeeLimit: number;
  officeName: string;
  employees: Array<{
    id: string;
    name: string;
    status: Employee['status'];
    rarity: Employee['rarity'];
  }>;
}

export function OfficeCanvas({ employees, office }: OfficeCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<OfficeScene | null>(null);

  const snapshot = useMemo<OfficeSnapshot>(
    () => ({
      employeeLimit: office.employeeLimit,
      officeName: office.name,
      employees: employees.map((employee) => ({
        id: employee.id,
        name: employee.name,
        status: employee.status,
        rarity: employee.rarity,
      })),
    }),
    [employees, office.employeeLimit, office.name],
  );

  useEffect(() => {
    if (!hostRef.current || gameRef.current) return;

    const scene = new OfficeScene(snapshot);
    sceneRef.current = scene;

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: hostRef.current,
      width: 1024,
      height: 768,
      backgroundColor: '#8fc0d6',
      scene,
      render: {
        antialias: false,
        pixelArt: true,
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setSnapshot(snapshot);
  }, [snapshot]);

  return <div className="phaser-office" ref={hostRef} aria-label="Phaser 像素办公室主场景" />;
}

class OfficeScene extends Phaser.Scene {
  private snapshot: OfficeSnapshot;
  private layer?: Phaser.GameObjects.Container;
  private enteringEmployeeIds = new Set<string>();
  private knownEmployeeIds: Set<string>;

  constructor(snapshot: OfficeSnapshot) {
    super('office-scene');
    this.snapshot = snapshot;
    this.knownEmployeeIds = new Set(snapshot.employees.map((employee) => employee.id));
  }

  preload() {
    this.load.image('pixel-office-bg', '/assets/office/LargePixelOffice.png');
    this.load.image('pixel-office-assets', '/assets/office/PixelOfficeAssets.png');
  }

  create() {
    this.cameras.main.setRoundPixels(true);
    this.createWorkerTextures();
    this.drawScene();
  }

  setSnapshot(snapshot: OfficeSnapshot) {
    const nextEmployeeIds = new Set(snapshot.employees.map((employee) => employee.id));
    this.enteringEmployeeIds = new Set(
      snapshot.employees
        .filter((employee) => !this.knownEmployeeIds.has(employee.id))
        .map((employee) => employee.id),
    );
    this.snapshot = snapshot;
    if (this.layer) {
      this.drawScene();
    }
    this.knownEmployeeIds = nextEmployeeIds;
  }

  private drawScene() {
    this.tweens.killAll();
    this.layer?.destroy(true);
    this.layer = this.add.container(0, 0);

    this.drawRoom();
    this.drawHeader();
    this.drawDesks();
  }

  private drawRoom() {
    const layer = this.requireLayer();

    layer.add(this.add.image(512, 384, 'pixel-office-bg'));
    layer.add(this.add.rectangle(512, 36, 420, 48, 0xfff7e9, 0.92).setStrokeStyle(3, 0x211b16));
    layer.add(this.add.text(512, 36, 'BAZINGA STUDIO', {
      color: '#211b16',
      fontFamily: 'monospace',
      fontSize: '24px',
      fontStyle: 'bold',
    }).setOrigin(0.5));
  }

  private drawHeader() {
    const layer = this.requireLayer();
    layer.add(this.add.rectangle(512, 728, 448, 44, 0xfff7e9, 0.94).setStrokeStyle(3, 0x211b16));
    layer.add(this.add.text(512, 728, `${this.snapshot.officeName} · 员工 ${this.snapshot.employees.length}/${this.snapshot.employeeLimit}`, {
      color: '#211b16',
      fontFamily: 'monospace',
      fontSize: '20px',
      fontStyle: 'bold',
    }).setOrigin(0.5));
  }

  private drawDesks() {
    const positions = this.getStationPositions();

    for (let index = 0; index < this.snapshot.employeeLimit; index += 1) {
      const employee = this.snapshot.employees[index];
      const fallbackColumn = index % 6;
      const fallbackRow = Math.floor(index / 6);
      const position = positions[index] ?? { x: 140 + fallbackColumn * 148, y: 350 + fallbackRow * 86 };

      this.drawDesk(position.x, position.y, employee);
    }
  }

  private drawDesk(x: number, y: number, employee?: OfficeSnapshot['employees'][number]) {
    const layer = this.requireLayer();
    const station = this.add.container(x, y);
    const isEntering = employee ? this.enteringEmployeeIds.has(employee.id) : false;

    if (isEntering) {
      station.setPosition(512, 322);
      station.setAlpha(0.35);
    }

    if (!employee) {
      station.add(this.add.rectangle(0, 0, 54, 22, 0xfff7e9, 0.78).setStrokeStyle(2, 0x211b16));
      station.add(this.add.text(0, 0, '空位', {
        color: '#6f5f4f',
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
      }).setOrigin(0.5));
      layer.add(station);
      return;
    }

    const worker = this.add.sprite(0, 16, this.getWorkerTexture(employee)).setOrigin(0.5, 1).setScale(2.25);
    station.add(worker);
    station.add(this.add.rectangle(0, -44, 78, 24, employee.status === 'working' ? 0x8ee6a3 : 0xffffff, 0.92).setStrokeStyle(3, 0x211b16));
    station.add(this.add.text(0, -44, employee.status === 'working' ? '制作中' : '空闲', {
      color: '#211b16',
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
    }).setOrigin(0.5));
    station.add(this.add.rectangle(0, 26, 74, 22, 0xfff7e9, 0.9).setStrokeStyle(2, 0x211b16));
    station.add(this.add.text(0, 26, employee.name.slice(0, 3), {
      color: '#211b16',
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
    }).setOrigin(0.5));

    if (isEntering) {
      const entryLabel = this.add.text(0, -70, '入职!', {
        color: '#211b16',
        fontFamily: 'monospace',
        fontSize: '16px',
        fontStyle: 'bold',
      }).setOrigin(0.5);
      station.add(entryLabel);
      this.tweens.add({
        targets: entryLabel,
        y: -86,
        alpha: 0,
        duration: 900,
        ease: 'Sine.easeOut',
      });
    }

    this.tweens.add({
      targets: worker,
      y: employee.status === 'working' ? 10 : 20,
      duration: employee.status === 'working' ? 320 : 920,
      yoyo: true,
      repeat: -1,
      ease: employee.status === 'working' ? 'Stepped' : 'Sine.easeInOut',
    });

    if (employee.status === 'working') {
      const typing = this.add.text(26, -20, '...', {
        color: '#211b16',
        fontFamily: 'monospace',
        fontSize: '18px',
        fontStyle: 'bold',
      }).setOrigin(0.5);
      station.add(typing);
      this.tweens.add({
        targets: typing,
        alpha: 0.15,
        duration: 240,
        yoyo: true,
        repeat: -1,
        ease: 'Stepped',
      });
      this.tweens.add({
        targets: station,
        x: x + 2,
        duration: 130,
        yoyo: true,
        repeat: -1,
        ease: 'Stepped',
      });
    }

    layer.add(station);

    if (isEntering) {
      this.tweens.add({
        targets: station,
        x,
        y,
        alpha: 1,
        duration: 900,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private createWorkerTextures() {
    const crops = [
      { key: 'worker-normal', x: 0, y: 103, width: 19, height: 27 },
      { key: 'worker-good', x: 17, y: 102, width: 23, height: 28 },
      { key: 'worker-star', x: 38, y: 105, width: 17, height: 25 },
      { key: 'worker-normal-alt', x: 1, y: 130, width: 22, height: 27 },
      { key: 'worker-good-alt', x: 20, y: 130, width: 27, height: 27 },
    ];

    const source = this.textures.get('pixel-office-assets').getSourceImage() as HTMLImageElement;
    for (const crop of crops) {
      if (this.textures.exists(crop.key)) continue;
      const canvas = this.textures.createCanvas(crop.key, crop.width, crop.height);
      const context = canvas?.getContext();
      if (!canvas || !context) continue;
      context.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
      canvas.refresh();
    }
  }

  private getWorkerTexture(employee: OfficeSnapshot['employees'][number]) {
    if (employee.status === 'working') {
      return employee.rarity === '明星' ? 'worker-good-alt' : 'worker-normal-alt';
    }
    if (employee.rarity === '明星') return 'worker-star';
    if (employee.rarity === '优秀') return 'worker-good';
    return 'worker-normal';
  }

  private getStationPositions() {
    return [
      { x: 209, y: 486 },
      { x: 374, y: 486 },
      { x: 682, y: 486 },
      { x: 846, y: 486 },
      { x: 210, y: 610 },
      { x: 374, y: 610 },
      { x: 684, y: 610 },
      { x: 846, y: 610 },
      { x: 218, y: 390 },
      { x: 378, y: 390 },
      { x: 704, y: 390 },
      { x: 864, y: 390 },
      { x: 292, y: 328 },
      { x: 438, y: 332 },
      { x: 592, y: 332 },
      { x: 748, y: 332 },
      { x: 132, y: 548 },
      { x: 522, y: 548 },
      { x: 966, y: 548 },
      { x: 132, y: 674 },
      { x: 522, y: 674 },
      { x: 966, y: 674 },
      { x: 334, y: 704 },
      { x: 690, y: 704 },
      { x: 820, y: 704 },
    ];
  }

  private drawWindow(x: number, y: number, label: string) {
    const layer = this.requireLayer();
    layer.add(this.add.rectangle(x, y, 150, 92, 0xd8e9ff).setStrokeStyle(4, 0x211b16));
    layer.add(this.add.line(0, 0, x, y - 46, x, y + 46, 0x211b16).setLineWidth(3));
    layer.add(this.add.line(0, 0, x - 75, y, x + 75, y, 0x211b16).setLineWidth(3));
    layer.add(this.add.circle(x + 42, y - 24, 13, 0xf7c95c).setStrokeStyle(2, 0x211b16));
    layer.add(this.add.text(x, y + 62, label, {
      color: '#211b16',
      fontFamily: 'monospace',
      fontSize: '13px',
      fontStyle: 'bold',
    }).setOrigin(0.5));
  }

  private drawPoster(x: number, y: number, label: string) {
    const layer = this.requireLayer();
    layer.add(this.add.rectangle(x, y, 96, 120, 0xfff7e9).setStrokeStyle(4, 0x211b16));
    layer.add(this.add.rectangle(x, y - 18, 62, 44, 0xe86f51).setStrokeStyle(3, 0x211b16));
    layer.add(this.add.text(x, y + 38, label, {
      color: '#211b16',
      fontFamily: 'monospace',
      fontSize: '16px',
      fontStyle: 'bold',
    }).setOrigin(0.5));
  }

  private requireLayer() {
    if (!this.layer) {
      this.layer = this.add.container(0, 0);
    }
    return this.layer;
  }
}
