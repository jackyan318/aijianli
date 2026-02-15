import os
from typing import Optional
import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

from ..config import settings

class StorageService:
    """Service for storing files in Cloudflare R2 (S3-compatible)"""

    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            endpoint_url=f"https://{settings.R2_ACCOUNT_ID}.r2.cloudflarestorage.com",
            aws_access_key_id=settings.R2_ACCESS_KEY_ID,
            aws_secret_access_key=settings.R2_SECRET_ACCESS_KEY,
            config=Config(signature_version='s3v4'),
            region_name='auto'
        )
        self.bucket_name = settings.R2_BUCKET_NAME
        self.public_url = settings.R2_PUBLIC_URL

    async def upload(self, content: bytes, key: str) -> str:
        """Upload a file to R2 and return the public URL"""
        try:
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=content,
                ContentType='application/pdf'
            )
            return f"{self.public_url}/{key}"
        except ClientError as e:
            raise StorageError(f"Failed to upload file: {str(e)}")

    async def download(self, key: str) -> bytes:
        """Download a file from R2"""
        try:
            response = self.s3_client.get_object(
                Bucket=self.bucket_name,
                Key=key
            )
            return response['Body'].read()
        except ClientError as e:
            raise StorageError(f"Failed to download file: {str(e)}")

    async def delete(self, key: str) -> bool:
        """Delete a file from R2"""
        try:
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=key
            )
            return True
        except ClientError as e:
            raise StorageError(f"Failed to delete file: {str(e)}")

    async def get_presigned_url(self, key: str, expires_in: int = 3600) -> str:
        """Generate a presigned URL for temporary access"""
        try:
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={
                    'Bucket': self.bucket_name,
                    'Key': key
                },
                ExpiresIn=expires_in
            )
            return url
        except ClientError as e:
            raise StorageError(f"Failed to generate presigned URL: {str(e)}")

class StorageError(Exception):
    """Error in storage operations"""
    pass
