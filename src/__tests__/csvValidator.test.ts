import { buyerSchema } from '@/validation/buyer';

describe('CSV row validator', () => {
  it('validates a correct row', () => {
    const row = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      city: 'Chandigarh',
      propertyType: 'Apartment',
      bhk: 'One',
      purpose: 'Buy',
      budgetMin: 1000000,
      budgetMax: 2000000,
      timeline: 'ZeroToThreeMonths',
      source: 'Website',
      status: 'New',
      notes: '',
      tags: ['VIP'],
      ownerId: '550e8400-e29b-41d4-a716-446655440000',
    };
    const result = buyerSchema.safeParse(row);
    if (!result.success) {
      console.log('Validation errors:', result.error.issues);
    }
    expect(result.success).toBe(true);
  });

  it('rejects invalid phone', () => {
    const row = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: 'abc',
      city: 'Chandigarh',
      propertyType: 'Apartment',
      bhk: 'One',
      purpose: 'Buy',
      budgetMin: 1000000,
      budgetMax: 2000000,
      timeline: 'ZeroToThreeMonths',
      source: 'Website',
      status: 'New',
      notes: '',
      tags: ['VIP'],
      ownerId: '550e8400-e29b-41d4-a716-446655440000',
    };
    expect(buyerSchema.safeParse(row).success).toBe(false);
  });

  it('accepts valid phone formats', () => {
    const validPhones = [
      '1234567890',
      '+91 9876543210',
      '+1-555-123-4567',
      '(555) 123-4567',
      '+91 95299-98151'
    ];
    
    validPhones.forEach(phone => {
      const row = {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone,
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: 'One',
        purpose: 'Buy',
        budgetMin: 1000000,
        budgetMax: 2000000,
        timeline: 'ZeroToThreeMonths',
        source: 'Website',
        status: 'New',
        notes: '',
        tags: ['VIP'],
        ownerId: '550e8400-e29b-41d4-a716-446655440000',
      };
      const result = buyerSchema.safeParse(row);
      if (!result.success) {
        console.log(`Phone validation failed for ${phone}:`, result.error.issues);
      }
      expect(result.success).toBe(true);
    });
  });

  it('validates budget constraints', () => {
    const row = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      city: 'Chandigarh',
      propertyType: 'Apartment',
      bhk: 'One',
      purpose: 'Buy',
      budgetMin: 2000000,
      budgetMax: 1000000, // Invalid: max < min
      timeline: 'ZeroToThreeMonths',
      source: 'Website',
      status: 'New',
      notes: '',
      tags: ['VIP'],
      ownerId: '550e8400-e29b-41d4-a716-446655440000',
    };
    expect(buyerSchema.safeParse(row).success).toBe(false);
  });
});
