import cors from 'cors';
import express, { Request, Response } from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';

const run = promisify(exec);
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DOCKER_BIN = process.env.DOCKER_BIN || 'docker';
const LOG_TAIL = Number(process.env.DOCKER_LOG_TAIL) || 50;

app.use(cors());
app.use(express.json());

async function runCommand(command: string) {
  const { stdout, stderr } = await run(command);
  if (stderr) {
    // Docker는 정상 동작 시에도 stderr를 출력할 수 있으므로 로그만 남긴다.
    console.warn('[docker stderr]', stderr);
  }
  return stdout.trim();
}

app.get('/api/instances', async (_req: Request, res: Response) => {
  try {
    const result = await runCommand(`${DOCKER_BIN} ps --format "{{.ID}} {{.Image}} {{.Names}} {{.Status}}"`);
    const rows = result
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [id, image, name, ...statusParts] = line.split(' ');
        return {
          id,
          image,
          name,
          status: statusParts.join(' ')
        };
      });
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'docker ps 실행 실패', error: String(err) });
  }
});

app.get('/api/instances/:id/stats', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await runCommand(
      `${DOCKER_BIN} stats ${id} --no-stream --format "{{.CPUPerc}} {{.MemUsage}}"`
    );
    const [cpu, mem] = result.split(' ');
    res.json({ cpu, mem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'docker stats 실행 실패', error: String(err) });
  }
});

app.get('/api/instances/:id/logs', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await runCommand(`${DOCKER_BIN} logs --tail ${LOG_TAIL} ${id}`);
    res.json({ logs: result.split('\n') });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'docker logs 실행 실패', error: String(err) });
  }
});

app.post('/api/instances/:id/start', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await runCommand(`${DOCKER_BIN} start ${id}`);
    res.json({ message: 'started' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'docker start 실패', error: String(err) });
  }
});

app.post('/api/instances/:id/stop', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await runCommand(`${DOCKER_BIN} stop ${id}`);
    res.json({ message: 'stopped' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'docker stop 실패', error: String(err) });
  }
});

app.delete('/api/instances/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await runCommand(`${DOCKER_BIN} rm ${id}`);
    res.json({ message: 'removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'docker rm 실패', error: String(err) });
  }
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`API 서버가 포트 ${PORT}에서 실행 중`);
});

