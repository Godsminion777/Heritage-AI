import { exec } from 'child_process';
import { promisify } from 'util';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

const execAsync = promisify(exec);

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

const BACKUP_BUCKET = process.env.BACKUP_S3_BUCKET || 'heritage-ai-backups';

export async function backupDatabase(): Promise<string> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL not set');
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFileName = `backup-${timestamp}.sql`;
  const backupPath = join(process.cwd(), 'backups', backupFileName);

  // Ensure backups directory exists
  await mkdir(join(process.cwd(), 'backups'), { recursive: true });

  // Extract connection details from DATABASE_URL
  // Format: postgresql://user:password@host:port/database
  const url = new URL(databaseUrl.replace('postgresql://', 'https://'));
  const host = url.hostname;
  const port = url.port || '5432';
  const database = url.pathname.slice(1);
  const user = url.username;
  const password = url.password;

  // Set PGPASSWORD environment variable for pg_dump
  const env = { ...process.env, PGPASSWORD: password };

  // Run pg_dump
  const pgDumpCommand = `pg_dump -h ${host} -p ${port} -U ${user} -d ${database} -F c -f ${backupPath}`;
  
  try {
    await execAsync(pgDumpCommand, { env });
  } catch (error) {
    throw new Error(`Backup failed: ${error}`);
  }

  // Upload to S3 if configured
  if (process.env.AWS_ACCESS_KEY_ID) {
    const fileBuffer = await import('fs/promises').then(fs => fs.readFile(backupPath));
    
    await s3Client.send(new PutObjectCommand({
      Bucket: BACKUP_BUCKET,
      Key: backupFileName,
      Body: fileBuffer,
      ContentType: 'application/octet-stream',
    }));

    console.log(`Backup uploaded to S3: ${backupFileName}`);
  }

  return backupPath;
}

export async function listBackups(): Promise<string[]> {
  // List local backups
  const fs = await import('fs/promises');
  const path = await import('path');
  
  const backupsDir = path.join(process.cwd(), 'backups');
  try {
    const files = await fs.readdir(backupsDir);
    return files.filter(f => f.startsWith('backup-') && f.endsWith('.sql'));
  } catch {
    return [];
  }
}
