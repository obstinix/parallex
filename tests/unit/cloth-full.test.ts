import { test } from 'node:test';
import { fallsInTime } from './cloth.ts';

test('cloth 1920 by 1080: it resists, stops when let go, and comes down at the fifth or sixth of eight pulls', () => fallsInTime(1920, 1080));
