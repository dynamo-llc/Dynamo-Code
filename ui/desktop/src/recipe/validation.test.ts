import { describe, it, expect } from 'vitest';
import { getvectorJsonSchema } from './validation';

describe('vector Validation', () => {
  describe('getvectorJsonSchema', () => {
    it('returns a valid JSON schema object', () => {
      const schema = getvectorJsonSchema();

      expect(schema).toBeDefined();
      expect(typeof schema).toBe('object');
      expect(schema).toHaveProperty('$schema');
      expect(schema).toHaveProperty('type');
      expect(schema).toHaveProperty('title');
      expect(schema).toHaveProperty('description');
    });

    it('includes standard JSON Schema properties', () => {
      const schema = getvectorJsonSchema();

      expect(schema.$schema).toBe('http://json-schema.org/draft-07/schema#');
      expect(schema.title).toBeDefined();
      expect(schema.description).toBeDefined();
    });

    it('returns consistent schema across calls', () => {
      const schema1 = getvectorJsonSchema();
      const schema2 = getvectorJsonSchema();

      expect(schema1).toEqual(schema2);
    });
  });
});
