import json
from typing import Dict, Any, Optional
import asyncio
import redis.asyncio as redis

from ..config import settings

class TaskQueue:
    """Redis-based task queue for async processing"""

    def __init__(self):
        self.queue_name = "resume:tasks"

    async def enqueue(self, task_type: str, data: Dict[str, Any]) -> str:
        """Add a task to the queue"""
        task = {
            "type": task_type,
            "data": data
        }
        await redis_client.lpush(self.queue_name, json.dumps(task))
        return "queued"

    async def dequeue(self, timeout: int = 0) -> Optional[Dict[str, Any]]:
        """Get a task from the queue"""
        result = await redis_client.brpop(self.queue_name, timeout)
        if result:
            _, task_json = result
            return json.loads(task_json)
        return None

    async def publish(self, channel: str, message: Dict[str, Any]):
        """Publish a message to a channel (for WebSocket notifications)"""
        await redis_client.publish(channel, json.dumps(message))

    async def subscribe(self, channel: str):
        """Subscribe to a channel"""
        pubsub = redis_client.pubsub()
        await pubsub.subscribe(channel)
        return pubsub

# Global Redis client
redis_client = redis.from_url(
    settings.REDIS_URL,
    encoding="utf-8",
    decode_responses=True
)
