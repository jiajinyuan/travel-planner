import { describe, expect, it, vi } from 'vitest';

import { createEmptyPlan, normalizePlan } from '../planNormalizer.js';

describe('normalizePlan', () => {
  it('converts legacy string features into arrays and fills missing collections', () => {
    const normalized = normalizePlan({
      id: 'plan-1',
      title: '测试方案',
      travelAgency: '测试旅行社',
      departure: '上海',
      startDate: '2026-03-22',
      endDate: '2026-03-24',
      adults: 2,
      features: '亮点一\n亮点二',
      days: [
        {
          dayNumber: 1,
          title: '第一天',
          date: '2026-03-22',
          activities: [{ type: 'custom', description: '自由活动' }],
        },
      ],
    });

    expect(normalized.features).toEqual(['亮点一', '亮点二']);
    expect(normalized.feeInclusions).toBe('');
    expect(normalized.days[0].activities[0].id).toBeTruthy();
    expect(normalized.days[0].activities[0].sortOrder).toBe(1);
  });
});

describe('createEmptyPlan', () => {
  it('creates demand ids in yyyymmdd-hhmmss-sequence format', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 22, 21, 55, 55));

    const firstPlan = createEmptyPlan();
    const secondPlan = createEmptyPlan();

    expect(firstPlan.id).toBe('20260322-215555-01');
    expect(secondPlan.id).toBe('20260322-215555-02');

    vi.setSystemTime(new Date(2026, 2, 22, 21, 55, 56));

    expect(createEmptyPlan().id).toBe('20260322-215556-01');
    vi.useRealTimers();
  });
});

describe('normalizeActivity (via normalizePlan)', () => {
  it('normalizes images to empty array when absent', () => {
    const plan = normalizePlan({
      days: [{ activities: [{ type: 'custom' }] }],
    });
    expect(plan.days[0].activities[0].images).toEqual([]);
  });

  it('preserves existing images array', () => {
    const plan = normalizePlan({
      days: [{ activities: [{ type: 'custom', images: ['images/plans/x/a.jpg'] }] }],
    });
    expect(plan.days[0].activities[0].images).toEqual(['images/plans/x/a.jpg']);
  });

  it('does not include deprecated image field in output', () => {
    const plan = normalizePlan({
      days: [{ activities: [{ type: 'custom', image: 'old.jpg' }] }],
    });
    // 旧的 image 字段不应出现在 normalizer 输出中
    expect(plan.days[0].activities[0].image).toBeUndefined();
  });
});
