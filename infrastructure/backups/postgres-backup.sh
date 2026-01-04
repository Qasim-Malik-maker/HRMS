#!/bin/bash

# PostgreSQL Backup Script
# This script creates a backup of the PostgreSQL database and uploads it to S3

set -e

# Configuration
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="hrms_backup_${TIMESTAMP}.sql.gz"
S3_BUCKET="${S3_BACKUP_BUCKET:-hrms-backups}"
RETENTION_DAYS=30

# Database connection
DB_HOST="${POSTGRES_HOST:-hrms-postgres}"
DB_PORT="${POSTGRES_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-hrms}"
DB_USER="${POSTGRES_USER:-postgres}"

# Create backup
echo "Creating database backup..."
PGPASSWORD="${POSTGRES_PASSWORD}" pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${DB_NAME}" | gzip > "${BACKUP_DIR}/${BACKUP_FILE}"

# Upload to S3
if [ -n "${AWS_ACCESS_KEY_ID}" ] && [ -n "${AWS_SECRET_ACCESS_KEY}" ]; then
  echo "Uploading backup to S3..."
  aws s3 cp "${BACKUP_DIR}/${BACKUP_FILE}" "s3://${S3_BUCKET}/postgres/${BACKUP_FILE}"
  
  # Clean up old backups from S3
  echo "Cleaning up old backups from S3..."
  aws s3 ls "s3://${S3_BUCKET}/postgres/" | while read -r line; do
    createDate=$(echo $line | awk '{print $1" "$2}')
    createDate=$(date -d "$createDate" +%s)
    olderThan=$(date -d "${RETENTION_DAYS} days ago" +%s)
    if [[ $createDate -lt $olderThan ]]; then
      fileName=$(echo $line | awk '{print $4}')
      if [[ $fileName != "" ]]; then
        aws s3 rm "s3://${S3_BUCKET}/postgres/${fileName}"
      fi
    fi
  done
fi

# Clean up local backups older than retention period
echo "Cleaning up local backups..."
find "${BACKUP_DIR}" -name "hrms_backup_*.sql.gz" -mtime +${RETENTION_DAYS} -delete

echo "Backup completed: ${BACKUP_FILE}"

