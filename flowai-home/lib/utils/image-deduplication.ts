/**
 * Image deduplication service for FlowAI Home
 * Ensures no image is used twice on the same page load
 */

export class ImageDeduplicationService {
  private usedImages: Set<string> = new Set();
  private usedContentIds: Set<string> = new Set();

  /**
   * Check if an image URL has been used
   */
  isImageUsed(imageUrl: string): boolean {
    return this.usedImages.has(imageUrl);
  }

  /**
   * Check if a content ID has been used
   */
  isContentUsed(contentId: string): boolean {
    return this.usedContentIds.has(contentId);
  }

  /**
   * Mark an image as used
   */
  markImageAsUsed(imageUrl: string): void {
    this.usedImages.add(imageUrl);
  }

  /**
   * Mark a content ID as used
   */
  markContentAsUsed(contentId: string): void {
    this.usedContentIds.add(contentId);
  }

  /**
   * Mark both image and content as used
   */
  markAsUsed(contentId: string, imageUrl: string): void {
    this.markContentAsUsed(contentId);
    this.markImageAsUsed(imageUrl);
  }

  /**
   * Reset all tracking (for new page loads)
   */
  reset(): void {
    this.usedImages.clear();
    this.usedContentIds.clear();
  }

  /**
   * Get count of used images
   */
  getUsedCount(): { images: number; content: number } {
    return {
      images: this.usedImages.size,
      content: this.usedContentIds.size,
    };
  }
}

// Create a singleton instance for each request
// In a real app, this would be request-scoped
export function createImageDeduplicationService(): ImageDeduplicationService {
  return new ImageDeduplicationService();
}
