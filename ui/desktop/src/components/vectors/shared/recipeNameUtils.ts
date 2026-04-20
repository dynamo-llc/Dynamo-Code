import { z } from 'zod';

/**
 * Validation schema for vector names
 */
export const vectorNameSchema = z.string().min(3, 'vector name must be at least 3 characters');

/**
 * Transform a string to a valid vector name format:
 * - Convert to lowercase
 * - Replace spaces with dashes
 * - Remove invalid characters
 * - Trim whitespace and dashes
 */
export function transformTovectorName(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s-]/g, '') // Remove invalid characters
    .replace(/\s+/g, '-') // Replace spaces with dashes
    .replace(/--+/g, '-') // Replace multiple dashes with single dash
    .replace(/^-+|-+$/g, '') // Remove leading/trailing dashes
    .trim();
}

/**
 * Generate a vector name from a title
 */
export function generatevectorNameFromTitle(title: string): string {
  if (!title.trim()) {
    return '';
  }
  return transformTovectorName(title);
}

/**
 * Common placeholder text for vector name inputs
 */
export const vector_NAME_PLACEHOLDER = 'my-awesome-vector';
