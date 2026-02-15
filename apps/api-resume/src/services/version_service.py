"""Version management service."""

from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from datetime import datetime
import json

try:
    from deepdiff import DeepDiff
    HAS_DEEPDIFF = True
except ImportError:
    HAS_DEEPDIFF = False


@dataclass
class VersionDiff:
    """Represents differences between two versions."""
    additions: List[Dict[str, Any]]
    deletions: List[Dict[str, Any]]
    modifications: List[Dict[str, Any]]

    def to_dict(self) -> dict:
        return {
            "additions": self.additions,
            "deletions": self.deletions,
            "modifications": self.modifications,
        }


class VersionService:
    """Service for managing resume versions."""

    def __init__(self):
        pass

    async def create_version(
        self,
        resume_id: str,
        content: Dict[str, Any],
        template_id: str,
        change_summary: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Create a new version of a resume.

        Args:
            resume_id: Resume ID
            content: Resume content
            template_id: Template to use
            change_summary: Optional summary of changes

        Returns:
            Created version data
        """
        # TODO: Implement database operations
        # 1. Get current max version number
        # 2. Set current version isCurrent = false
        # 3. Create new version with isCurrent = true
        pass

    async def get_versions(
        self,
        resume_id: str,
        page: int = 1,
        page_size: int = 20
    ) -> List[Dict[str, Any]]:
        """
        Get paginated list of versions.

        Args:
            resume_id: Resume ID
            page: Page number
            page_size: Number of items per page

        Returns:
            List of versions
        """
        # TODO: Implement database query
        pass

    async def get_version(
        self,
        resume_id: str,
        version_number: int
    ) -> Optional[Dict[str, Any]]:
        """
        Get a specific version.

        Args:
            resume_id: Resume ID
            version_number: Version number

        Returns:
            Version data or None if not found
        """
        # TODO: Implement database query
        pass

    async def rollback(
        self,
        resume_id: str,
        version_number: int
    ) -> Dict[str, Any]:
        """
        Rollback to a specific version.

        Args:
            resume_id: Resume ID
            version_number: Target version number

        Returns:
            New version created from rollback
        """
        # Get target version
        target_version = await self.get_version(resume_id, version_number)
        if not target_version:
            raise ValueError(f"Version {version_number} not found")

        # Create new version (as rollback record)
        new_version = await self.create_version(
            resume_id=resume_id,
            content=target_version["content"],
            template_id=target_version.get("template_id", "professional"),
            change_summary=f"Rolled back from version {version_number}"
        )

        return new_version

    def compare(
        self,
        content_a: Dict[str, Any],
        content_b: Dict[str, Any]
    ) -> VersionDiff:
        """
        Compare two resume contents.

        Args:
            content_a: First version content
            content_b: Second version content

        Returns:
            VersionDiff with additions, deletions, modifications
        """
        if HAS_DEEPDIFF:
            return self._compare_with_deepdiff(content_a, content_b)
        else:
            return self._compare_basic(content_a, content_b)

    def _compare_with_deepdiff(
        self,
        content_a: Dict[str, Any],
        content_b: Dict[str, Any]
    ) -> VersionDiff:
        """Compare using deepdiff library."""
        diff = DeepDiff(content_a, content_b, ignore_order=True)

        additions = []
        deletions = []
        modifications = []

        # Process additions
        for key, value in diff.get('dictionary_item_added', {}).items():
            additions.append({'path': str(key), 'value': value})

        # Process deletions
        for key, value in diff.get('dictionary_item_removed', {}).items():
            deletions.append({'path': str(key), 'value': value})

        # Process modifications
        for key, values in diff.get('values_changed', {}).items():
            modifications.append({
                'path': str(key),
                'old_value': values.get('old_value'),
                'new_value': values.get('new_value'),
            })

        # Process list changes
        for key, values in diff.get('iterable_item_added', {}).items():
            additions.append({'path': str(key), 'value': values})

        for key, values in diff.get('iterable_item_removed', {}).items():
            deletions.append({'path': str(key), 'value': values})

        return VersionDiff(
            additions=additions,
            deletions=deletions,
            modifications=modifications,
        )

    def _compare_basic(
        self,
        content_a: Dict[str, Any],
        content_b: Dict[str, Any]
    ) -> VersionDiff:
        """Basic comparison without deepdiff library."""
        additions = []
        deletions = []
        modifications = []

        # Compare keys
        keys_a = set(content_a.keys())
        keys_b = set(content_b.keys())

        # New keys (additions)
        for key in keys_b - keys_a:
            additions.append({'path': key, 'value': content_b[key]})

        # Removed keys (deletions)
        for key in keys_a - keys_b:
            deletions.append({'path': key, 'value': content_a[key]})

        # Modified keys
        for key in keys_a & keys_b:
            if content_a[key] != content_b[key]:
                modifications.append({
                    'path': key,
                    'old_value': content_a[key],
                    'new_value': content_b[key],
                })

        return VersionDiff(
            additions=additions,
            deletions=deletions,
            modifications=modifications,
        )

    def get_sections_changed(self, diff: VersionDiff) -> List[str]:
        """
        Get list of sections that changed.

        Args:
            diff: VersionDiff object

        Returns:
            List of changed section names
        """
        sections = set()

        for item in diff.additions + diff.deletions + diff.modifications:
            path = item.get('path', '')
            # Extract section from path (e.g., 'experience[0].title' -> 'experience')
            if path:
                section = path.split('[')[0].split('.')[0]
                if section:
                    sections.add(section)

        return list(sections)


# Singleton instance
version_service = VersionService()
