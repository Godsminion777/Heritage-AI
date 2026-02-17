#!/bin/bash

# Database Backup Script for Heritage AI
# This script should be run via cron job for automated backups

set -e

# Load environment variables
if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

# Configuration
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="./backups"
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql"
RETENTION_DAYS=30

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL is not set"
  exit 1
fi

# Extract database connection details
DB_URL="$DATABASE_URL"

# Run pg_dump
echo "Starting database backup..."
pg_dump "$DB_URL" > "$BACKUP_FILE"

# Compress backup
gzip "$BACKUP_FILE"
BACKUP_FILE="${BACKUP_FILE}.gz"

echo "Backup created: $BACKUP_FILE"

# Upload to S3 if AWS credentials are configured
if [ ! -z "$AWS_ACCESS_KEY_ID" ] && [ ! -z "$BACKUP_S3_BUCKET" ]; then
  echo "Uploading backup to S3..."
  aws s3 cp "$BACKUP_FILE" "s3://$BACKUP_S3_BUCKET/$(basename $BACKUP_FILE)"
  echo "Backup uploaded to S3"
fi

# Clean up old local backups (keep last 30 days)
find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup completed successfully"
